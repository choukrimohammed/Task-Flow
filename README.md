# TaskFlow (my_first_project)

Local full-stack task/project manager.

## Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS
- Backend: Python + FastAPI + SQLAlchemy + Pydantic
- Database: SQLite (`backend/app.db`, auto-created)
- Tests: Pytest (backend), Vitest + React Testing Library (frontend)

## Project structure
```text
my_first_project/
  backend/
    app/            # FastAPI app (models, schemas, crud, routers)
    tests/          # Pytest tests
    requirements.txt
    pytest.ini
  frontend/
    src/            # React + TS UI
    package.json
    vite.config.ts
  README.md
```

## Prerequisites
- Python 3.11+ (with `pip`)
- Node.js 18+ and npm

## Backend setup & run
```powershell
cd C:\AI\projects\my_first_project\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- API: http://127.0.0.1:8000
- Docs: http://127.0.0.1:8000/docs

## Frontend setup & run
```powershell
cd C:\AI\projects\my_first_project\frontend
npm install
npm run dev
```
- App: http://localhost:5173
- The frontend expects the API at `http://127.0.0.1:8000` (configurable via `VITE_API_BASE_URL`).

## Running tests
Backend:
```powershell
cd C:\AI\projects\my_first_project\backend
.\.venv\Scripts\Activate.ps1
pytest
```

Frontend:
```powershell
cd C:\AI\projects\my_first_project\frontend
npm run test
```

## Features
- Projects and tasks CRUD
- Task status (`todo`, `in_progress`, `done`), priority (`low`, `medium`, `high`), due dates
- Search and filtering (by status/priority/project/text)
- Dashboard summary stats (including overdue)
- Responsive UI

## Notes
- CORS is configured for `http://localhost:5173` and `http://127.0.0.1:5173`.
- This project is intended for local development only.
