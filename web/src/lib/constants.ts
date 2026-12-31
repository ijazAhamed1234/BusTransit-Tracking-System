export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "SmartBus",
  isDemoMode:
    process.env.NODE_ENV !== "production"
      ? process.env.NEXT_PUBLIC_DEMO_MODE !== "false"
      : process.env.NEXT_PUBLIC_DEMO_MODE === "true" &&
        !process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:8000",
  defaultLocale: "en" as const,
  supportedLocales: ["en", "ta"] as const,
  gpsUpdateIntervalMs: 5000,
  offlineThresholdMs: 30000, // 30s without telemetry => offline
  delayedSpeedThresholdKmh: 10,
  mapDefaultCenter: [11.0168, 76.9558] as [number, number], // Gandhipuram, Coimbatore
  mapDefaultZoom: 13,
} as const;

export const DEMO_ACCOUNTS = {
  customer: {
    uid: "demo-customer-001",
    email: "customer@smartbus.demo",
    password: "DemoCustomer@123",
    displayName: "Arun Kumar",
    role: "customer" as const,
  },
  admin: {
    uid: "demo-admin-001",
    email: "admin@smartbus.demo",
    password: "DemoAdmin@123",
    displayName: "Priya Dharshini",
    role: "admin" as const,
  },
} as const;

export const COOKIE_KEYS = {
  locale: "SMARTBUS_LOCALE",
  demoSession: "SMARTBUS_DEMO_SESSION",
  firebaseSession: "SMARTBUS_SESSION",
} as const;
