export type Locale = "en" | "ta";
export type ThemePreference = "light" | "dark" | "system";
export type UserRole = "customer" | "admin";
export type BusStatus = "online" | "offline" | "delayed";

export interface BilingualText {
  en: string;
  ta: string;
}

export interface UserPreferences {
  language: Locale;
  theme: ThemePreference;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: UserRole;
  emailVerified: boolean;
  preferences: UserPreferences;
  createdAt: number;
  lastLoginAt?: number;
}

export interface Stop {
  stopId: string;
  name: BilingualText;
  latitude: number;
  longitude: number;
  address?: BilingualText;
  amenities?: string[];
}

export interface BusRoute {
  routeId: string;
  routeNumber: string;
  name: BilingualText;
  origin: BilingualText;
  destination: BilingualText;
  stopIds: string[];
  polyline: [number, number][];
  distanceKm: number;
  estimatedDurationMin: number;
  color: string;
  active: boolean;
}

export interface Bus {
  busId: string;
  busNumber: string;
  registrationNumber: string;
  routeId: string;
  deviceId: string;
  capacity: number;
  driverName: string;
  active: boolean;
  isDelayed?: boolean;
}

export interface LiveLocation {
  busId: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading?: number;
  routeId: string;
  timestamp: number;
}

export interface LocationHistoryEntry extends LiveLocation {
  historyId: string;
}

export interface GPSDevice {
  deviceId: string;
  serialNumber: string;
  busId: string;
  firmwareVersion: string;
  signalStrength: number; // 0-100
  batteryLevel: number; // 0-100
  lastHeartbeat: number;
  status: "connected" | "disconnected" | "maintenance";
}

export interface ETAPrediction {
  busId: string;
  routeId: string;
  stopId: string;
  etaMinutes: number;
  confidence: number;
  source: "conventional_demo" | "ml_model";
  updatedAt: number;
}

export interface DelayPrediction {
  busId: string;
  routeId: string;
  delayMinutes: number;
  riskLevel: "low" | "medium" | "high";
  reason: BilingualText;
  source: "conventional_demo" | "ml_model";
  updatedAt: number;
}

export interface AppNotification {
  notificationId: string;
  userId?: string;
  type: "arrival" | "delay" | "system" | "alert";
  title: BilingualText;
  message: BilingualText;
  busId?: string;
  routeId?: string;
  read: boolean;
  createdAt: number;
}

export interface SystemAlert {
  alertId: string;
  severity: "info" | "warning" | "critical";
  busId?: string;
  deviceId?: string;
  title: BilingualText;
  description: BilingualText;
  resolved: boolean;
  createdAt: number;
}

export interface SystemSettings {
  appName: string;
  gpsIntervalSeconds: number;
  offlineThresholdSeconds: number;
  demoModeEnabled: boolean;
  maintenanceMode: boolean;
}

export interface EnrichedBus extends Bus {
  location: LiveLocation;
  status: BusStatus;
  route?: BusRoute;
  nextStop?: Stop;
  etaMinutes?: number;
}
