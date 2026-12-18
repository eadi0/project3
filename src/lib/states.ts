export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

/** Mock PIN-code lookup: India PIN first digit maps to a postal region. */
const REGIONS: Record<string, { city: string; days: number }> = {
  "1": { city: "Delhi NCR", days: 2 },
  "2": { city: "Uttar Pradesh", days: 3 },
  "3": { city: "Rajasthan / Gujarat", days: 3 },
  "4": { city: "Mumbai / Maharashtra", days: 2 },
  "5": { city: "Hyderabad / Karnataka", days: 2 },
  "6": { city: "Chennai / Kerala", days: 3 },
  "7": { city: "Kolkata / East India", days: 4 },
  "8": { city: "Bihar / Jharkhand", days: 5 },
  "9": { city: "Army Post Office", days: 7 },
};

export function lookupPincode(pin: string): { city: string; days: number } | null {
  if (!/^[1-9][0-9]{5}$/.test(pin)) return null;
  return REGIONS[pin[0]] ?? null;
}
