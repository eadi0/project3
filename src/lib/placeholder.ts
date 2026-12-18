/** Builds a URL for the built-in SVG placeholder image generator (/api/placeholder). */
export function placeholderUrl(text: string, emoji: string, color: string, variant = 0): string {
  const p = new URLSearchParams({ t: text, e: emoji, c: color.replace("#", ""), v: String(variant) });
  return `/api/placeholder?${p.toString()}`;
}

export function isLocalSvg(src: string) {
  return src.startsWith("/api/placeholder") || src.endsWith(".svg");
}
