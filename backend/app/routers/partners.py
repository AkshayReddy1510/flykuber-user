from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Partner
from app.schemas import PartnerResponse

router = APIRouter()


@router.get("", response_model=list[PartnerResponse])
def list_partners(db: Annotated[Session, Depends(get_db)]):
    return db.query(Partner).order_by(Partner.id).all()
