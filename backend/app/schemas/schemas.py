from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime


# ---------- Auth ----------

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: EmailStr
    role: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Categories ----------

class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: Optional[str] = None


# ---------- Toxins ----------

class ToxinCreate(BaseModel):
    name: str
    alternative_name: Optional[str] = None
    description: Optional[str] = None
    health_effects: Optional[str] = None
    prevention: Optional[str] = None
    source_note: Optional[str] = None
    food_names: list[str] = []


class ToxinBrief(BaseModel):
    """Toxin summary embedded inside a FoodOut — enough for the food detail
    page to render associated-toxin cards without a second round trip."""
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    alternative_name: Optional[str] = None
    description: Optional[str] = None
    health_effects: Optional[str] = None
    prevention: Optional[str] = None


class ToxinOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    alternative_name: Optional[str] = None
    description: Optional[str] = None
    health_effects: Optional[str] = None
    prevention: Optional[str] = None
    source_note: Optional[str] = None
    status: str
    created_at: datetime
    foods: list["FoodBrief"] = []


# ---------- Foods ----------

class FoodCreate(BaseModel):
    name: str
    scientific_name: Optional[str] = None
    category_name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    toxin_names: list[str] = []


class FoodBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str


class FoodOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    scientific_name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    created_at: datetime
    category: Optional[CategoryOut] = None
    toxins: list[ToxinBrief] = []


ToxinOut.model_rebuild()
FoodOut.model_rebuild()


# ---------- Admin / review workflow ----------

class PendingItem(BaseModel):
    id: int
    type: str  # "food" | "toxin"
    name: str
    description: Optional[str] = None
    created_at: datetime


class DashboardStats(BaseModel):
    foods: int
    toxins: int
    users: int
    pending: int


class ImportResult(BaseModel):
    created_pending_records: int
    status: str = "PENDING_REVIEW"


# ---------- Chat ----------

class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    answer: str
    sources: list[str] = []
