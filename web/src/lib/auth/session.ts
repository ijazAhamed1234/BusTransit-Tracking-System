import { cookies } from "next/headers";
import { APP_CONFIG, COOKIE_KEYS } from "@/lib/constants";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import type { UserRole } from "@/types";

export interface ServerSession {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isDemo: boolean;
}

/**
 * Verifies the current user session on the server.
 * - In Demo Mode (non-production or explicit demo flag without Firebase keys), reads the demo session cookie.
 * - In Firebase Mode, verifies the Firebase ID/session token via Firebase Admin SDK and checks Custom Claims.
 */
export async function getServerSession(): Promise<ServerSession | null> {
  const cookieStore = await cookies();

  if (APP_CONFIG.isDemoMode) {
    const raw = cookieStore.get(COOKIE_KEYS.demoSession)?.value;
    if (!raw) return null;
    try {
      const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<ServerSession>;
      if (
        parsed &&
        typeof parsed.uid === "string" &&
        typeof parsed.email === "string" &&
        (parsed.role === "customer" || parsed.role === "admin")
      ) {
        return {
          uid: parsed.uid,
          email: parsed.email,
          displayName: parsed.displayName || parsed.email,
          role: parsed.role,
          isDemo: true,
        };
      }
    } catch {
      return null;
    }
    return null;
  }

  const sessionToken = cookieStore.get(COOKIE_KEYS.firebaseSession)?.value;
  if (!sessionToken) return null;

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) return null;

  try {
    const decoded = await adminAuth.verifySessionCookie(sessionToken, true);
    const role: UserRole = decoded.admin === true ? "admin" : "customer";
    return {
      uid: decoded.uid,
      email: decoded.email || "",
      displayName: decoded.name || decoded.email || "User",
      role,
      isDemo: false,
    };
  } catch {
    return null;
  }
}
