"use client";
// Small localStorage helpers for guest-side preferences.
const RV = "dukan_recent_v1";
const LOC = "dukan_location_v1";

export function pushRecentlyViewed(id: string) {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(RV) || "[]");
    localStorage.setItem(RV, JSON.stringify([id, ...list.filter((x) => x !== id)].slice(0, 15)));
  } catch {}
}
export function getRecentlyViewed(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RV) || "[]");
  } catch {
    return [];
  }
}

export type Loc = { pincode: string; city: string };
export function getLocation(): Loc | null {
  try {
    return JSON.parse(localStorage.getItem(LOC) || "null");
  } catch {
    return null;
  }
}
export function setLocation(l: Loc) {
  localStorage.setItem(LOC, JSON.stringify(l));
  window.dispatchEvent(new Event("dukan:location"));
}
