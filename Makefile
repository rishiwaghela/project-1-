.PHONY: start backend frontend

start:
	./scripts/start-dev.sh

backend:
	cd backend && \
	python3 -m venv .venv && \
	. .venv/bin/activate && \
	pip install -r requirements.txt && \
	uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm install && NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
