from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_healthz():
    resp = client.get("/healthz")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_get_chart_list():
    resp = client.get("/api/v1/charts")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, dict)
    assert len(data) > 0
    first = data["charts"][0]
    assert set(first.keys()) == {"id", "href"}
    assert isinstance(first["id"], str)
    assert isinstance(first["href"], str)


def test_get_known_chart():
    resp = client.get("/api/v1/charts/water-use")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) > 0
    first = data[0]
    assert set(first.keys()) == {"xaxis", "fullName", "yaxis"}
    assert isinstance(first["yaxis"], int)


def test_missing_chart_returns_404():
    resp = client.get("/api/v1/charts/does-not-exist")
    assert resp.status_code == 404
    assert "not found" in resp.json()["detail"]


def test_get_dashboard_list():
    resp = client.get("/api/v1/dashboards")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, dict)
    assert len(data) > 0
    print("data", data)
    first = data["dashboards"][0]
    print("first", first)
    assert set(first.keys()) == {"id", "href"}
    assert isinstance(first["id"], int)
    assert isinstance(first["href"], str)


def test_missing_dashboard_returns_404():
    resp = client.get("/api/v1/dashboards/1000") # Id that doesn't exist
    assert resp.status_code == 404
    assert "not found" in resp.json()["detail"]


def test_create_dashboard():
    resp = client.post("/api/v1/dashboards/10", json={"title": "Widget", "chart_id": "unknown-chart", "dimension" : "horizontal"})
    assert resp.status_code == 200
    data = resp.json()
    print("test_create_dashboard data", data, type(data))
    assert not data


def test_get_known_dashboard():
    resp = client.get("/api/v1/dashboards/0")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, dict)
    assert len(data) > 0
    assert set(data.keys()) == {"id", "title", "chart_id", "dimension"}
    assert isinstance(data["id"], int)
    assert isinstance(data["title"], str)
    assert isinstance(data["chart_id"], str)
    assert isinstance(data["dimension"], str)


def test_delete_dashboard():
    resp = client.delete("/api/v1/dashboards/0") # Same number added above
    assert resp.status_code == 200
    data = resp.json()
    print("test_delete_dashboard data", data, type(data))
    assert not data
