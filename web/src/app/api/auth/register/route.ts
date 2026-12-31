import { NextResponse } from "next/server";
import { APP_CONFIG, COOKIE_KEYS, DEMO_ACCOUNTS } from "@/lib/constants";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration data" },
        { status: 400 }
      );
    }

    if (!APP_CONFIG.isDemoMode) {
      return NextResponse.json(
        {
          error:
            "In Firebase mode, customer registration is handled via Firebase Client SDK createUserWithEmailAndPassword.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (email === DEMO_ACCOUNTS.admin.email) {
      return NextResponse.json(
        { error: "Reserved administrator email cannot be registered." },
        { status: 403 }
      );
    }

    const sessionPayload = {
      uid: `demo-cust-${Date.now()}`,
      email,
      displayName: parsed.data.displayName.trim(),
      role: "customer" as const,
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
  } catch {
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
