from fastapi.testclient import TestClient

from app.main import app


def test_root_status_endpoint():
    with TestClient(app) as client:
        response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"


def test_versioned_health_endpoint_and_swagger_docs():
    with TestClient(app) as client:
        health = client.get("/api/v1/health")
        docs = client.get("/docs")
    assert health.status_code == 200
    assert health.json()["status"] == "ok"
    assert docs.status_code == 200
