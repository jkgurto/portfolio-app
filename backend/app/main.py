import json
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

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

class DashboardItem(BaseModel):
    title: str
    chart_id: str

_dashboards: dict[int, dict] = {} # id -> {id, title, chart_id}
_dashboards[0] = {"id": 0, "title": f"Water Use", "chart_id": "water-use"}
_dashboards[1] = {"id": 1, "title": f"Household Water Consumption", "chart_id": "household-water-consumption"}
_dashboards[2] = {"id": 2, "title": f"Waste Use", "chart_id": "waste-use"}

@app.get("/api/v1/dashboards")
def list_dashboards():
    return {
        "dashboards": [
            {"id": d["id"], "href": f"/api/v1/dashboards/{d['id']}"}
            for d in _dashboards.values()
        ]
    }


@app.get("/api/v1/dashboards/{dashboard_id}")
def get_dashboard(dashboard_id: int):
    print("get_dashboard", dashboard_id)
    try:
        if dashboard_id not in _dashboards:
            raise ValueError
    except ValueError:
        raise HTTPException(status_code=404, detail=f"Dashboard '{dashboard_id}' not found")

    data = {"id": dashboard_id, "title": _dashboards[dashboard_id]["title"], "chart_id": _dashboards[dashboard_id]["chart_id"] }
    print("data", data)
    return json.loads(json.dumps(data))


@app.post("/api/v1/dashboards/{dashboard_id}")
def create_dashboard(dashboard_id: int, item: DashboardItem):
    print("create_dashboard", dashboard_id, item)

    if _dashboards.get(dashboard_id):
        raise HTTPException(status_code=400, detail=f"Dashboard '{dashboard_id}' already exists")
    
    _dashboards[dashboard_id] = {"id": dashboard_id, "title": item.title, "chart_id": item.chart_id}


@app.patch("/api/v1/dashboards/{dashboard_id}")
def update_dashboard(dashboard_id: int):
    pass  # Placeholder for dashboard update logic


@app.delete("/api/v1/dashboards/{dashboard_id}")
def delete_dashboard(dashboard_id: int):

    if not _dashboards.get(dashboard_id):
        raise HTTPException(status_code=404, detail=f"Dashboard '{dashboard_id}' not found")

    _dashboards.pop(dashboard_id)


@app.get("/healthz")
def healthz():
    return {"status": "ok"}
