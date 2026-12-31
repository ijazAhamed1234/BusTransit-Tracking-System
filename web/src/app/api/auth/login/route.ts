import { NextResponse } from "next/server";
import { APP_CONFIG, COOKIE_KEYS, DEMO_ACCOUNTS } from "@/lib/constants";
import {
  getFirebaseAdminAuth,
  getFirebaseAdminDatabase,
} from "@/lib/firebase/admin";
import type { UserRole } from "@/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, portal, idToken } = body as {
      email?: string;
      password?: string;
      portal?: UserRole;
      idToken?: string;
    };

    if (portal !== "customer" && portal !== "admin") {
      return NextResponse.json(
        { error: "Invalid login portal specified" },
        { status: 400 }
      );
    }

    if (APP_CONFIG.isDemoMode) {
      const normalizedEmail = (email || "").trim().toLowerCase();
      const target =
        portal === "admin" ? DEMO_ACCOUNTS.admin : DEMO_ACCOUNTS.customer;

      const isExactDemoMatch =
        normalizedEmail === target.email && password === target.password;

      if (!isExactDemoMatch) {
        return NextResponse.json(
          {
            error:
              portal === "admin"
                ? "Unauthorized or invalid administrator credentials."
                : "Invalid email or password.",
          },
          { status: 401 }
        );
      }

      const sessionPayload = {
        uid: target.uid,
        email: normalizedEmail,
        displayName: target.displayName,
        role: portal,
        isDemo: true,
      };

      const response = NextResponse.json({
        success: true,
        user: sessionPayload,
      });

      response.cookies.set(
        COOKIE_KEYS.demoSession,
        encodeURIComponent(JSON.stringify(sessionPayload)),
        {
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24,
        }
      );

      return response;
    }

    // Production / Firebase mode: require a real Firebase ID token
    if (!idToken) {
      return NextResponse.json(
        { error: "Firebase ID token is required" },
        { status: 400 }
      );
    }

    const adminAuth = getFirebaseAdminAuth();
    let uid = "";
    let verifiedEmail = "";
    let displayName = "";
    let isAdmin = false;
    let sessionCookieValue = "";
    let maxAgeSeconds = 60 * 60; // 1 hour for ID token fallback

    if (adminAuth) {
      const decoded = await adminAuth.verifyIdToken(idToken);
      uid = decoded.uid;
      verifiedEmail = decoded.email || "";
      displayName = decoded.name || decoded.email || "User";
      isAdmin = decoded.admin === true;

      if (portal === "admin" && !isAdmin) {
        return NextResponse.json(
          { error: "Administrator privileges required" },
          { status: 403 }
        );
      }

      const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
      sessionCookieValue = await adminAuth.createSessionCookie(idToken, {
        expiresIn,
      });
      maxAgeSeconds = expiresIn / 1000;

      const db = getFirebaseAdminDatabase();
      if (db) {
        await db.ref(`users/${uid}/lastLoginAt`).set(Date.now());
      }
    } else {
      // Verify Firebase ID token directly via Google Identity Toolkit REST API
      const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
      if (!apiKey) {
        return NextResponse.json(
          { error: "Firebase configuration is missing" },
          { status: 500 }
        );
      }

      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
          cache: "no-store",
        }
      );

      if (!lookupRes.ok) {
        return NextResponse.json(
          { error: "Invalid or expired Firebase token" },
          { status: 401 }
        );
      }

      const lookupData = await lookupRes.json();
      const fbUser = lookupData?.users?.[0];
      if (!fbUser?.localId) {
        return NextResponse.json(
          { error: "Unable to verify Firebase user" },
          { status: 401 }
        );
      }

      uid = fbUser.localId;
      verifiedEmail = fbUser.email || "";
      displayName = fbUser.displayName || fbUser.email || "User";

      if (fbUser.customAttributes) {
        try {
          const claims = JSON.parse(fbUser.customAttributes) as {
            admin?: boolean;
          };
          isAdmin = claims.admin === true;
        } catch {
          isAdmin = false;
        }
      }

      if (portal === "admin" && !isAdmin) {
        return NextResponse.json(
          { error: "Administrator privileges required" },
          { status: 403 }
        );
      }

      sessionCookieValue = idToken;
    }

    const response = NextResponse.json({
      success: true,
      user: {
        uid,
        email: verifiedEmail,
        displayName,
        role: isAdmin ? "admin" : "customer",
        isDemo: false,
      },
    });

    // Clear any stale demo session cookie when signing in with Firebase
    response.cookies.delete(COOKIE_KEYS.demoSession);
    response.cookies.set(COOKIE_KEYS.firebaseSession, sessionCookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: maxAgeSeconds,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
