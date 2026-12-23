import io
from typing import Literal

import pandas as pd
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from ..database.session import get_db
from ..models.models import Food, Toxin, User, Category
from ..schemas.schemas import DashboardStats, PendingItem, ImportResult, FoodCreate, ToxinCreate, FoodOut, ToxinOut
from ..auth.security import require_admin

router = APIRouter(dependencies=[Depends(require_admin)])

MODEL_MAP = {"food": Food, "toxin": Toxin}


@router.get("/dashboard", response_model=DashboardStats)
def dashboard(db: Session = Depends(get_db)):
    return DashboardStats(
        foods=db.query(Food).filter(Food.status == "APPROVED").count(),
        toxins=db.query(Toxin).filter(Toxin.status == "APPROVED").count(),
        users=db.query(User).count(),
        pending=(
            db.query(Food).filter(Food.status == "PENDING_REVIEW").count()
            + db.query(Toxin).filter(Toxin.status == "PENDING_REVIEW").count()
        ),
    )


@router.get("/pending", response_model=list[PendingItem])
def list_pending(db: Session = Depends(get_db)):
    items = []
    for f in db.query(Food).filter(Food.status == "PENDING_REVIEW").order_by(Food.created_at.desc()).all():
        items.append(PendingItem(id=f.id, type="food", name=f.name, description=f.description, created_at=f.created_at))
    for t in db.query(Toxin).filter(Toxin.status == "PENDING_REVIEW").order_by(Toxin.created_at.desc()).all():
        items.append(PendingItem(id=t.id, type="toxin", name=t.name, description=t.description, created_at=t.created_at))
    items.sort(key=lambda i: i.created_at, reverse=True)
    return items


def _get_pending_record(db: Session, record_type: Literal["food", "toxin"], record_id: int):
    model = MODEL_MAP.get(record_type)
    if model is None:
        raise HTTPException(400, "type must be 'food' or 'toxin'")
    record = db.query(model).filter(model.id == record_id).first()
    if not record:
        raise HTTPException(404, f"{record_type} not found")
    return record


@router.post("/pending/{record_type}/{record_id}/approve")
def approve_record(record_type: Literal["food", "toxin"], record_id: int, db: Session = Depends(get_db)):
    record = _get_pending_record(db, record_type, record_id)
    record.status = "APPROVED"
    db.commit()
    return {"id": record_id, "type": record_type, "status": "APPROVED"}


@router.post("/pending/{record_type}/{record_id}/reject")
def reject_record(record_type: Literal["food", "toxin"], record_id: int, db: Session = Depends(get_db)):
    record = _get_pending_record(db, record_type, record_id)
    record.status = "REJECTED"
    db.commit()
    return {"id": record_id, "type": record_type, "status": "REJECTED"}


@router.post("/pending/approve-all")
def approve_all(db: Session = Depends(get_db)):
    foods = db.query(Food).filter(Food.status == "PENDING_REVIEW").all()
    for f in foods:
        f.status = "APPROVED"
    toxins = db.query(Toxin).filter(Toxin.status == "PENDING_REVIEW").all()
    for t in toxins:
        t.status = "APPROVED"
    db.commit()
    return {"approved_foods": len(foods), "approved_toxins": len(toxins)}


@router.post("/foods", response_model=FoodOut, status_code=201)
def create_food(payload: FoodCreate, db: Session = Depends(get_db)):
    category = None
    if payload.category_name:
        category = db.query(Category).filter(Category.name == payload.category_name).first()
        if not category:
            category = Category(name=payload.category_name)
            db.add(category)
            db.flush()
    food = Food(
        name=payload.name,
        scientific_name=payload.scientific_name,
        description=payload.description,
        image_url=payload.image_url,
        category=category,
        status="APPROVED",
    )
    if payload.toxin_names:
        food.toxins = db.query(Toxin).filter(Toxin.name.in_(payload.toxin_names)).all()
    db.add(food)
    db.commit()
    db.refresh(food)
    return food


@router.post("/toxins", response_model=ToxinOut, status_code=201)
def create_toxin(payload: ToxinCreate, db: Session = Depends(get_db)):
    toxin = Toxin(
        name=payload.name,
        alternative_name=payload.alternative_name,
        description=payload.description,
        health_effects=payload.health_effects,
        prevention=payload.prevention,
        source_note=payload.source_note,
        status="APPROVED",
    )
    if payload.food_names:
        toxin.foods = db.query(Food).filter(Food.name.in_(payload.food_names)).all()
    db.add(toxin)
    db.commit()
    db.refresh(toxin)
    return toxin


@router.post("/import", response_model=ImportResult)
async def import_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    data = await file.read()
    name = (file.filename or "").lower()
    if name.endswith(".csv"):
        df = pd.read_csv(io.BytesIO(data))
    elif name.endswith((".xlsx", ".xls")):
        df = pd.read_excel(io.BytesIO(data))
    else:
        raise HTTPException(400, "Use a CSV or Excel file for this endpoint")

    required = {"food_name", "toxin"}
    if not required.issubset(set(df.columns)):
        raise HTTPException(400, f"Required columns: {sorted(required)}")

    # Imported rows intentionally become pending-review records, never published directly.
    created = 0
    for _, row in df.iterrows():
        food_name = str(row["food_name"]).strip()
        toxin_name = str(row["toxin"]).strip()
        if not food_name or not toxin_name or food_name == "nan" or toxin_name == "nan":
            continue

        clean_val = lambda v: None if pd.isna(v) or str(v).strip() in ("", "nan") else str(v).strip()

        food = db.query(Food).filter(Food.name == food_name).first()
        if not food:
            category = None
            category_name = clean_val(row.get("category"))
            if category_name:
                category = db.query(Category).filter(Category.name == category_name).first()
                if not category:
                    category = Category(name=category_name)
                    db.add(category)
                    db.flush()

            food = Food(
                name=food_name,
                scientific_name=clean_val(row.get("scientific_name")),
                description=clean_val(row.get("description")),
                category=category,
                status="PENDING_REVIEW",
            )
            db.add(food)
            db.flush()
            created += 1

        toxin = db.query(Toxin).filter(Toxin.name == toxin_name).first()
        if not toxin:
            toxin = Toxin(
                name=toxin_name,
                alternative_name=clean_val(row.get("alternative_name")),
                description=clean_val(row.get("toxin_description") or row.get("description")),
                health_effects=clean_val(row.get("health_effects")),
                prevention=clean_val(row.get("prevention")),
                source_note=clean_val(row.get("source_note")),
                status="PENDING_REVIEW",
            )
            db.add(toxin)
            db.flush()
            created += 1

        if toxin not in food.toxins:
            food.toxins.append(toxin)

    db.commit()
    return ImportResult(created_pending_records=created)
