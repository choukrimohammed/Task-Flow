from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import schemas
from ..deps import get_db
from ..crud import tasks as crud_tasks
from ..crud import projects as crud_projects

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=list[schemas.TaskOut])
def list_tasks(
    project_id: int | None = None,
    status: str | None = Query(default=None),
    priority: str | None = Query(default=None),
    q: str | None = Query(default=None),
    due_before: date | None = None,
    due_after: date | None = None,
    db: Session = Depends(get_db),
):
    return crud_tasks.list_tasks(
        db,
        project_id=project_id,
        status=status,
        priority=priority,
        q=q,
        due_before=due_before,
        due_after=due_after,
    )


@router.post("/", response_model=schemas.TaskOut, status_code=201)
def create_task(payload: schemas.TaskCreate, db: Session = Depends(get_db)):
    project = crud_projects.get_project(db, payload.project_id)
    if not project:
        raise HTTPException(status_code=400, detail="Project does not exist")
    return crud_tasks.create_task(db, payload)


@router.get("/{task_id}", response_model=schemas.TaskOut)
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = crud_tasks.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=schemas.TaskOut)
def update_task(task_id: int, payload: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = crud_tasks.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if payload.project_id is not None:
        project = crud_projects.get_project(db, payload.project_id)
        if not project:
            raise HTTPException(status_code=400, detail="Project does not exist")
    return crud_tasks.update_task(db, task, payload)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = crud_tasks.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    crud_tasks.delete_task(db, task)
    return None
