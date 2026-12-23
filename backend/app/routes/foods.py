from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session, joinedload
from ..database.session import get_db
from ..models.models import Food, Toxin
from ..schemas.schemas import FoodOut

router = APIRouter()


@router.get("", response_model=list[FoodOut])
def list_foods(q: str | None = Query(None), db: Session = Depends(get_db)):
    query = (
        db.query(Food)
        .options(joinedload(Food.category), joinedload(Food.toxins))
        .filter(Food.status == "APPROVED")
    )
    if q:
        like = f"%{q}%"
        query = query.filter(
            (Food.name.ilike(like))
            | (Food.scientific_name.ilike(like))
            | (Food.description.ilike(like))
            | (Food.toxins.any(Toxin.name.ilike(like)))
            | (Food.toxins.any(Toxin.alternative_name.ilike(like)))
        )
    return query.order_by(Food.name).all()


@router.get("/{food_id}", response_model=FoodOut)
def get_food(food_id: int, db: Session = Depends(get_db)):
    food = (
        db.query(Food)
        .options(joinedload(Food.category), joinedload(Food.toxins))
        .filter(Food.id == food_id, Food.status == "APPROVED")
        .first()
    )
    if not food:
        raise HTTPException(404, "Food not found")
    return food
