// Pure helpers shared by the app and the seed script (no "@/…" imports here).

export type AttributeMap = Record<string, string[]>;

/** Splits a spec value such as "8 GB / 12 GB" into separate filter values. */
const split = (v: string) => v.split(" / ").map((s) => s.trim()).filter(Boolean);

/**
 * Works out the values a product can be filtered by, from its specs and variants.
 * "Colour" comes from variant colours, the size label (e.g. "Size", "Format", "Pack Size") from variant sizes,
 * and every other key from the matching spec.
 */
export function deriveAttributes(
  filterKeys: string[],
  specs: Record<string, string>,
  variants: { color?: string | null; size?: string | null }[],
  sizeLabel?: string | null
): AttributeMap {
  const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))] as string[];
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))] as string[];
  const out: AttributeMap = {};
  for (const key of filterKeys) {
    let values: string[] = [];
    if (key === "Colour" && colors.length) values = colors;
    else if (sizes.length && (key === sizeLabel || (key === "Size" && !sizeLabel))) values = sizes;
    else if (specs[key]) values = split(specs[key]);
    if (values.length) out[key] = values;
  }
  return out;
}

/** URL parameter used for an attribute filter, e.g. "Skin Type" → "f_skin-type". */
export function attrParam(key: string) {
  return "f_" + key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const STORED_BADGES = ["Best Seller", "Dukan's Choice"] as const;

/** Stored badges plus ones derived from the product's deal, age and stock. */
export function productBadges(p: { badges?: string[]; dealEndsAt?: Date | string | null; createdAt?: Date | string; stock: number }, now = Date.now()) {
  const out = [...(p.badges ?? [])];
  const deal = p.dealEndsAt ? new Date(p.dealEndsAt).getTime() : 0;
  if (deal > now && deal - now <= 24 * 3600_000) out.push("Deal of the Day");
  if (p.createdAt && now - new Date(p.createdAt).getTime() <= 30 * 86400_000) out.push("New Arrival");
  if (p.stock > 0 && p.stock <= 5) out.push("Only a few left");
  return out;
}

export const BADGE_STYLE: Record<string, string> = {
  "Best Seller": "bg-[#e47911] text-white",
  "Dukan's Choice": "bg-navy text-white",
  "Deal of the Day": "bg-deal text-white",
  "New Arrival": "bg-emerald-600 text-white",
  "Only a few left": "bg-amber-100 text-amber-900",
};

/** e.g. "Mon, 23 Dec" — the delivery date for an order placed now. */
export function deliveryDate(days: number, from = new Date()) {
  const d = new Date(from.getTime() + Math.max(1, days) * 86400_000);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
}

/** Price per kg or per litre for labels like "500 g", "5 kg", "750 ml", "1 L". */
export function unitPrice(price: number, label?: string | null): { value: number; unit: "kg" | "L" } | null {
  const m = label?.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)\b/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  const qty = u === "g" || u === "ml" ? n / 1000 : n;
  if (!qty) return null;
  return { value: Math.round(price / qty), unit: u === "g" || u === "kg" ? "kg" : "L" };
}

const SWATCHES: [RegExp, string][] = [
  [/rose gold/i, "#e8b4a0"], [/black|carbon|graphite|phantom|noir/i, "#1f2937"], [/white|ivory|pearl|frost|cream|arctic/i, "#f9fafb"],
  [/navy|indigo|midnight|sapphire/i, "#1e3a8a"], [/blue|ocean|sky|denim|light wash|mist/i, "#3b82f6"], [/teal|mint/i, "#14b8a6"],
  [/green|olive|sage|bottle/i, "#4d7c0f"], [/red|coral|wine|berr/i, "#dc2626"], [/maroon/i, "#7f1d1d"], [/pink|blush|peach/i, "#f9a8d4"],
  [/purple|lavender|lilac/i, "#a78bfa"], [/yellow|mustard/i, "#eab308"], [/orange/i, "#f97316"], [/gold/i, "#d4a017"],
  [/silver|titan|grey|gray/i, "#9ca3af"], [/brown|tan|walnut|wenge|caramel|honey|oak/i, "#92400e"], [/beige|sand|nude|natural/i, "#e7d3b0"],
];

/** An approximate CSS colour for a colour name like "Ocean Blue", or null for patterns/multicolour. */
export function swatchColor(name: string): string | null {
  for (const [re, css] of SWATCHES) if (re.test(name)) return css;
  return null;
}
