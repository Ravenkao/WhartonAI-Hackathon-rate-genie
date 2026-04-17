# RateGenie — Frontend

Built with React + TypeScript (TSX), deployed on Lovable.

## Live Demo

[https://rate-genie-v1.lovable.app]

## Tech Stack

- React + TypeScript
- React Router (4-screen navigation)
- Tailwind CSS
- Web Speech API (voice input)
- Deployed on Lovable

## Screens

| Screen | Route | Description |
|---|---|---|
| Screen 1 | `/` | Completed trip view — click "Leave a Review" |
| Screen 2 | `/review` | Star rating + 2 AI-generated questions from backend |
| Screen 3 | `/recording` | Voice or text answer input |
| Screen 4 | `/submitted` | Thank you page + points earned |

## Backend Integration

Frontend calls two endpoints on the FastAPI backend hosted on Render:

**Generate questions**
```
POST https://rategenie-backend.onrender.com/generate-questions
Body: { "property_id": "..." }
Returns: { "questions": [{ "id", "type", "question" }] }
```

**Submit responses**
```
POST https://rategenie-backend.onrender.com/submit-responses
Body: { "property_id": "...", "responses": [{ "question_id", "type", "answer", "raw_text" }] }
Returns: { "status", "points" }
```

Question types:
- `yes_no` → renders Yes / No buttons
- `scale` → renders 1–5 star rating

## Voice Input

Voice recording uses the browser's built-in Web Speech API. Speech is converted to text on the frontend and sent as `raw_text` to the backend. No audio files are transmitted.

## Running Locally

```bash
npm install
npm run dev
```

## Notes

- No API keys are stored in the frontend
- Backend URL is configured in `src/lib/api.ts`
- State is passed between screens via React Router `location.state`
