import { NextResponse } from "next/server";
import { MOCK_STOPS } from "@/lib/mock/coimbatore-data";

export async function GET() {
  return NextResponse.json({ stops: MOCK_STOPS });
}
