import { NextRequest, NextResponse } from "next/server";
import { lookupPincode } from "@/lib/states";

export function GET(req: NextRequest) {
  const pin = (req.nextUrl.searchParams.get("pin") || "").trim();
  const r = lookupPincode(pin);
  if (!r) return NextResponse.json({ error: "Please enter a valid 6-digit PIN code." }, { status: 400 });
  const date = new Date(Date.now() + r.days * 86400_000);
  return NextResponse.json({
    pincode: pin,
    city: r.city,
    days: r.days,
    deliveryDate: date.toISOString(),
    deliveryLabel: date.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }),
    cod: pin[0] !== "9",
  });
}
