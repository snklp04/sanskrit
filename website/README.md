# Sanskrit NMT — Website

A modern, responsive website showcasing the Sanskrit-to-English Neural Machine Translation project. Built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- **Landing Page** — Hero section with animated typewriter translation, stats, and quick links
- **Interactive Demo** — Translate Sanskrit shlokas in real-time using the trained model
- **Model Architecture** — Visual Transformer diagram with hyperparameter tables
- **Dataset & EDA** — Interactive charts (Recharts) showing corpus statistics
- **Training Results** — Loss curves, perplexity, learning rate schedule, epoch table
- **Evaluation Metrics** — BLEU, chrF, METEOR dashboards with quality distributions
- **About / Research** — Citations, methodology, future work, acknowledgments
- **Dark/Light Mode** — Saffron/gold themed with proper Devanagari font support

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend API | FastAPI (Python) |
| ML Model | PyTorch Transformer |

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+ (for the translation API)

### Frontend (Next.js)

```bash
# From the website/ directory
npm install
npm run dev
```

The website will be available at [http://localhost:3000](http://localhost:3000).

### Backend API (FastAPI)

The translation demo requires the FastAPI backend to be running:

```bash
# From the website/api/ directory
pip install -r requirements.txt

# Start the API server
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Prerequisites for the API:**
- The trained model checkpoint must exist at `outputs/checkpoints/best_model.pt`
- SentencePiece tokenizer models must exist at `outputs/sp_models/src_sn.model` and `tgt_en.model`
- Run `python run_pipeline.py` from the project root to train the model first

The API exposes:
- `POST /translate` — Translate Sanskrit text to English
- `GET /health` — Check API and model status

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `FASTAPI_URL` | `http://127.0.0.1:8000` | FastAPI backend URL for the Next.js proxy |

## Project Structure

```
website/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with nav, footer, theme
│   │   ├── page.tsx            # Landing / hero page
│   │   ├── globals.css         # Tailwind + saffron theme
│   │   ├── demo/page.tsx       # Interactive translation
│   │   ├── architecture/page.tsx
│   │   ├── dataset/page.tsx    # EDA with interactive charts
│   │   ├── training/page.tsx   # Training curves
│   │   ├── evaluation/page.tsx # Metrics dashboard
│   │   ├── about/page.tsx      # Research & citations
│   │   └── api/translate/route.ts  # Next.js API proxy
│   ├── components/
│   │   ├── navigation.tsx
│   │   ├── footer.tsx
│   │   ├── theme-provider.tsx
│   │   ├── theme-toggle.tsx
│   │   ├── section-header.tsx
│   │   └── ui/                 # shadcn/ui components
│   └── lib/
│       ├── utils.ts
│       └── data.ts             # All project data constants
├── api/
│   ├── main.py                 # FastAPI translation server
│   └── requirements.txt
├── package.json
└── README.md
```

## Deployment

### Frontend

The Next.js app can be deployed to Vercel, Netlify, or any Node.js hosting:

```bash
npm run build
npm run start
```

### Backend

The FastAPI backend should be deployed separately (e.g., on a GPU-enabled server):

```bash
uvicorn api.main:app --host 0.0.0.0 --port 8000
```

Set the `FASTAPI_URL` environment variable in the frontend deployment to point to the backend URL.

## Notes

- The website works fully without the backend (all pages except the translation demo)
- If the model checkpoint is not present, the demo page shows a helpful error message
- All data displayed on the website is sourced from the actual training outputs (not hardcoded approximations)
