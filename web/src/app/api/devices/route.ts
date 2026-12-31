import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { MOCK_DEVICES } from "@/lib/mock/coimbatore-data";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({ devices: MOCK_DEVICES });
}
