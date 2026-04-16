# RateGenie Backend MVP

This branch is meant to be deployed as a separate backend service and called by the Lovable frontend over HTTPS.

## Setup

```bash
python3.13 -m venv .venv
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

## FE contract

Request:

```json
{
  "property_id": "db38b19b897dbece3e34919c662b3fd66d23b615395d11fb69264dd3a9b17723"
}
```

Response:

```json
{
  "questions": [
    { "id": "q1", "question": "How was the wifi speed?" },
    { "id": "q2", "question": "How smooth was check-in?" }
  ]
}
```

## Deploy To Render

This repo includes:
- `runtime.txt` to pin Python `3.13.7`
- `render.yaml` to define the backend web service

Render setup:
1. Push the `hasan-backend` branch to GitHub.
2. In Render, create a new `Blueprint` or `Web Service` from this repo.
3. Select branch `hasan-backend`.
4. Confirm the build command:

```bash
pip install -r requirements.txt
```

5. Confirm the start command:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```

6. Add the secret env var `OPENAI_API_KEY`.
7. Deploy.

After deploy, test:

```bash
curl https://YOUR-RENDER-URL.onrender.com/health
curl -X POST https://YOUR-RENDER-URL.onrender.com/generate-questions \
  -H "Content-Type: application/json" \
  -d '{"property_id":"db38b19b897dbece3e34919c662b3fd66d23b615395d11fb69264dd3a9b17723"}'
```

Expected response shape:

```json
{
  "questions": [
    { "id": "q1", "question": "..." },
    { "id": "q2", "question": "..." }
  ]
}
```

## Lovable Integration

Lovable should not call OpenAI directly. Lovable should call this backend.

Frontend request:

```ts
const response = await fetch(`${BACKEND_URL}/generate-questions`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ property_id }),
});

const data = await response.json();
```

Where `BACKEND_URL` is your deployed Render URL, for example:

```ts
const BACKEND_URL = "https://rategenie-backend.onrender.com";
```

## What Happens After You Push

1. You push `hasan-backend` to GitHub.
2. Render watches that branch and starts a new deploy.
3. Render installs Python `3.13.7` and the packages from `requirements.txt`.
4. Render launches `uvicorn backend.main:app`.
5. Your CSV files ship with the repo, so the backend can read them directly.
6. Lovable calls the deployed backend URL.
7. The backend reads property data, scores the top gaps, calls OpenAI on the server, and returns 2 questions.

## What To Verify In GitHub

Before deploying, make sure `hasan-backend` contains:
- `backend/`
- `Description_PROC.csv`
- `Reviews_PROC.csv`
- `requirements.txt`
- `runtime.txt`
- `render.yaml`

## Local Smoke Test

This passed locally in an in-process test using Python `3.13`:
- `GET /health` returned `200` with `{"status":"ok"}`
- `POST /generate-questions` returned `200` with a `questions` array
