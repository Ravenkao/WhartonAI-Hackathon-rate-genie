# RateGenie Backend MVP

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Run API

```bash
uvicorn backend.main:app --reload
```

## Run gap analysis directly

```bash
python -m backend.run_gap_analysis <property_id>
python -m backend.run_gap_analysis <property_id> 2025-01-01
```

## Environment

- `OPENAI_API_KEY`: required for live question generation
- `OPENAI_MODEL`: optional, defaults to `gpt-5-mini`

If `OPENAI_API_KEY` is missing, the API falls back to heuristic question templates from the top-ranked gaps.
