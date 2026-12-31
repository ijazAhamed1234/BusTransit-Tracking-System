# SmartBus — AI-Powered IoT Bus Tracking & Management System

A modern, scalable, responsive, and secure AI-powered IoT Bus Tracking and Management System built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, React Leaflet, Firebase Realtime Database, and a modular Python/FastAPI AI service architecture.

## Project Architecture

The repository is organized into exactly three core modules:

```text
bus-tracking-system/
├── hardware/   # ESP32/GPS firmware, circuit diagrams, GPS simulator & hardware docs
├── web/        # Next.js full-stack application (Customer & Admin portals + APIs)
├── ai/         # Python FastAPI & Scikit-learn service (ETA, delay prediction, chatbot)
├── .gitignore
└── README.md
```

## Quick Start (Web Application in Demo Mode)

1. Navigate to the web module:
   ```bash
   cd web
   npm install
   ```
2. Copy `.env.example` to `.env.local` (Demo Mode is enabled by default):
   ```bash
   cp .env.example .env.local
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

### Access URLs
- **Landing Page:** `http://localhost:3000`
- **Customer Login:** `http://localhost:3000/customer/login`
- **Customer Dashboard:** `http://localhost:3000/customer/dashboard`
- **Admin Login:** `http://localhost:3000/admin/login`
- **Admin Dashboard:** `http://localhost:3000/admin/dashboard`

## Module Documentation
- [Web Application README](./web/README.md)
- [Hardware Integration README](./hardware/README.md)
- [AI Service README](./ai/README.md)
