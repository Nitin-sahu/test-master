"""WebSocket endpoint for real-time Activity Feed updates."""
import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from database import SessionLocal
import crud

router = APIRouter(tags=["websocket"])


class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []
        self._broadcast_task = None
        self._task_started = False

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def _fetch_and_broadcast(self):
        db = SessionLocal()
        try:
            activities = crud.get_activities(db, limit=50)
            data = [
                {"id": a.id, "message": a.message, "created_at": a.created_at.isoformat() if a.created_at else ""}
                for a in activities
            ]
            msg = json.dumps({"type": "activity", "items": data})
            for ws in list(self.active):
                try:
                    await ws.send_text(msg)
                except Exception:
                    self.disconnect(ws)
        finally:
            db.close()

    async def broadcast_loop(self):
        while True:
            await asyncio.sleep(2)
            if self.active:
                await self._fetch_and_broadcast()


manager = ConnectionManager()


@router.websocket("/ws/activity")
async def websocket_activity(websocket: WebSocket):
    await manager.connect(websocket)
    if not manager._task_started:
        manager._task_started = True
        manager._broadcast_task = asyncio.create_task(manager.broadcast_loop())
    try:
        await manager._fetch_and_broadcast()
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text(json.dumps({"type": "pong"}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
