from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
from contextlib import asynccontextmanager

from database import init_db
from routers import tasks, interviews, activity, websocket

STATIC_DIR = Path(__file__).parent / "static"


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Salarite Virtual HR + ATS",
    description="Virtual HR and ATS Platform for Salarite",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks.router)
app.include_router(interviews.router)
app.include_router(activity.router)
app.include_router(websocket.router)

app.mount("/static", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")


@app.get("/")
def root():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/employer")
def employer():
    return FileResponse(STATIC_DIR / "employer.html")


@app.get("/virtual-hr")
def virtual_hr():
    return FileResponse(STATIC_DIR / "virtual-hr.html")


@app.get("/call-room/{room_id:int}")
def call_room(room_id: int):
    return FileResponse(STATIC_DIR / "call-room.html")
