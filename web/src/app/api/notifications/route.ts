import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { MOCK_NOTIFICATIONS } from "@/lib/mock/coimbatore-data";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ notifications: MOCK_NOTIFICATIONS });
}
