# VAYRON AI Study Companion

Production-style AI learning platform with a FastAPI backend and Next.js frontend.

## Features
- AI tutoring chat (mock/demo mode by default; optional Gemini/Ollama)
- Smart notes generation from study topics
- Flashcard generation and review
- Quiz generation, scoring, and attempt history
- Student performance analytics and weak-topic detection
- Responsive dashboard UI

## Stack
- Frontend: Next.js, TypeScript, React
- Backend: FastAPI, Python, SQLAlchemy, SQLite
- AI: pluggable provider (mock default, Gemini/Ollama optional)

## Architecture
`mermaid
flowchart LR
  U[Student] --> FE[Next.js Frontend]
  FE --> API[FastAPI Backend]
  API --> DB[(SQLite)]
  API --> AI[AI Provider]
  AI --> MOCK[Mock/Demo]
  AI --> GEM[Gemini optional]
  AI --> OLL[Ollama optional]
`

## Quick Start (local)
### 1) Backend
`ash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
`

### 2) Frontend
`ash
cd frontend
npm install
cp .env.example .env.local
npm run dev
`
Open http://localhost:3000 (backend at http://localhost:8000).

## Environment Variables
### backend/.env
- DATABASE_URL - SQLite URL (default sqlite:///./app/data/vayron.db)
- AI_PROVIDER - mock (default), gemini, or ollama
- GEMINI_API_KEY - required only for gemini mode
- OLLAMA_BASE_URL - default http://localhost:11434
- OLLAMA_MODEL - default llama3.1

### frontend/.env.local
- NEXT_PUBLIC_API_URL - backend URL (default http://localhost:8000)

## Tests
Backend:
`ash
cd backend
pytest -q
`
Frontend:
`ash
cd frontend
npm test
npm run build
`

## API Docs
- Swagger: http://localhost:8000/docs
- See docs/API.md

## Demo Mode
Default AI_PROVIDER=mock works with no external keys/credentials and produces deterministic educational responses for testing/demo.

## License
MIT
