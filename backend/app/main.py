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
    allow_methods=["GET"],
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


@app.get("/api/v1/dashboards")
def list_dashboards():
    return {
        "dashboards": [
            {"id": p, "href": f"/api/v1/dashboards/{p}"}
            for p in range(10)
        ]
    }


@app.get("/api/v1/dashboards/{dashboard_id}")
def get_dashboard(dashboard_id: str):
    try:
        id = int(dashboard_id)
        if (id > 9):
            raise ValueError
    except ValueError:
        raise HTTPException(status_code=404, detail=f"Dashboard '{dashboard_id}' not found")

    data = {"id": dashboard_id, "title": "Placeholder " + str(dashboard_id), "img": "/favicon.svg" }
    print("data", data)
    return json.loads(json.dumps(data))



@app.post("/api/v1/dashboards/{dashboard_id}")
def create_dashboard(dashboard_id: str):
    pass  # Placeholder for dashboard creation logic


@app.patch("/api/v1/dashboards/{dashboard_id}")
def update_dashboard(dashboard_id: str):
    pass  # Placeholder for dashboard update logic


@app.delete("/api/v1/dashboards/{dashboard_id}")
def delete_dashboard(dashboard_id: str):
    pass  # Placeholder for dashboard deletion logic


@app.get("/healthz")
def healthz():
    return {"status": "ok"}
