# RateGenie Backend Deployment

This branch deploys the FastAPI backend separately from the Lovable frontend.

- Lovable hosts the frontend prototype.
- Render hosts the Python/FastAPI backend.
- The OpenAI API key stays on Render as a secret environment variable.
- Lovable calls Render over HTTPS.

## Current Branch

Deploy from:

```text
hasan-backend
```

## Backend API Contract

Frontend sends:

```json
{
  "property_id": "db38b19b897dbece3e34919c662b3fd66d23b615395d11fb69264dd3a9b17723"
}
```

Backend returns:

```json
{
  "questions": [
    {
      "id": "q1",
      "type": "yes_no",
      "question": "Was on-site parking available during your stay?"
    },
    {
      "id": "q2",
      "type": "scale",
      "question": "How helpful was the front desk?"
    }
  ]
}
```

Frontend rendering rules:

```text
type: "yes_no" -> render yes/no buttons
type: "scale"  -> render 1-5 stars
```

## Deploy Backend To Render

1. Open Render:

```text
https://render.com
```

2. Sign in with GitHub.

3. Click:

```text
New +
```

4. Choose:

```text
Blueprint
```

If Blueprint does not work, choose:

```text
Web Service
```

5. Connect the GitHub repository:

```text
WAIAI-Hack-AI-thon-2026/hack-ai-thon-submission-hack-ai-thon-rategenie-team
```

6. Select branch:

```text
hasan-backend
```

7. Render should detect `render.yaml`.

Expected build command:

```bash
pip install -r requirements.txt
```

Expected start command:

```bash
uvicorn backend.main:app --host 0.0.0.0 --port $PORT
```

Expected Python version:

```text
3.13.7
```

8. Add environment variables in Render.

Required:

```text
OPENAI_API_KEY = your OpenAI key
```

Optional:

```text
OPENAI_MODEL = gpt-5-mini
```

Do not put the OpenAI API key in GitHub.

9. Click:

```text
Deploy Web Service
```

Render will install dependencies, start FastAPI, and give a public backend URL like:

```text
https://rategenie-backend.onrender.com
```

## Test Render Backend

Replace `YOUR-RENDER-URL` with the actual Render URL.

Health check:

```bash
curl https://YOUR-RENDER-URL.onrender.com/health
```

Expected response:

```json
{"status":"ok"}
```

Generate questions:

```bash
curl -X POST https://YOUR-RENDER-URL.onrender.com/generate-questions \
  -H "Content-Type: application/json" \
  -d '{"property_id":"db38b19b897dbece3e34919c662b3fd66d23b615395d11fb69264dd3a9b17723"}'
```

Expected response shape:

```json
{
  "questions": [
    {
      "id": "q1",
      "type": "yes_no",
      "question": "..."
    },
    {
      "id": "q2",
      "type": "scale",
      "question": "..."
    }
  ]
}
```

## Connect Lovable Frontend

In Lovable, set the backend base URL to the Render URL:

```ts
const BACKEND_URL = "https://YOUR-RENDER-URL.onrender.com";
```

Call question generation:

```ts
const response = await fetch(`${BACKEND_URL}/generate-questions`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ property_id }),
});

const data = await response.json();
```

Render questions:

```ts
if (question.type === "yes_no") {
  // render yes/no buttons
}

if (question.type === "scale") {
  // render 1-5 stars
}
```

Submit responses:

```ts
await fetch(`${BACKEND_URL}/submit-responses`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    property_id,
    responses: [
      {
        question_id: "q1",
        type: "yes_no",
        answer: "yes",
        raw_text: "yes, parking was available"
      },
      {
        question_id: "q2",
        type: "scale",
        answer: 4,
        raw_text: "front desk was helpful"
      }
    ]
  }),
});
```

## Submission Link

Submit the Lovable published app URL as the live prototype link.

The Render URL is the backend API URL. Judges should interact with the Lovable frontend, which calls Render behind the scenes.

## Notes

- Render free tier can sleep after inactivity, so the first request may be slow.
- The backend has CORS enabled for cross-origin frontend calls.
- The CSV files are included in this branch and loaded by the backend at runtime.
- Keep all API keys out of GitHub.
