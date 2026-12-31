import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/constants";
import { getServerSession } from "@/lib/auth/session";
import { getFirebaseAdminDatabase } from "@/lib/firebase/admin";
import { MOCK_NOTIFICATIONS } from "@/lib/mock/coimbatore-data";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (APP_CONFIG.isDemoMode) {
    return NextResponse.json({ notifications: MOCK_NOTIFICATIONS, mode: "demo" });
  }

  const db = getFirebaseAdminDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "Firebase Admin Database not configured" },
      { status: 500 }
    );
  }

  const snap = await db.ref(`notifications/${session.uid}`).get();
  const data = snap.val();
  return NextResponse.json({
    notifications: data ? Object.values(data) : [],
    mode: "firebase",
  });
}
