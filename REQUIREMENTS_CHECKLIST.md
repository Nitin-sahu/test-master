# Requirements Compliance Checklist

Based on `requirement.txt`

## Tech Stack

| Requirement | Status | Notes |
|-------------|--------|-------|
| Backend: Python (FastAPI) | ✅ | `backend/main.py`, routers, SQLAlchemy 2.0.36 |
| Frontend: React | ✅ | `frontend/` — React 19 + TypeScript + Tailwind CSS 4 + Vite |
| Database: SQLite | ✅ | `backend/database.py`, `salarite.db` |
| Real-time: Auto-refresh or WebSockets | ✅ | **WebSocket** at `/ws/activity` + polling fallback for tasks |
| Deployment: Render / Railway | ✅ | Structure supports it; add `Procfile` for uvicorn |

## Data Models (SQLite)

| Model | Fields | Status |
|-------|--------|--------|
| Tasks | ID, Title, Priority, Status, Assigned To, Created At, Completed At | ✅ |
| Interviews | ID, Candidate Name, Date & Time, Mode, Internal Room URL | ✅ |

## Mandatory Screens & Workflows

### Employer Dashboard (`/employer`)
| Feature | Status | Location |
|---------|--------|----------|
| Form to create and assign tasks | ✅ | `frontend/src/pages/Employer.tsx` |
| Live Task Summary cards (Pending / In Progress / Completed) | ✅ | `frontend/src/pages/Employer.tsx` |
| Activity Feed with real-time updates | ✅ | WebSocket `/ws/activity` |

### Virtual HR Dashboard (`/virtual-hr`)
| Feature | Status | Location |
|---------|--------|----------|
| View assigned tasks | ✅ | `frontend/src/pages/VirtualHR.tsx` |
| Filter tasks by assignee | ✅ | `frontend/src/pages/VirtualHR.tsx` |
| Update status to "In Progress" or "Completed" | ✅ | `frontend/src/pages/VirtualHR.tsx` |
| Backend auto-timestamps completion | ✅ | `backend/crud.py` |

### Interview Module
| Feature | Status | Location |
|---------|--------|----------|
| Virtual HR schedules interviews | ✅ | `frontend/src/pages/VirtualHR.tsx` |
| Internal URLs `/call-room/{id}` (no external links) | ✅ | `frontend/src/pages/CallRoom.tsx` |

## Backend Implementation

| Requirement | Status | Details |
|-------------|--------|---------|
| REST CRUD for Tasks | ✅ | `GET/POST/PATCH/DELETE /api/tasks` |
| REST CRUD for Interviews | ✅ | `GET/POST/PATCH/DELETE /api/interviews` |
| WebSocket or polling for Activity Feed | ✅ | WebSocket `ws://host/ws/activity` + `GET /api/activity` fallback |
| Auto-set `Completed At` on task completion | ✅ | `backend/crud.py` — server-side `datetime.now(timezone.utc)` |

## Frontend (React)

| Requirement | Status | Details |
|-------------|--------|---------|
| Two views: `/employer`, `/virtual-hr` | ✅ | React Router in `App.tsx` |
| Clean, functional UI (Tailwind CSS preferred) | ✅ | Tailwind CSS v4, Salarite-inspired design |
| Employer view reactively updates when Virtual HR acts | ✅ | WebSocket pushes activity + 5s task polling |

---

## WebSocket for Real-Time Update

**Location:** `backend/routers/websocket.py`

**Endpoint:** `ws://localhost:8000/ws/activity`

**Behavior:**
- Employer dashboard opens a WebSocket connection on load
- Server broadcasts the full activity list every 2 seconds to all connected clients
- When Virtual HR starts/completes a task or schedules an interview, the next broadcast includes the new activity
- Client renders activity feed from WebSocket messages (no HTTP polling for activity)
- Fallback: initial load uses `GET /api/activity` if WebSocket not yet connected

---

## Project Structure

```
test_proj/
├── requirement.txt              # Project requirements
├── REQUIREMENTS_CHECKLIST.md    # This file
├── README.md
├── backend/
│   ├── main.py                  # FastAPI app, CORS, routing, static files
│   ├── database.py              # SQLAlchemy engine, session, Base
│   ├── models.py                # Task, Interview, Activity models
│   ├── schemas.py               # Pydantic request/response schemas
│   ├── crud.py                  # DB operations, activity logging, auto-timestamp
│   ├── requirements.txt         # Python dependencies
│   ├── routers/
│   │   ├── tasks.py             # /api/tasks endpoints
│   │   ├── interviews.py        # /api/interviews endpoints
│   │   ├── activity.py          # /api/activity endpoint
│   │   └── websocket.py         # /ws/activity WebSocket
│   └── static/                  # Legacy vanilla JS frontend (kept for reference)
└── frontend/
    ├── package.json             # React 19, react-router-dom, Tailwind CSS 4, Vite
    ├── tsconfig.json
    ├── vite.config.ts           # React + Tailwind plugins, API proxy to backend
    ├── index.html
    └── src/
        ├── main.tsx             # React entry point
        ├── App.tsx              # React Router routes
        ├── api.ts               # Typed API client
        ├── style.css            # Tailwind CSS with Salarite theme
        ├── components/
        │   └── Layout.tsx       # Shared nav bar
        └── pages/
            ├── Home.tsx         # Landing page
            ├── Employer.tsx     # Employer Dashboard
            ├── VirtualHR.tsx    # Virtual HR Dashboard
            └── CallRoom.tsx     # Call room placeholder
```
