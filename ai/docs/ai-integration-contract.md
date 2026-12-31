# AI Service Integration Contract

The Next.js backend (`web/src/app/api/ai/*`) communicates with the Python FastAPI service configured via `AI_SERVICE_URL` (default `http://localhost:8000`).

## 1. ETA Prediction

- **Web Route:** `POST /api/ai/eta`
- **FastAPI Target:** `POST {AI_SERVICE_URL}/predict/eta`

### Request
```json
{
  "busId": "BUS001",
  "routeId": "R001",
  "stopId": "STOP004",
  "currentLat": 11.0168,
  "currentLng": 76.9558,
  "currentSpeed": 32,
  "timestamp": 1798696980000
}
```

### Response
```json
{
  "busId": "BUS001",
  "stopId": "STOP004",
  "etaMinutes": 8,
  "confidence": 0.85,
  "delayMinutes": 2,
  "source": "conventional_demo"
}
```
> Note: `source` is `"conventional_demo"` until the trained ML model (`"ml_model"`) is connected.

## 2. Bilingual Chatbot

- **Web Route:** `POST /api/ai/chatbot`
- **FastAPI Target:** `POST {AI_SERVICE_URL}/chatbot`

### Request
```json
{
  "message": "When will the next bus to Ukkadam arrive?",
  "locale": "en",
  "context": {
    "favoriteBusIds": ["BUS001"]
  }
}
```

### Response
```json
{
  "reply": "Bus 101 (Gandhipuram - Ukkadam) is currently moving at 34 km/h and is estimated to arrive in 6 minutes.",
  "locale": "en",
  "source": "demo_assistant",
  "suggestedRoutes": ["R001"]
}
```

## 3. Fleet Analytics

- **Web Route:** `GET /api/ai/analytics`
- **FastAPI Target:** `GET {AI_SERVICE_URL}/analytics/fleet`
