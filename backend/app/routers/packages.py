from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Package, PackageApprovalStatus
from app.schemas import PackageResponse

router = APIRouter()


@router.get("", response_model=list[PackageResponse])
def list_packages(
    db: Annotated[Session, Depends(get_db)],
    featured: bool | None = Query(default=None),
):
    query = db.query(Package).filter(Package.approval_status == PackageApprovalStatus.PUBLISHED.value)
    if featured is not None:
        query = query.filter(Package.featured == featured)
    return query.order_by(Package.id).all()


@router.get("/{package_id}", response_model=PackageResponse)
def get_package(package_id: int, db: Annotated[Session, Depends(get_db)]):
    package = db.get(Package, package_id)
    if package is None or package.approval_status != PackageApprovalStatus.PUBLISHED.value:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return package
