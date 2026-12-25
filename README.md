# Book Buy & Sell

Full-stack starter repository with a **FastAPI** (Python) backend and a **React + Vite + TypeScript** frontend.

## Structure

```text
.
├── .agents/environment.json   # Automated environment setup and dev terminals
├── backend/
│   ├── app/main.py            # FastAPI application with GET /api/health
│   ├── tests/test_health.py   # Pytest smoke test
│   ├── pyproject.toml         # Pytest & Ruff configuration
│   ├── requirements.txt       # Runtime dependencies
│   └── requirements-dev.txt   # Dev/test/lint dependencies
└── frontend/
    ├── src/App.tsx            # Starter React component
    ├── package.json           # Node/Vite dependencies and scripts
    ├── tsconfig.json          # TypeScript config
    └── vite.config.ts         # Vite config with /api proxy to port 8000
```

## Setup

Create the backend virtual environment and install dependencies for both backend and frontend:

```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install --upgrade pip
backend/.venv/bin/pip install -r backend/requirements-dev.txt
npm --prefix frontend ci
```

## Development

Run the backend API (http://localhost:8000):

```bash
backend/.venv/bin/uvicorn app.main:app --app-dir backend --reload --host 0.0.0.0 --port 8000
```

Run the frontend dev server (http://localhost:5173, proxies `/api` to port 8000):

```bash
npm --prefix frontend run dev -- --host 0.0.0.0 --port 5173
```

## Verification

Backend tests and linting:

```bash
backend/.venv/bin/pytest -q backend/tests
backend/.venv/bin/ruff check backend
```

Frontend typecheck and production build:

```bash
npm --prefix frontend run build
```
