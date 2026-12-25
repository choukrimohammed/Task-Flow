from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from .. import models, schemas
from ..deps import get_db

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/", response_model=schemas.DashboardStats)
def get_dashboard(db: Session = Depends(get_db)):
    total_projects = db.scalar(select(func.count()).select_from(models.Project)) or 0
    total_tasks = db.scalar(select(func.count()).select_from(models.Task)) or 0
    todo_tasks = db.scalar(select(func.count()).select_from(models.Task).where(models.Task.status == "todo")) or 0
    in_progress_tasks = db.scalar(select(func.count()).select_from(models.Task).where(models.Task.status == "in_progress")) or 0
    done_tasks = db.scalar(select(func.count()).select_from(models.Task).where(models.Task.status == "done")) or 0
    today = date.today()
    overdue_tasks = db.scalar(
        select(func.count()).select_from(models.Task).where(
            models.Task.status != "done",
            models.Task.due_date != None,  # noqa: E711
            models.Task.due_date < today,
        )
    ) or 0
    return schemas.DashboardStats(
        total_projects=total_projects,
        total_tasks=total_tasks,
        todo_tasks=todo_tasks,
        in_progress_tasks=in_progress_tasks,
        done_tasks=done_tasks,
        overdue_tasks=overdue_tasks,
    )
