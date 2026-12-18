import { NextRequest } from "next/server";

// Generates square, light-background SVG product images for the demo catalogue, with four views per product
// (front, angled, close-up, lifestyle) so galleries feel complete without any external image assets.
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const text = (sp.get("t") ?? "Dukan").slice(0, 40);
  const label = sp.get("n") !== "0"; // n=0 hides the caption (used for category icons)
  const emoji = (sp.get("e") || "🛍️").slice(0, 8);
  const color = /^[0-9a-fA-F]{6}$/.test(sp.get("c") || "") ? `#${sp.get("c")}` : "#131921";
  const v = Number(sp.get("v") || 0) % 4;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const views = [
    // 0 Front: centred product with a soft floor shadow on white.
    `<rect width="600" height="600" fill="#ffffff"/>
     <ellipse cx="300" cy="420" rx="150" ry="18" fill="#000" opacity="0.07"/>
     <text x="300" y="275" font-size="230" text-anchor="middle" dominant-baseline="middle">${esc(emoji)}</text>`,
    // 1 Angled: tilted product on a faint tinted backdrop.
    `<rect width="600" height="600" fill="#f8fafc"/>
     <circle cx="300" cy="270" r="210" fill="${color}" opacity="0.06"/>
     <g transform="rotate(-14 300 280)"><text x="300" y="280" font-size="215" text-anchor="middle" dominant-baseline="middle">${esc(emoji)}</text></g>
     <ellipse cx="300" cy="430" rx="130" ry="14" fill="#000" opacity="0.06"/>`,
    // 2 Close-up: zoomed, cropped detail.
    `<rect width="600" height="600" fill="#ffffff"/>
     <text x="360" y="300" font-size="520" text-anchor="middle" dominant-baseline="middle">${esc(emoji)}</text>
     <rect x="24" y="24" width="124" height="34" rx="17" fill="#ffffff" stroke="#e5e7eb"/>
     <text x="86" y="47" font-family="Arial, Helvetica, sans-serif" font-size="16" font-weight="600" fill="#374151" text-anchor="middle">Close-up</text>`,
    // 3 Lifestyle: product on a coloured disc with accent shapes.
    `<rect width="600" height="600" fill="#f9fafb"/>
     <circle cx="300" cy="270" r="185" fill="${color}" opacity="0.14"/>
     <circle cx="470" cy="120" r="38" fill="${color}" opacity="0.10"/>
     <circle cx="135" cy="410" r="24" fill="#FF9900" opacity="0.25"/>
     <text x="300" y="275" font-size="190" text-anchor="middle" dominant-baseline="middle">${esc(emoji)}</text>`,
  ];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  ${views[v]}
  ${label ? `<text x="300" y="530" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="600" fill="#1f2937" text-anchor="middle">${esc(text)}</text>
  <text x="576" y="584" font-family="Arial, Helvetica, sans-serif" font-size="13" fill="#9ca3af" text-anchor="end">Sample image</text>` : ""}
</svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
