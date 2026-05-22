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

## Deploy (Vercel frontend + Render backend)

### Step 0: Push to GitHub

This folder is a monorepo (one repo with `frontend/` and `backend/`).

Important:

- Do NOT commit `backend/.env` (it contains your API key). It is ignored by `.gitignore`.

### Step 1: Deploy backend to Render

1. Go to Render → **New** → **Web Service**
2. Connect your GitHub repo
3. Settings:
	- **Root Directory**: `backend`
	- **Runtime**: Node
	- **Build Command**: `npm install`
	- **Start Command**: `npm start`
4. Add **Environment Variables**:
	- `GEMINI_API_KEY` = your key
	- (optional but recommended) `GEMINI_MAX_OUTPUT_TOKENS` = `1024` or `2048`
	- Leave `PORT` alone (Render sets it automatically)
5. Click **Create Web Service**

After deploy, copy the backend URL. It will look like:

- `https://your-service.onrender.com`

Test it:

- Open `https://your-service.onrender.com/api/health` → should return `{ ok: true }`

### Step 2: Deploy frontend to Vercel

1. Go to Vercel → **Add New...** → **Project**
2. Import the same GitHub repo
3. Settings:
	- **Root Directory**: `frontend`
	- Framework: Vite (auto-detected)
4. Add **Environment Variables**:
	- `VITE_API_BASE` = your Render backend URL (example: `https://your-service.onrender.com`)
5. Click **Deploy**

### Step 3: Fix CORS (important)

Now you know your Vercel URL (example: `https://your-app.vercel.app`).

1. Go back to Render → your backend service → **Environment**
2. Add / set:
	- `FRONTEND_ORIGIN` = `https://your-app.vercel.app`
	- If you also use preview deployments, you can add more origins separated by commas.
3. Trigger a new deploy (or restart service)

### Common problems (fast fixes)

- Frontend shows network/CORS error:
  - `FRONTEND_ORIGIN` on Render must match your Vercel URL exactly (include `https://`)
- Frontend calls `localhost:5000` in production:
  - You forgot `VITE_API_BASE` on Vercel, or you set it after deploy (redeploy needed)
- Backend says `GEMINI_API_KEY is missing`:
  - Add `GEMINI_API_KEY` in Render environment variables
