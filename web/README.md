# SmartBus Web Application (`web/`)

Full-stack Next.js App Router application featuring separate Customer and Admin portals, bilingual English & Tamil support (`next-intl`), Light/Dark/System theming (`next-themes`), live OpenStreetMap tracking (`react-leaflet`), and Firebase Realtime Database + Authentication integration.

## Running in Demo Mode (Default)

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo Credentials
- **Customer Portal** (`/customer/login`): `customer@smartbus.demo` / `DemoCustomer@123` (or click **Sign In with Demo Customer**)
- **Admin Portal** (`/admin/login`): `admin@smartbus.demo` / `DemoAdmin@123` (or click **Sign In with Demo Admin**)

## Switching to Firebase Mode

1. Create a Firebase project with **Authentication** (Email/Password) and **Realtime Database**.
2. Copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_DEMO_MODE=false`, and fill in all `NEXT_PUBLIC_FIREBASE_*`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` values.
3. Deploy `firebase/database.rules.json` to Firebase Realtime Database.
4. Import `firebase/seed/sample-data.json` into your Realtime Database if desired.
5. Provision an administrator using `node firebase/scripts/provision-admin.mjs <admin-email>`.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Run production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type check
