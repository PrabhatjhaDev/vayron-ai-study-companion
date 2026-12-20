from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.services import get_ai_service


router = APIRouter(prefix="/ai", tags=["ai"])


class TutorRequest(BaseModel):
    question: str
    context: Optional[str] = None


class NotesRequest(BaseModel):
    topic: str


class FlashcardsRequest(BaseModel):
    topic: str
    count: int = 5


class QuizRequest(BaseModel):
    topic: str
    count: int = 5


@router.post("/tutor")
async def tutor(req: TutorRequest):
    svc = get_ai_service()
    answer = await svc.tutor_response(req.question, req.context or "")
    return {"answer": answer}


@router.post("/notes")
async def ai_notes(req: NotesRequest):
    svc = get_ai_service()
    content = await svc.generate_notes(req.topic)
    return {"topic": req.topic, "content": content}


@router.post("/flashcards")
async def ai_flashcards(req: FlashcardsRequest):
    svc = get_ai_service()
    cards = await svc.generate_flashcards(req.topic, req.count)
    return {"topic": req.topic, "flashcards": cards}


@router.post("/quiz")
async def ai_quiz(req: QuizRequest):
    svc = get_ai_service()
    quiz = await svc.generate_quiz(req.topic, req.count)
    return {"topic": req.topic, "quiz": quiz}


@router.get("/provider")
def provider_info():
    svc = get_ai_service()
    return {
        "provider": svc.provider,
        "configured": bool(svc.gemini_key) if svc.provider == "gemini" else True,
        "ollama_base": svc.ollama_base if svc.provider == "ollama" else None,
    }
