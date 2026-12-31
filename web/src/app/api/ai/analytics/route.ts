import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { HOURLY_FLEET_ACTIVITY, MOCK_BUSES } from "@/lib/mock/coimbatore-data";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    source: "conventional_demo",
    totalBuses: MOCK_BUSES.length,
    hourlyActivity: HOURLY_FLEET_ACTIVITY,
  });
}
