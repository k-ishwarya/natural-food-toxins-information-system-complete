# Architecture

```text
React/Vite UI
     |
     | REST (JWT bearer auth)
     v
FastAPI backend
     |
     +--> SQLite (default) / PostgreSQL via DATABASE_URL
     |
     +--> Gemini API (server-side only, optional)
     |
     +--> CSV/XLSX bulk import (pandas)
```

## Data governance

Manually created records (via the API/Swagger docs) are published immediately by an
admin. Bulk-imported records (`POST /api/admin/import`) are always created as
`PENDING_REVIEW` and require an explicit approve/reject action before they become
public.

## RAG

The chatbot (`POST /api/chat`) retrieves approved food/toxin content whose name appears
in the question, then — if `GEMINI_API_KEY` is configured — passes that context to
Gemini with instructions to answer only from it. Without a configured key, it returns
the retrieved context directly so the feature still works end to end in a fully offline
demo.

## Not yet implemented

The original schema sketch also included symptoms, preparation methods, references,
favorites, chat history persistence, and PDF/document AI-extraction. These are natural
next steps but are out of scope for this build; the current models/routes cover foods,
toxins, categories, users/auth, and the admin review workflow end to end.
