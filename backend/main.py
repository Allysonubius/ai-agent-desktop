import json
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware

from core.agent import process
from core.config import settings

app = FastAPI()

# =========================
# CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# REQUEST MODEL
# =========================
class ChatRequest(BaseModel):
    session_id: str
    message: str


# =========================
# CHAT STREAM (SIMPLES E CORRETO)
# =========================
@app.post("/chat")
def chat(req: ChatRequest):

    def generate():
        try:
            # 🔥 process já retorna NDJSON pronto
            for chunk in process(req.session_id, req.message):
                yield chunk  # ⚠️ NÃO modificar

        except Exception as e:
            yield json.dumps({
                "type": "error",
                "data": str(e)
            }) + "\n"

    return StreamingResponse(
        generate(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


# =========================
# CONFIG
# =========================
@app.post("/config")
def update_config(data: dict):

    if "workspace" in data:
        settings.WORKSPACE_DIR = data["workspace"]

    if "model" in data:
        settings.MODEL = data["model"]

    if "llmUrl" in data:
        settings.LLM_URL = data["llmUrl"]

    return {"status": "ok"}