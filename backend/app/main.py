import json
from pathlib import Path
from fastapi import FastAPI, HTTPException

app = FastAPI()

DATA_DIR = Path(__file__).resolve().parents[2] / "frontend" / "public" / "data"

@app.get("/api/v1/charts/{chart_id}")
def get_chart(chart_id: str):
    path = DATA_DIR / f"{chart_id}.json"
    if not path.is_file():
        raise HTTPException(status_code=404, detail=f"Chart '{chart_id}' not found")
    return json.loads(path.read_text())

@app.get("/healthz")
def healthz():
    return {"status": "ok"}
