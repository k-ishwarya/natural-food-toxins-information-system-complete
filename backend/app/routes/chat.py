import os
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database.session import get_db
from ..models.models import Food, Toxin
from ..schemas.schemas import ChatRequest, ChatResponse

router = APIRouter()

SYSTEM_PROMPT = (
    "You are Food Safety AI, an educational assistant for a natural food toxins "
    "information system. Answer only using the provided approved context. If the "
    "context does not contain enough information, say so plainly rather than "
    "inventing toxic doses, diagnoses, or unverified facts. You are not a medical "
    "professional and never provide diagnosis or treatment advice."
)


def _retrieve_context(db: Session, question: str) -> list[str]:
    q = question.lower()
    context: list[str] = []
    for f in db.query(Food).filter(Food.status == "APPROVED").all():
        if f.name.lower() in q:
            toxin_names = ", ".join(t.name for t in f.toxins) or "no listed toxins"
            context.append(f"Food: {f.name}. {f.description or ''} Associated toxins: {toxin_names}.")
    for t in db.query(Toxin).filter(Toxin.status == "APPROVED").all():
        if t.name.lower() in q or (t.alternative_name or "").lower() in q:
            context.append(
                f"Toxin: {t.name}. {t.description or ''} "
                f"Potential effects: {t.health_effects or ''} Prevention: {t.prevention or ''}"
            )
    return context


def _call_gemini(question: str, context: list[str], api_key: str) -> str:
    try:
        from google import genai
    except ImportError:
        return "The google-genai package is not installed on the server. Install it to enable Gemini responses."

    client = genai.Client(api_key=api_key)
    context_block = "\n".join(context) if context else "No matching approved record was found in the knowledge base."
    prompt = f"{SYSTEM_PROMPT}\n\nApproved context:\n{context_block}\n\nQuestion: {question}"
    try:
        response = client.models.generate_content(model="gemini-2.0-flash", contents=prompt)
        return response.text or "The model returned an empty response."
    except Exception as exc:  # pragma: no cover - network/SDK errors surfaced to the user
        return f"Gemini request failed: {exc}"


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db)):
    context = _retrieve_context(db, payload.message)
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        fallback = (
            " ".join(context)
            if context
            else "I couldn't find that in the approved knowledge base. Try asking about "
            "cassava, kidney beans, potatoes, groundnuts, or wild mushrooms."
        )
        return ChatResponse(answer=fallback, sources=context)

    answer = _call_gemini(payload.message, context, api_key)
    return ChatResponse(answer=answer, sources=context)
