import os
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal, engine, Base
from app import models


@pytest.fixture(scope="module")
def client():
    db_path = os.path.join(os.path.dirname(__file__), "..", "app", "data", "vayron.db")
    engine.dispose()
    if os.path.exists(db_path):
        os.remove(db_path)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c
    engine.dispose()
    Base.metadata.drop_all(bind=engine)


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_create_user(client):
    r = client.post("/users/", json={"username": "alice", "email": "alice@example.com"})
    assert r.status_code == 201, r.text
    data = r.json()
    assert data["username"] == "alice"
    assert data["id"] == 1


def test_duplicate_user(client):
    client.post("/users/", json={"username": "bob", "email": "bob@example.com"})
    r = client.post("/users/", json={"username": "bob", "email": "bob2@example.com"})
    assert r.status_code == 409


def test_crud_note(client):
    client.post("/users/", json={"username": "carol", "email": "carol@example.com"})
    r = client.post("/notes/?owner_id=1", json={"title": "Python Basics", "content": "Learn Python", "topic": "python"})
    assert r.status_code == 201, r.text
    note = r.json()
    assert note["title"] == "Python Basics"
    r2 = client.get("/notes/?owner_id=1")
    assert len(r2.json()) >= 1


def test_flashcard_and_known(client):
    client.post("/users/", json={"username": "dave", "email": "dave@example.com"})
    r = client.post("/flashcards/?owner_id=1", json={"question": "What is Python?", "answer": "A language", "topic": "python"})
    assert r.status_code == 201
    card_id = r.json()["id"]
    r2 = client.patch(f"/flashcards/{card_id}/known?known=true")
    assert r2.json()["is_known"] is True


def test_quiz_attempt(client):
    client.post("/users/", json={"username": "eve", "email": "eve@example.com"})
    r = client.post("/quizzes/?owner_id=1", json={"title": "Python Quiz", "topic": "python"})
    assert r.status_code == 201
    quiz_id = r.json()["id"]
    r2 = client.post(f"/quizzes/{quiz_id}/attempts", json={"quiz_id": quiz_id, "score": 4, "total": 5})
    assert r2.status_code == 201
    assert r2.json()["score"] == 4


def test_ai_provider(client):
    r = client.get("/ai/provider")
    assert r.status_code == 200
    assert r.json()["provider"] == "mock"


def test_analytics(client):
    r = client.get("/analytics/weak-topics/1")
    assert r.status_code == 200
    assert "weak_topics" in r.json()
