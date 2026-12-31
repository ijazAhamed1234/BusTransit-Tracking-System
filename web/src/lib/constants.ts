export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "BusTransit",
  isDemoMode:
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_DEMO_MODE === "true",
  enableSimulatedTracking:
    process.env.NEXT_PUBLIC_SIMULATED_TRACKING !== "false",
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
    email: "customer@bustransit.demo",
    password: "DemoCustomer@123",
    displayName: "Demo Customer",
    role: "customer" as const,
  },
  admin: {
    uid: "demo-admin-001",
    email: "admin@bustransit.demo",
    password: "DemoAdmin@123",
    displayName: "Demo Admin",
    role: "admin" as const,
  },
} as const;

export const COOKIE_KEYS = {
  locale: "BUSTRANSIT_LOCALE",
  demoSession: "BUSTRANSIT_DEMO_SESSION",
  firebaseSession: "BUSTRANSIT_SESSION",
} as const;
