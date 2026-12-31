# BusTransit Development Progress

This document tracks the seven mandatory development phases for **BusTransit-Tracking-System**.

| Phase | Name | Status | Notes |
|---|---|---|---|
| 1 | **Web Creation** | Completed | Next.js App Router, Customer & Admin portals, bilingual EN/TA, Light/Dark/System themes, Leaflet maps, Recharts, Demo Mode |
| 2 | **Firebase Creation** | Completed (Manual) | Firebase project `bustransit-tracking-system` created in Singapore (`asia-southeast1`), Email/Password Auth & RTDB enabled |
| 3 | **Firebase-Web Connection** | In Progress (Code Ready) | Client/Admin SDKs, RTDB listeners, Auth flows, API routes, and security rules wired; awaiting local Admin SDK credentials & rule deployment |
| 4 | **AI Creation** | Not Started | Pending completion & verification of Phase 3 |
| 5 | **AI-Web Connection** | Not Started | API contracts prepared in `ai/docs/ai-integration-contract.md` |
| 6 | **Hardware Creation** | Not Started | Pending AI phases |
| 7 | **Hardware-Web Connection** | Not Started | GPS ingestion contract prepared in `hardware/docs/gps-integration-contract.md` |

## Pending Manual Firebase Configuration Steps

1. **Add Firebase Admin SDK Service Account Credentials (Local Only):**
   - In Firebase Console → **Project Settings** → **Service accounts**, generate a private key JSON.
   - Populate `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` in `web/.env.local` (never commit this file).
2. **Deploy Database Security Rules:**
   ```bash
   cd web/firebase
   firebase deploy --only database
   ```
3. **Import Initial Seed Data (Safe, Non-Destructive):**
   - Import `web/firebase/seed/sample-data.json` into the Realtime Database root (or specific empty nodes) via Firebase Console or CLI.
4. **Provision an Administrator Account:**
   - Create the admin user in Firebase Authentication (Email/Password), then run:
     ```bash
     cd web
     node firebase/scripts/provision-admin.mjs <admin-email>
     ```
5. **Switch from Demo Mode to Live Firebase Mode:**
   - In `web/.env.local`, set `NEXT_PUBLIC_DEMO_MODE=false` and restart `npm run dev`.
