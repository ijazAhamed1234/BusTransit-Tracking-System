import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/constants";
import { getServerSession } from "@/lib/auth/session";
import { getFirebaseAdminDatabase } from "@/lib/firebase/admin";
import { MOCK_USERS } from "@/lib/mock/coimbatore-data";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (APP_CONFIG.isDemoMode) {
    return NextResponse.json({ users: MOCK_USERS, mode: "demo" });
  }

  const db = getFirebaseAdminDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "Firebase Admin Database not configured" },
      { status: 500 }
    );
  }

  const snap = await db.ref("users").get();
  const data = snap.val();
  return NextResponse.json({
    users: data ? Object.values(data) : [],
    mode: "firebase",
  });
}
