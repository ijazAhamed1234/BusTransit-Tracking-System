import { NextResponse } from "next/server";
import { MOCK_BUSES, MOCK_ROUTES } from "@/lib/mock/coimbatore-data";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = String(body.message || "").toLowerCase();
    const locale = body.locale === "ta" ? "ta" : "en";

    let reply = "";
    if (message.includes("ukkadam") || message.includes("உக்கடம்") || message.includes("101")) {
      reply =
        locale === "ta"
          ? "பேருந்து SB-101A (காந்திபுரம் - உக்கடம்) தற்போது 34 கி.மீ/மணி வேகத்தில் இயங்குகிறது. சுமார் 5 நிமிடங்களில் உக்கடம் வந்தடையும். (டெமோ தகவல்)"
          : "Bus SB-101A (Gandhipuram to Ukkadam) is currently moving at 34 km/h and is estimated to arrive in ~5 minutes. (Demo Estimate)";
    } else if (
      message.includes("singanallur") ||
      message.includes("சிங்காநல்லூர்") ||
      message.includes("204")
    ) {
      reply =
        locale === "ta"
          ? "வழித்தடம் 204 (SB-204B, காந்திபுரம் - சிங்காநல்லூர்) சீராக 38 கி.மீ/மணி வேகத்தில் இயங்குகிறது. (டெமோ தகவல்)"
          : "Route 204 (Bus SB-204B, Gandhipuram to Singanallur) is running smoothly at 38 km/h. (Demo Estimate)";
    } else if (
      message.includes("delay") ||
      message.includes("தாமதம்") ||
      message.includes("305")
    ) {
      reply =
        locale === "ta"
          ? "தற்போது பேருந்து SB-305C (உக்கடம் - டவுன் ஹால்) ரேஸ் கோர்ஸ் அருகே போக்குவரத்து நெரிசலால் சுமார் 6 நிமிடம் தாமதமாக உள்ளது. (டெமோ தகவல்)"
          : "Bus SB-305C (Ukkadam to Town Hall) is currently delayed (~6 mins) due to slow traffic near Race Course. (Demo Estimate)";
    } else {
      const routeNames = MOCK_ROUTES.map((r) => `${r.routeNumber}: ${r.name[locale]}`).join(", ");
      reply =
        locale === "ta"
          ? `தற்போது ${MOCK_BUSES.filter((b) => b.active).length} பேருந்துகள் இயக்கத்தில் உள்ளன. வழித்தடங்கள்: ${routeNames}. குறிப்பிட்ட பேருந்து அல்லது நிறுத்தம் பற்றி கேளுங்கள்!`
          : `There are currently ${MOCK_BUSES.filter((b) => b.active).length} active buses on Coimbatore demo routes (${routeNames}). Ask about any route or stop!`;
    }

    return NextResponse.json({
      reply,
      locale,
      source: "demo_assistant",
    });
  } catch {
    return NextResponse.json(
      { error: "Assistant unavailable" },
      { status: 500 }
    );
  }
}
