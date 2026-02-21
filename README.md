# Salarite Virtual HR + ATS Platform

A Virtual HR and ATS foundation for Salarite. Employers assign tasks, Virtual HR executes them and schedules interviews, with real-time updates.

## Tech Stack

- **Backend:** FastAPI (Python 3.13+)
- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 (Vite)
- **Database:** SQLite
- **Real-time:** WebSocket (`/ws/activity`) + polling fallback

## Quick Start

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at http://localhost:8000

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173 (Vite proxies `/api` and `/ws` to the backend)

## Routes

| Route | Description |
|-------|-------------|
| `/` | Home — choose Employer or Virtual HR dashboard |
| `/employer` | Employer Dashboard — create tasks, view summary, activity feed |
| `/virtual-hr` | Virtual HR Dashboard — tasks, schedule interviews |
| `/call-room/{id}` | Internal call room placeholder |

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tasks` | List all tasks (optional `?assigned_to=` filter) |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/{id}` | Update task status (auto-timestamps completion) |
| `DELETE` | `/api/tasks/{id}` | Delete a task |
| `GET` | `/api/interviews` | List all interviews |
| `POST` | `/api/interviews` | Schedule an interview (generates `/call-room/{id}`) |
| `DELETE` | `/api/interviews/{id}` | Delete an interview |
| `GET` | `/api/activity` | Activity feed (HTTP fallback) |
| `WS` | `/ws/activity` | Real-time activity feed via WebSocket |
