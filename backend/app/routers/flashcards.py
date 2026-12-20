from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas


router = APIRouter(prefix="/flashcards", tags=["flashcards"])


@router.post("/", response_model=schemas.FlashcardOut, status_code=201)
def create_flashcard(card: schemas.FlashcardCreate, owner_id: int, db: Session = Depends(get_db)):
    owner = db.query(models.User).filter(models.User.id == owner_id).first()
    if not owner:
        raise HTTPException(status_code=404, detail="Owner user not found")
    db_card = models.Flashcard(**card.model_dump(), owner_id=owner_id)
    db.add(db_card)
    db.commit()
    db.refresh(db_card)
    return db_card


@router.get("/", response_model=List[schemas.FlashcardOut])
def list_flashcards(owner_id: int, db: Session = Depends(get_db)):
    return db.query(models.Flashcard).filter(models.Flashcard.owner_id == owner_id).all()


@router.get("/{card_id}", response_model=schemas.FlashcardOut)
def get_flashcard(card_id: int, db: Session = Depends(get_db)):
    card = db.query(models.Flashcard).filter(models.Flashcard.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    return card


@router.patch("/{card_id}/known", response_model=schemas.FlashcardOut)
def mark_known(card_id: int, known: bool, db: Session = Depends(get_db)):
    card = db.query(models.Flashcard).filter(models.Flashcard.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    card.is_known = known
    db.commit()
    db.refresh(card)
    return card


@router.delete("/{card_id}", status_code=204)
def delete_flashcard(card_id: int, db: Session = Depends(get_db)):
    card = db.query(models.Flashcard).filter(models.Flashcard.id == card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    db.delete(card)
    db.commit()
    return None
