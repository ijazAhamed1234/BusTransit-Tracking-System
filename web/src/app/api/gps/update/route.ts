import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/constants";
import { gpsUpdateSchema } from "@/lib/validation/schemas";
import { getFirebaseAdminDatabase } from "@/lib/firebase/admin";

export async function POST(request: Request) {
  try {
    // Reject unauthenticated GPS updates in production
    if (!APP_CONFIG.isDemoMode) {
      const authHeader = request.headers.get("authorization");
      const deviceToken = process.env.GPS_DEVICE_INGEST_TOKEN;
      if (
        !authHeader ||
        !deviceToken ||
        authHeader !== `Bearer ${deviceToken}`
      ) {
        return NextResponse.json(
          { error: "Unauthorized device telemetry request" },
          { status: 401 }
        );
      }
    }

    const body = await request.json();
    const parsed = gpsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid GPS telemetry payload",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { deviceId, busId, latitude, longitude, speed, timestamp } =
      parsed.data;

    const db = getFirebaseAdminDatabase();
    if (db && !APP_CONFIG.isDemoMode) {
      const deviceSnap = await db.ref(`devices/${deviceId}`).get();
      if (!deviceSnap.exists() || deviceSnap.val()?.busId !== busId) {
        return NextResponse.json(
          { error: "Device is not assigned to the specified bus" },
          { status: 403 }
        );
      }

      await db.ref(`live_locations/${busId}`).set({
        busId,
        latitude,
        longitude,
        speed,
        timestamp,
      });

      await db.ref(`location_history/${busId}`).push({
        busId,
        latitude,
        longitude,
        speed,
        timestamp,
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        busId,
        deviceId,
        recordedAt: timestamp,
        status: speed < APP_CONFIG.delayedSpeedThresholdKmh ? "delayed" : "online",
        mode: APP_CONFIG.isDemoMode ? "demo" : "firebase",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process GPS update" },
      { status: 500 }
    );
  }
}
