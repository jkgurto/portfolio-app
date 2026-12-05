import json
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

ALLOWED_ORIGINS = os.getenv(
    "CORS_ORIGINS", "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
)

DATA_DIR = Path(os.getenv("DATA_DIR", Path(__file__).resolve().parents[2] / "frontend" / "public" / "data"))

@app.get("/api/v1/charts")
def list_charts():
    return {
        "charts": [
            {"id": p.stem, "href": f"/api/v1/charts/{p.stem}"}
            for p in sorted(DATA_DIR.glob("*.json"))
        ]
    }


@app.get("/api/v1/charts/{chart_id}")
def get_chart(chart_id: str):
    path = DATA_DIR / f"{chart_id}.json"
    if not path.is_file():
        raise HTTPException(status_code=404, detail=f"Chart '{chart_id}' not found")
    return json.loads(path.read_text())


_dashboards: dict[int, dict] = {} # id -> {id, name, chart_ids, created_at}
for i in range(1, 4): # Test data
    _dashboards[i] = {"id": i, "name": f"Dashboard {i}", "chart_ids": [], "created_at": None}

@app.get("/api/v1/dashboards")
def list_dashboards():
    return {
        "dashboards": [
            {"id": d["id"], "href": f"/api/v1/dashboards/{d['id']}"}
            for d in _dashboards.values()
        ]
    }


@app.get("/api/v1/dashboards/{dashboard_id}")
def get_dashboard(dashboard_id: str):
    try:
        id = int(dashboard_id)
        if id not in _dashboards:
            raise ValueError
    except ValueError:
        raise HTTPException(status_code=404, detail=f"Dashboard '{dashboard_id}' not found")

    data = {"id": dashboard_id, "title": "Placeholder " + str(dashboard_id), "img": "/favicon.svg" }
    print("data", data)
    return json.loads(json.dumps(data))



@app.post("/api/v1/dashboards/{dashboard_id}")
def create_dashboard(dashboard_id: str):
    print("create_dashboard", dashboard_id)
    try:
        i = int(dashboard_id)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Dashboard '{dashboard_id}' is not an integer")

    if _dashboards.get(i):
        raise HTTPException(status_code=400, detail=f"Dashboard '{dashboard_id}' already exists")
    
    _dashboards[i] = {"id": i, "name": f"Dashboard {i}", "chart_ids": [], "created_at": None}


@app.patch("/api/v1/dashboards/{dashboard_id}")
def update_dashboard(dashboard_id: str):
    pass  # Placeholder for dashboard update logic


@app.delete("/api/v1/dashboards/{dashboard_id}")
def delete_dashboard(dashboard_id: str):
    try:
        i = int(dashboard_id)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Dashboard '{dashboard_id}' is not an integer")

    if not _dashboards.get(i):
        raise HTTPException(status_code=404, detail=f"Dashboard '{dashboard_id}' not found")

    _dashboards.pop(i)


@app.get("/healthz")
def healthz():
    return {"status": "ok"}
