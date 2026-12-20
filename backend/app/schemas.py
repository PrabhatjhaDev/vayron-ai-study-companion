from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class UserCreate(BaseModel):
    username: str = Field(min_length=2, max_length=120)
    email: Optional[str] = None


class UserOut(BaseModel):
    id: int
    username: str
    email: Optional[str]
    class Config:
        from_attributes = True


class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1)
    topic: Optional[str] = Field(max_length=120, default=None)


class NoteOut(BaseModel):
    id: int
    title: str
    content: str
    topic: Optional[str]
    created_at: datetime
    owner_id: int
    class Config:
        from_attributes = True


class FlashcardCreate(BaseModel):
    question: str = Field(min_length=1)
    answer: str = Field(min_length=1)
    topic: Optional[str] = Field(max_length=120, default=None)


class FlashcardOut(BaseModel):
    id: int
    question: str
    answer: str
    topic: Optional[str]
    is_known: bool
    created_at: datetime
    owner_id: int
    class Config:
        from_attributes = True


class QuizCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    topic: Optional[str] = Field(max_length=120, default=None)


class QuizOut(BaseModel):
    id: int
    title: str
    topic: Optional[str]
    question_count: int
    created_at: datetime
    owner_id: int
    class Config:
        from_attributes = True


class QuizAttemptCreate(BaseModel):
    quiz_id: int
    score: float = Field(ge=0)
    total: int = Field(ge=1)


class QuizAttemptOut(BaseModel):
    id: int
    score: float
    total: int
    created_at: datetime
    quiz_id: int
    owner_id: Optional[int] = None
    class Config:
        from_attributes = True


class HealthResponse(BaseModel):
    status: str
    database: str
