import { cookies } from "next/headers";
import { APP_CONFIG, COOKIE_KEYS } from "@/lib/constants";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
import type { UserRole } from "@/types";

export interface ServerSession {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  emailVerified?: boolean;
  isDemo: boolean;
}

/**
 * Verifies the current user session on the server.
 * - In Demo Mode (only when explicitly enabled in non-production), reads the demo session cookie.
 * - In Firebase Mode, verifies the Firebase session cookie via Firebase Admin SDK,
 *   or verifies the signed Firebase ID token via Google Identity Toolkit when Admin SDK
 *   service account credentials are not yet configured locally.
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
  if (adminAuth) {
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionToken, true);
      const role: UserRole = decoded.admin === true ? "admin" : "customer";
      return {
        uid: decoded.uid,
        email: decoded.email || "",
        displayName: decoded.name || decoded.email || "User",
        role,
        emailVerified: Boolean(decoded.email_verified),
        isDemo: false,
      };
    } catch {
      return null;
    }
  }

  // Fallback when Admin SDK service account credentials are not yet configured locally:
  // Verify the Firebase ID token directly against Firebase Identity Toolkit REST API.
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: sessionToken }),
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const fbUser = data?.users?.[0];
    if (!fbUser?.localId) return null;

    let isAdmin = false;
    if (fbUser.customAttributes) {
      try {
        const claims = JSON.parse(fbUser.customAttributes) as { admin?: boolean };
        isAdmin = claims.admin === true;
      } catch {
        isAdmin = false;
      }
    }

    return {
      uid: fbUser.localId,
      email: fbUser.email || "",
      displayName: fbUser.displayName || fbUser.email || "User",
      role: isAdmin ? "admin" : "customer",
      emailVerified: Boolean(fbUser.emailVerified),
      isDemo: false,
    };
  } catch {
    return null;
  }
}
