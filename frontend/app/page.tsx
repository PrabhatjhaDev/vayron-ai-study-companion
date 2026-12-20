'use client'

import { useState, useEffect } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type User = { id: number; username: string; email?: string }
type Note = { id: number; title: string; content: string; topic?: string; created_at: string; owner_id: number }
type Flashcard = { id: number; question: string; answer: string; topic?: string; is_known: boolean; created_at: string; owner_id: number }
type Quiz = { id: number; title: string; topic?: string; question_count: number; created_at: string; owner_id: number }

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'notes' | 'flashcards' | 'quizzes' | 'analytics'>('dashboard')
  const [notes, setNotes] = useState<Note[]>([])
  const [cards, setCards] = useState<Flashcard[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([])
  const [noteTitle, setNoteTitle] = useState('')
  const [noteContent, setNoteContent] = useState('')
  const [noteTopic, setNoteTopic] = useState('')
  const [cardQ, setCardQ] = useState('')
  const [cardA, setCardA] = useState('')
  const [cardTopic, setCardTopic] = useState('')
  const [quizTitle, setQuizTitle] = useState('')
  const [quizTopic, setQuizTopic] = useState('')
  const [quizScore, setQuizScore] = useState('')
  const [quizTotal, setQuizTotal] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/users/`)
      .then((r) => r.json())
      .then((list: any[]) => {
        if (list.length) {
          setUser(list[0])
        } else {
          return fetch(`${API_URL}/users/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'student', email: 'student@vayron.dev' }),
          })
            .then((r) => r.json())
            .then(setUser)
        }
      })
  }, [])

  useEffect(() => {
    if (!user) return
    fetch(`${API_URL}/notes/?owner_id=${user.id}`).then((r) => r.json()).then(setNotes)
    fetch(`${API_URL}/flashcards/?owner_id=${user.id}`).then((r) => r.json()).then(setCards)
    fetch(`${API_URL}/quizzes/?owner_id=${user.id}`).then((r) => r.json()).then(setQuizzes)
  }, [user])

  const avgScore = quizzes.length
    ? (quizzes.reduce((s, q) => s + q.question_count, 0) / quizzes.length).toFixed(1)
    : '0'

  return (
    <div className="min-h-screen">
      <nav className="border-b bg-white px-6 py-3 flex items-center gap-4">
        <span className="font-bold text-teal-700 text-lg">VAYRON</span>
        <div className="ml-4 flex gap-2">
          <button onClick={() => setActiveTab('dashboard')} className="tabbtn">Dashboard</button>
          <button onClick={() => setActiveTab('chat')} className="tabbtn">AI Tutor</button>
          <button onClick={() => setActiveTab('notes')} className="tabbtn">Notes</button>
          <button onClick={() => setActiveTab('flashcards')} className="tabbtn">Flashcards</button>
          <button onClick={() => setActiveTab('quizzes')} className="tabbtn">Quizzes</button>
          <button onClick={() => setActiveTab('analytics')} className="tabbtn">Analytics</button>
        </div>
        <div className="ml-auto text-sm text-gray-600">
          {user ? `Signed in as ${user.username}` : 'No user'}
        </div>
      </nav>

      <main className="max-w-4xl mx-auto p-6 space-y-6">
        {activeTab === 'dashboard' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-xl border shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Total Notes</h3>
              <div className="text-3xl font-bold">{notes.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Flashcards</h3>
              <div className="text-3xl font-bold">{cards.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Quizzes</h3>
              <div className="text-3xl font-bold">{quizzes.length}</div>
            </div>
            <div className="bg-white p-5 rounded-xl border shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">Avg Quiz Questions</h3>
              <div className="text-3xl font-bold">{avgScore}</div>
            </div>
          </section>
        )}

        {activeTab === 'chat' && (
          <section className="bg-white p-5 rounded-xl border shadow-sm">
            <h3 className="font-semibold mb-3">AI Tutor</h3>
            <div className="space-y-2 mb-4 max-h-[300px] overflow-y-auto p-3 bg-gray-50 rounded border">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-2 rounded ${
                    m.role === 'user' ? 'bg-blue-100 text-right' : 'bg-teal-100 text-left'
                  }`}
                >
                  <strong>{m.role === 'user' ? 'You' : 'VAYRON'}:</strong> {m.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 border rounded px-3 py-2"
              />
              <button
                onClick={async () => {
                  if (!chatInput.trim()) return
                  setMessages([...messages, { role: 'user', text: chatInput }])
                  const q = chatInput
                  setChatInput('')
                  const r = await fetch(`${API_URL}/ai/tutor`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question: q }),
                  })
                  const j = await r.json()
                  setMessages([...messages, { role: 'ai', text: j.answer || 'No response' }])
                }}
                className="bg-teal-700 text-white px-4 py-2 rounded"
              >
                Ask
              </button>
            </div>
          </section>
        )}

        {activeTab === 'notes' && (
          <section className="bg-white p-5 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold">Smart Notes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Title"
                className="border rounded p-2"
              />
              <input
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Content"
                className="border rounded p-2"
              />
              <input
                value={noteTopic}
                onChange={(e) => setNoteTopic(e.target.value)}
                placeholder="Topic"
                className="border rounded p-2"
              />
              <button
                onClick={async () => {
                  if (!user) return
                  const r = await fetch(`${API_URL}/notes/?owner_id=${user.id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      title: noteTitle,
                      content: noteContent,
                      topic: noteTopic || undefined,
                    }),
                  })
                  if (r.ok) {
                    setNoteTitle('')
                    setNoteContent('')
                    setNoteTopic('')
                    fetch(`${API_URL}/notes/?owner_id=${user.id}`)
                      .then((r) => r.json())
                      .then(setNotes)
                  }
                }}
                className="bg-teal-700 text-white px-4 py-2 rounded col-span-2"
              >
                Save Note
              </button>
            </div>
            <ul className="divide-y">
              {notes.map((n) => (
                <li key={n.id} className="p-3 border-b">
                  <div className="font-medium">{n.title}</div>
                  <div className="text-sm text-gray-600 truncate">{n.content}</div>
                  <div className="text-xs text-gray-400">
                    {n.topic || 'general'} · {new Date(n.created_at).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {activeTab === 'flashcards' && (
          <section className="bg-white p-5 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold">Flashcards</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                value={cardQ}
                onChange={(e) => setCardQ(e.target.value)}
                placeholder="Question"
                className="border rounded p-2"
              />
              <input
                value={cardA}
                onChange={(e) => setCardA(e.target.value)}
                placeholder="Answer"
                className="border rounded p-2"
              />
              <input
                value={cardTopic}
                onChange={(e) => setCardTopic(e.target.value)}
                placeholder="Topic"
                className="border rounded p-2"
              />
              <button
                onClick={async () => {
                  if (!user) return
                  const r = await fetch(`${API_URL}/flashcards/?owner_id=${user.id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      question: cardQ,
                      answer: cardA,
                      topic: cardTopic || undefined,
                    }),
                  })
                  if (r.ok) {
                    setCardQ('')
                    setCardA('')
                    setCardTopic('')
                    fetch(`${API_URL}/flashcards/?owner_id=${user.id}`)
                      .then((r) => r.json())
                      .then(setCards)
                  }
                }}
                className="bg-teal-700 text-white px-4 py-2 rounded col-span-3"
              >
                Add Card
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cards.map((c) => (
                <div key={c.id} className="border rounded p-3 bg-white">
                  <div className="font-medium">{c.question}</div>
                  <div className="text-sm text-gray-600 mt-1">{c.answer}</div>
                  <div className={`text-xs mt-2 ${c.is_known ? 'text-green-600' : 'text-gray-400'}`}>
                    {c.is_known ? '✓ Known' : 'Review'}
                  </div>
                  <button
                    onClick={() =>
                      fetch(`${API_URL}/flashcards/${c.id}/known?known=${!c.is_known}`, {
                        method: 'PATCH',
                      })
                    }
                    className="text-xs text-blue-600 hover:underline"
                  >
                    {c.is_known ? 'Mark review' : 'Mark known'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'quizzes' && (
          <section className="bg-white p-5 rounded-xl border shadow-sm space-y-4">
            <h3 className="font-semibold">Quizzes</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Title"
                className="border rounded p-2"
              />
              <input
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder="Topic"
                className="border rounded p-2"
              />
              <input
                value={quizScore}
                onChange={(e) => setQuizScore(e.target.value)}
                placeholder="Score"
                className="border rounded p-2"
              />
              <input
                value={quizTotal}
                onChange={(e) => setQuizTotal(e.target.value)}
                placeholder="Total"
                className="border rounded p-2"
              />
              <button
                onClick={async () => {
                  if (!user) return
                  const r = await fetch(`${API_URL}/quizzes/?owner_id=${user.id}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ title: quizTitle, topic: quizTopic || undefined }),
                  })
                  if (r.ok) {
                    setQuizTitle('')
                    setQuizTopic('')
                    fetch(`${API_URL}/quizzes/?owner_id=${user.id}`)
                      .then((r) => r.json())
                      .then(setQuizzes)
                  }
                }}
                className="bg-teal-700 text-white px-4 py-2 rounded col-span-4"
              >
                Create Quiz
              </button>
            </div>
            <div className="space-y-2">
              {quizzes.map((q) => (
                <div key={q.id} className="p-3 border rounded">
                  <div className="font-medium">{q.title}</div>
                  <div className="text-sm text-gray-600">
                    {q.topic || 'general'} · {q.question_count} questions
                  </div>
                  {quizScore && quizTotal && (
                    <button
                      onClick={async () => {
                        await fetch(`${API_URL}/quizzes/${q.id}/attempts`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            quiz_id: q.id,
                            score: Number(quizScore),
                            total: Number(quizTotal),
                          }),
                        })
                        fetch(`${API_URL}/quizzes/?owner_id=${user!.id}`)
                          .then((r) => r.json())
                          .then(setQuizzes)
                      }}
                      className="mt-2 text-xs text-blue-600 hover:underline"
                    >
                      Log attempt
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'analytics' && (
          <section className="bg-white p-5 rounded-xl border shadow-sm">
            <h3 className="font-semibold mb-3">Performance Analytics</h3>
            <p className="text-gray-600">
              Weak-topic detection uses quiz attempt history (score &lt; 70% per topic).
            </p>
            <div className="mt-4 p-4 bg-gray-50 rounded border">
              {quizzes.length === 0 ? (
                <p className="text-sm text-gray-500">No quiz data yet.</p>
              ) : (
                <div className="text-sm">
                  <div className="font-medium mb-1">Total quizzes: {quizzes.length}</div>
                  <div className="font-medium mb-1">Average questions per quiz: {avgScore}</div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
