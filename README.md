# Fully Automatic Online DJ Website

This repository contains a full-stack implementation of an AI-assisted automatic DJ web app:

- **Frontend**: Next.js 14 + Tailwind CSS polished upload and mix workflow.
- **Backend**: FastAPI + Pydub/Librosa mixing engine with automatic transitions and downloadable outputs.

## Project structure

- `frontend/` – user-facing web app
- `backend/` – API and audio-processing engine
- `scripts/start-dev.sh` – one-command local startup for backend + frontend

## Fastest way to start (one command)

```bash
cd /workspace/project-1-
make start
```

This script will:
1. Create `backend/.venv` if missing.
2. Install backend requirements.
3. Start FastAPI on `http://localhost:8000`.
4. Install frontend dependencies and run Next.js on `http://localhost:3000`.

To stop both servers, press `Ctrl+C` in the terminal running `make start`.

## Manual start

### 1) Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2) Frontend

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```

Open `http://localhost:3000`.

## Health checks

Once backend is running:

```bash
curl http://localhost:8000/health
```

Expected response:

```json
{"status":"ok"}
```

## Troubleshooting

- If `npm install` fails with `403 Forbidden`, reset registry and retry:

```bash
npm config set registry https://registry.npmjs.org/
cd frontend && npm install
```

- If audio export fails, install FFmpeg (required by `pydub`) and restart backend.

## Notes

- Upload MP3/WAV/FLAC files, then click **Mix Tracks**.
- Backend returns a generated mix with metadata and a shareable endpoint.
- Generated mixes are stored in `backend/storage/mixes` by default.
