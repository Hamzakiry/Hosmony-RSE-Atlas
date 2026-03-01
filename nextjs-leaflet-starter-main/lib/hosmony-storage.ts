import type { HosmonyEntry } from "@/types/hosmony";

const KEY = "hosmony:localEntries:v1";
const TODAY = () => new Date().toISOString().slice(0, 10);

export function loadLocalEntries(): HosmonyEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalEntries(entries: HosmonyEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(entries));
}

export async function loadSeedEntries(): Promise<HosmonyEntry[]> {
  try {
    const res = await fetch("/data/hosmony-seed.json", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function ensureVerifiedToday(e: HosmonyEntry): HosmonyEntry {
  const today = TODAY();
  if (e.lastVerifiedAt === today) return e;
  return { ...e, lastVerifiedAt: today };
}