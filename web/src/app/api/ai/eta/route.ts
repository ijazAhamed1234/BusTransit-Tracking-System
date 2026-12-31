import { NextResponse } from "next/server";
import { MOCK_STOPS } from "@/lib/mock/coimbatore-data";
import {
  calculateDistanceKm,
  estimateConventionalEtaMinutes,
} from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      busId = "BUS001",
      stopId = "STOP004",
      currentLat = 11.0135,
      currentLng = 76.9612,
      currentSpeed = 30,
    } = body as {
      busId?: string;
      stopId?: string;
      currentLat?: number;
      currentLng?: number;
      currentSpeed?: number;
    };

    const stop =
      MOCK_STOPS.find((s) => s.stopId === stopId) || MOCK_STOPS[0];
    const distKm = calculateDistanceKm(
      currentLat,
      currentLng,
      stop.latitude,
      stop.longitude
    );
    const etaMinutes = estimateConventionalEtaMinutes(distKm, currentSpeed);

    return NextResponse.json({
      busId,
      stopId: stop.stopId,
      etaMinutes,
      confidence: 0.78,
      delayMinutes: currentSpeed < 10 ? 6 : 0,
      source: "conventional_demo",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to calculate ETA" },
      { status: 500 }
    );
  }
}
