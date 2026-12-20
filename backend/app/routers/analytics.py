from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import models


router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/weak-topics/{owner_id}")
def weak_topics(owner_id: int, db: Session = Depends(get_db)):
    attempts = (
        db.query(models.QuizAttempt)
        .filter(models.QuizAttempt.owner_id == owner_id)
        .all()
    )
    if not attempts:
        return {"owner_id": owner_id, "weak_topics": [], "avg_score": 0.0}
    avg = sum(a.score for a in attempts) / len(attempts)
    topics = {}
    for a in attempts:
        quiz = db.query(models.Quiz).filter(models.Quiz.id == a.quiz_id).first()
        topic = quiz.topic if quiz else "unknown"
        topics.setdefault(topic, []).append(a.score / a.total if a.total else 0)
    weak = [t for t, scores in topics.items() if sum(scores) / len(scores) < 0.7]
    return {
        "owner_id": owner_id,
        "avg_score": round(avg * 100, 2),
        "total_attempts": len(attempts),
        "weak_topics": weak,
    }
