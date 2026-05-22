# ChatPDF (Beginner-Friendly)

This project lets you upload a **text-based PDF** and ask questions about it.

- Frontend: React (Vite)
- Backend: Node.js + Express
- AI: Gemini API (embeddings + answers)
- Storage: session-only (in memory). If you restart the backend, uploads are gone.

## 1) Setup

### A) Create `backend/.env`
You already did this. Make sure it has at least:

- `GEMINI_API_KEY=...`

You can check [backend/.env.example](backend/.env.example) for the full list.

### B) (Optional) Create `frontend/.env`
Only needed if you want to change the backend URL (useful for deployment). You can copy:

- [frontend/.env.example](frontend/.env.example)

Main variable:

- `VITE_API_BASE=http://localhost:5000`

### B) Install dependencies

Open **two terminals**.

Terminal 1 (backend):

```bash
cd backend
npm install
npm run dev
```

Terminal 2 (frontend):

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`
Backend runs on `http://localhost:5000`

## 2) How it works (simple RAG)

1. Upload PDF → backend extracts text
2. Text is split into small chunks
3. Each chunk is embedded using Gemini embeddings
4. When you ask a question, we embed the question, find the most similar chunks, and send those chunks to Gemini to answer

## Notes

- Only **text PDFs** work in this version. Scanned PDFs need OCR (we will add later).
- Keep your Gemini key in the backend only. Do not put it in the frontend.

## Deployment notes (quick)

- Backend env vars: `GEMINI_API_KEY`, optional `FRONTEND_ORIGIN` (comma-separated if multiple)
- Frontend env vars: `VITE_API_BASE` (your backend URL)
