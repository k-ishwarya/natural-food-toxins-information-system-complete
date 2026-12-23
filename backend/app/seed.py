"""Seed the database with demo categories, foods, toxins and an admin account.

Runs once at startup if the foods table is empty, so a fresh clone works
immediately with `uvicorn app.main:app --reload` and no manual data entry.
"""
from sqlalchemy.orm import Session
from .models.models import User, Category, Food, Toxin
from .auth.security import hash_password

CATEGORIES = [
    ("Root vegetables", "Root and tuber crops"),
    ("Legumes", "Beans and other legumes"),
    ("Vegetables", "Common vegetable foods"),
    ("Nuts & seeds", "Seeds and nut crops"),
    ("Mushrooms", "Cultivated and wild mushrooms"),
]

TOXINS = [
    dict(
        name="Cyanogenic glycosides",
        alternative_name="Linamarin, Amygdalin",
        description="Plant compounds that can release hydrogen cyanide when plant tissues are damaged or processed.",
        health_effects="Exposure can cause acute toxicity; severity depends on exposure and circumstances.",
        prevention="Use appropriate processing and cooking practices for cassava products.",
        source_note="Authoritative food-safety guidance should be consulted for preparation details.",
    ),
    dict(
        name="Phytohaemagglutinin",
        alternative_name="PHA, Kidney bean lectin",
        description="A lectin found in legumes, particularly raw or inadequately cooked kidney beans.",
        health_effects="Significant exposure can cause gastrointestinal symptoms such as nausea, vomiting and diarrhea.",
        prevention="Appropriate cooking reduces the lectin activity.",
        source_note="Use recognized food-safety guidance for bean preparation.",
    ),
    dict(
        name="Glycoalkaloids",
        alternative_name="Solanine, Chaconine",
        description="Naturally occurring potato compounds including solanine and chaconine.",
        health_effects="High exposure can cause gastrointestinal and neurological symptoms.",
        prevention="Avoid eating green or heavily sprouted potatoes and follow food-safety guidance.",
        source_note="Consult recognized food-safety authorities for current guidance.",
    ),
    dict(
        name="Aflatoxins",
        alternative_name="Mycotoxins",
        description="Mycotoxins produced by certain Aspergillus fungi that can contaminate crops under favorable conditions.",
        health_effects="Chronic exposure is associated with liver toxicity and increased cancer risk.",
        prevention="Good crop storage and moisture control reduce fungal growth and contamination.",
        source_note="Consult WHO/FAO and national food-safety guidance.",
    ),
    dict(
        name="Mushroom toxins",
        alternative_name="Amatoxins, Muscarine, Ibotenic acid",
        description="A broad group of toxins occurring in certain mushroom species.",
        health_effects="Effects vary substantially by species and toxin and may include gastrointestinal, neurological or organ toxicity.",
        prevention="Do not consume unidentified wild mushrooms; use reliable expert identification.",
        source_note="Consult poison-control and public-health guidance when exposure is suspected.",
    ),
]

FOODS = [
    dict(
        name="Cassava",
        scientific_name="Manihot esculenta",
        category="Root vegetables",
        description="A starchy root crop that can contain cyanogenic glycosides. Appropriate processing is important for food safety.",
        toxins=["Cyanogenic glycosides"],
    ),
    dict(
        name="Kidney Beans",
        scientific_name="Phaseolus vulgaris",
        category="Legumes",
        description="Kidney beans can contain phytohaemagglutinin, with levels reduced by appropriate cooking.",
        toxins=["Phytohaemagglutinin"],
    ),
    dict(
        name="Potato",
        scientific_name="Solanum tuberosum",
        category="Vegetables",
        description="Potatoes can contain the glycoalkaloids solanine and chaconine, with higher concentrations associated with green or sprouted portions.",
        toxins=["Glycoalkaloids"],
    ),
    dict(
        name="Groundnuts",
        scientific_name="Arachis hypogaea",
        category="Nuts & seeds",
        description="Groundnuts can be affected by Aspergillus fungi that produce aflatoxins under favorable conditions.",
        toxins=["Aflatoxins"],
    ),
    dict(
        name="Wild Mushrooms",
        scientific_name="Various species",
        category="Mushrooms",
        description="Some wild mushroom species contain naturally occurring toxins. Identification by experts is important before consumption.",
        toxins=["Mushroom toxins"],
    ),
]

ADMIN_EMAIL = "admin@foodtox.com"
ADMIN_PASSWORD = "Admin@123"


def seed_if_empty(db: Session) -> None:
    if db.query(Food).count() > 0:
        return

    categories = {}
    for name, description in CATEGORIES:
        cat = Category(name=name, description=description)
        db.add(cat)
        categories[name] = cat
    db.flush()

    toxins = {}
    for t in TOXINS:
        toxin = Toxin(status="APPROVED", **t)
        db.add(toxin)
        toxins[t["name"]] = toxin
    db.flush()

    for f in FOODS:
        food = Food(
            name=f["name"],
            scientific_name=f["scientific_name"],
            description=f["description"],
            category=categories.get(f["category"]),
            status="APPROVED",
        )
        food.toxins = [toxins[n] for n in f["toxins"] if n in toxins]
        db.add(food)

    if not db.query(User).filter(User.email == ADMIN_EMAIL).first():
        db.add(User(
            name="Demo Admin",
            email=ADMIN_EMAIL,
            password_hash=hash_password(ADMIN_PASSWORD),
            role="ADMIN",
        ))

    db.commit()
