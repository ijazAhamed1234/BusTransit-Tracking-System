import { NextResponse } from "next/server";
import { COOKIE_KEYS } from "@/lib/constants";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(COOKIE_KEYS.demoSession);
  response.cookies.delete(COOKIE_KEYS.firebaseSession);
  return response;
}
