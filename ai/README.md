# AI Module (`ai/`)

This module houses the future Python FastAPI microservice and Scikit-learn machine learning models for SmartBus.

> **Current Phase Status:** Architecture and API contracts are prepared. Model training and FastAPI deployment are scheduled for a later phase. During the initial phase, `web/` uses conventional ETA calculations and clearly labeled demonstration responses.

## Folder Structure

```text
ai/
├── app/
│   ├── api/        # FastAPI route handlers
│   ├── services/   # Inference & NLP services
│   └── utils/      # Feature engineering & preprocessing
├── models/         # Serialized Scikit-learn models (.joblib / .pkl)
├── datasets/
│   ├── raw/        # Historical GPS & schedule logs
│   └── processed/  # Cleaned feature datasets
├── training/       # Model training & evaluation scripts
├── tests/          # Pytest unit and contract tests
├── docs/           # API contracts and model architecture docs
└── README.md
```

## Planned Capabilities

1. **ETA Prediction** (`/predict/eta`): Traffic- and time-of-day-aware arrival estimation.
2. **Delay Prediction** (`/predict/delay`): Classification/regression for route delay risk.
3. **Bilingual Chatbot** (`/chatbot`): English and Tamil transit assistant.
4. **Fleet Analytics & Anomaly Detection** (`/analytics/fleet`): GPS drift, speeding, and route deviation alerts.

See [AI Integration Contract](./docs/ai-integration-contract.md) for request/response schemas.
