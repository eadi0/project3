import { NextRequest } from "next/server";

// Generates lightweight, on-brand SVG product images so the store looks complete with no external assets.
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const text = (sp.get("t") || "Dukan").slice(0, 40);
  const emoji = (sp.get("e") || "🛍️").slice(0, 8);
  const color = /^[0-9a-fA-F]{6}$/.test(sp.get("c") || "") ? `#${sp.get("c")}` : "#131921";
  const v = Number(sp.get("v") || 0) % 4;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const angles = ["0", "45", "90", "135"];
  const emojiY = [300, 280, 320, 300][v];
  const scale = [1, 1.15, 0.9, 1.05][v];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="g" gradientTransform="rotate(${angles[v]})"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${color}" stop-opacity="0.18"/></linearGradient>
    <radialGradient id="r"><stop offset="0" stop-color="${color}" stop-opacity="0.25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <circle cx="300" cy="${emojiY - 20}" r="${190 * scale}" fill="url(#r)"/>
  <text x="300" y="${emojiY}" font-size="${200 * scale}" text-anchor="middle" dominant-baseline="middle">${esc(emoji)}</text>
  <text x="300" y="540" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="600" fill="#1f2937" text-anchor="middle">${esc(text)}</text>
</svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
