import { NextResponse } from "next/server";
import { APP_CONFIG, COOKIE_KEYS, DEMO_ACCOUNTS } from "@/lib/constants";
import { getFirebaseAdminAuth } from "@/lib/firebase/admin";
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

      // In demo mode, accept the designated demo credentials for the selected portal
      // or any non-admin email on the customer portal for newly registered demo users
      const isExactDemoMatch =
        normalizedEmail === target.email && password === target.password;
      const isDemoCustomerSignup =
        portal === "customer" &&
        normalizedEmail !== DEMO_ACCOUNTS.admin.email &&
        Boolean(normalizedEmail) &&
        Boolean(password && password.length >= 6);

      if (!isExactDemoMatch && !isDemoCustomerSignup) {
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
        uid: isExactDemoMatch ? target.uid : `demo-${Date.now()}`,
        email: normalizedEmail,
        displayName: isExactDemoMatch
          ? target.displayName
          : normalizedEmail.split("@")[0],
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
          maxAge: 60 * 60 * 24, // 24 hours
        }
      );

      return response;
    }

    // Production / Firebase mode: verify Firebase ID token & Custom Claims
    if (!idToken) {
      return NextResponse.json(
        { error: "Firebase ID token is required" },
        { status: 400 }
      );
    }

    const adminAuth = getFirebaseAdminAuth();
    if (!adminAuth) {
      return NextResponse.json(
        { error: "Firebase Admin SDK is not configured" },
        { status: 500 }
      );
    }

    const decoded = await adminAuth.verifyIdToken(idToken);
    if (portal === "admin" && decoded.admin !== true) {
      return NextResponse.json(
        { error: "Administrator privileges required" },
        { status: 403 }
      );
    }

    const expiresIn = 60 * 60 * 24 * 5 * 1000; // 5 days
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        uid: decoded.uid,
        email: decoded.email || "",
        displayName: decoded.name || decoded.email || "User",
        role: decoded.admin === true ? "admin" : "customer",
        isDemo: false,
      },
    });

    response.cookies.set(COOKIE_KEYS.firebaseSession, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: expiresIn / 1000,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Authentication failed" },
      { status: 500 }
    );
  }
}
