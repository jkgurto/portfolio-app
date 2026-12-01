from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_healthz():
    resp = client.get("/healthz")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

def test_get_known_chart():
    resp = client.get("/api/v1/charts/water-use")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)  # adjust to your actual shape
    assert len(data) > 0
    first = data[0]
    assert set(first.keys()) == {"shortName", "fullName", "waterConsumption"}
    assert isinstance(first["waterConsumption"], int)

def test_missing_chart_returns_404():
    resp = client.get("/api/v1/charts/does-not-exist")
    assert resp.status_code == 404
    assert "not found" in resp.json()["detail"]
