from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session, joinedload
from ..database.session import get_db
from ..models.models import Toxin
from ..schemas.schemas import ToxinOut

router = APIRouter()


@router.get("", response_model=list[ToxinOut])
def list_toxins(q: str | None = Query(None), db: Session = Depends(get_db)):
    query = db.query(Toxin).options(joinedload(Toxin.foods)).filter(Toxin.status == "APPROVED")
    if q:
        like = f"%{q}%"
        query = query.filter(
            (Toxin.name.ilike(like))
            | (Toxin.alternative_name.ilike(like))
            | (Toxin.description.ilike(like))
        )
    return query.order_by(Toxin.name).all()


@router.get("/{toxin_id}", response_model=ToxinOut)
def get_toxin(toxin_id: int, db: Session = Depends(get_db)):
    toxin = (
        db.query(Toxin)
        .options(joinedload(Toxin.foods))
        .filter(Toxin.id == toxin_id, Toxin.status == "APPROVED")
        .first()
    )
    if not toxin:
        raise HTTPException(404, "Toxin not found")
    return toxin
