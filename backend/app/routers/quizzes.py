from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas


router = APIRouter(prefix="/quizzes", tags=["quizzes"])


@router.post("/", response_model=schemas.QuizOut, status_code=201)
def create_quiz(quiz: schemas.QuizCreate, owner_id: int, db: Session = Depends(get_db)):
    owner = db.query(models.User).filter(models.User.id == owner_id).first()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner user not found")
    db_quiz = models.Quiz(title=quiz.title, topic=quiz.topic, question_count=0, owner_id=owner_id)
    db.add(db_quiz)
    db.commit()
    db.refresh(db_quiz)
    return db_quiz


@router.get("/", response_model=List[schemas.QuizOut])
def list_quizzes(owner_id: int, db: Session = Depends(get_db)):
    return db.query(models.Quiz).filter(models.Quiz.owner_id == owner_id).all()


@router.get("/{quiz_id}", response_model=schemas.QuizOut)
def get_quiz(quiz_id: int, db: Session = Depends(get_db)):
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz


@router.post("/{quiz_id}/attempts", response_model=schemas.QuizAttemptOut, status_code=201)
def submit_attempt(quiz_id: int, attempt: schemas.QuizAttemptCreate, db: Session = Depends(get_db)):
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    if attempt.score > attempt.total:
        raise HTTPException(status_code=400, detail="Score cannot exceed total")
    db_attempt = models.QuizAttempt(**attempt.model_dump())
    db.add(db_attempt)
    db.commit()
    db.refresh(db_attempt)
    return db_attempt


@router.get("/{quiz_id}/attempts", response_model=List[schemas.QuizAttemptOut])
def list_attempts(quiz_id: int, db: Session = Depends(get_db)):
    return db.query(models.QuizAttempt).filter(models.QuizAttempt.quiz_id == quiz_id).all()
