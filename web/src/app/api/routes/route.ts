import { NextResponse } from "next/server";
import { MOCK_ROUTES } from "@/lib/mock/coimbatore-data";

export async function GET() {
  return NextResponse.json({ routes: MOCK_ROUTES });
}
