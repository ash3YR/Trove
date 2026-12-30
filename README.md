# Trove

Trove is a local-first study workspace: upload PDFs, slides, and notes, then
search them, ask questions with page-level citations, and organize everything
into topics.

TLDR: idea is making it like Zettlekasten on steroids

## Project structure

```
Trove/
├── backend/                     # FastAPI backend
│   ├── src/
│   │   ├── documents/           # Upload, library, reader content
│   │   │   ├── controller.py    # Business logic
│   │   │   ├── dtos.py          # Request / response schemas
│   │   │   ├── models.py        # Database models
│   │   │   └── router.py        # API routes
│   │   ├── search/              # Hybrid search
│   │   ├── chat/                # Ask (RAG) and chat history
│   │   ├── topics/              # Topic grouping and summaries
│   │   ├── notes/               # Highlights and notes
│   │   └── utils/               # Shared config, db, helpers, constants
│   │       ├── constant.py
│   │       ├── db.py
│   │       ├── helpers.py
│   │       └── settings.py
│   ├── .env                     # Local environment variables (gitignored)
│   ├── .env.example             # Template for environment variables
│   ├── main.py                  # FastAPI app entry point
│   └── requirements.txt         # Python dependencies
└── frontend/                    # Next.js + React + TypeScript + Tailwind
    ├── public/                  # Static assets
    └── src/
        ├── app/                 # Next.js App Router pages and layouts
        ├── components/          # Reusable UI components
        ├── lib/                 # API client and utilities
        └── types/               # Shared TypeScript types
```

Every backend feature lives in its own module under `backend/src/` and follows
the same pattern: `router.py` (HTTP layer) -> `controller.py` (logic) ->
`models.py` / `dtos.py` (data). Shared code lives in `backend/src/utils/`.

## Running (once features are implemented)

**Backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Backend: http://localhost:8000 (docs at `/docs`) - Frontend: http://localhost:3000
