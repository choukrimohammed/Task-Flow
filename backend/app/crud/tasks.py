from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import select, or_

from .. import models, schemas


def list_tasks(
    db: Session,
    *,
    project_id: int | None = None,
    status: str | None = None,
    priority: str | None = None,
    q: str | None = None,
    due_before: date | None = None,
    due_after: date | None = None,
) -> list[models.Task]:
    stmt = select(models.Task)
    if project_id is not None:
        stmt = stmt.where(models.Task.project_id == project_id)
    if status:
        stmt = stmt.where(models.Task.status == status)
    if priority:
        stmt = stmt.where(models.Task.priority == priority)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(models.Task.title.ilike(like), models.Task.description.ilike(like)))
    if due_before:
        stmt = stmt.where(models.Task.due_date != None).where(models.Task.due_date <= due_before)  # noqa: E711
    if due_after:
        stmt = stmt.where(models.Task.due_date != None).where(models.Task.due_date >= due_after)  # noqa: E711
    stmt = stmt.order_by(models.Task.created_at.desc())
    return list(db.scalars(stmt))


def get_task(db: Session, task_id: int) -> models.Task | None:
    return db.get(models.Task, task_id)


def create_task(db: Session, payload: schemas.TaskCreate) -> models.Task:
    task = models.Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(db: Session, task: models.Task, payload: schemas.TaskUpdate) -> models.Task:
    data = payload.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(task, key, value)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: models.Task) -> None:
    db.delete(task)
    db.commit()
