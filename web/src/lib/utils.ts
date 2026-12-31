import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { APP_CONFIG } from "./constants";
import type { BusStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Derive bus connectivity status from the latest telemetry timestamp
 * rather than relying solely on a stored static status.
 */
export function deriveBusStatus(
  timestamp: number,
  speed: number,
  isDelayedFlag?: boolean,
  now: number = Date.now()
): BusStatus {
  if (now - timestamp > APP_CONFIG.offlineThresholdMs) {
    return "offline";
  }
  if (isDelayedFlag || speed < APP_CONFIG.delayedSpeedThresholdKmh) {
    return "delayed";
  }
  return "online";
}

/**
 * Haversine distance in kilometers between two lat/lng coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Conventional ETA calculation (minutes) based on distance and current speed.
 * Clearly distinct from future ML-based ETA predictions.
 */
export function estimateConventionalEtaMinutes(
  distanceKm: number,
  speedKmh: number
): number {
  const effectiveSpeed = Math.max(speedKmh, 15); // fallback urban average 15 km/h
  return Math.max(1, Math.round((distanceKm / effectiveSpeed) * 60));
}

export function formatRelativeTime(
  timestamp: number,
  locale: string = "en"
): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (locale === "ta") {
    if (diffSec < 10) return "இப்போது";
    if (diffSec < 60) return `${diffSec} வினாடிகளுக்கு முன்`;
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins} நிமிடங்களுக்கு முன்`;
    return `${Math.floor(mins / 60)} மணி நேரத்திற்கு முன்`;
  }
  if (diffSec < 10) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function formatTime(timestamp: number, locale: string = "en"): string {
  return new Intl.DateTimeFormat(locale === "ta" ? "ta-IN" : "en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(timestamp));
}
