from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import users, notes, flashcards, quizzes, ai, analytics


Base.metadata.create_all(bind=engine)

app = FastAPI(title="VAYRON AI Study Companion API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(notes.router)
app.include_router(flashcards.router)
app.include_router(quizzes.router)
app.include_router(ai.router)
app.include_router(analytics.router)


@app.get("/health")
def health():
    return {"status": "ok"}
