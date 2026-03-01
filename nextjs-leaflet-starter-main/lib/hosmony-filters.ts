import type { HosmonyEntry } from "@/types/hosmony";

export type HosmonyFilters = {
  q: string;
  type: "all" | "event" | "actor";
  region: string; // "all" ou région
  theme: string;  // "all" ou thème
  sector: string; // "all" ou secteur
};

export const defaultHosmonyFilters: HosmonyFilters = {
  q: "",
  type: "all",
  region: "all",
  theme: "all",
  sector: "all",
};

function norm(v: unknown) {
  return String(v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // enlève accents
    .toLowerCase()
    .trim();
}

function entryText(e: HosmonyEntry) {
  return norm([
    e.type,
    e.name,
    e.city,
    e.region,
    e.organizer,
    e.contact,
    e.url,
    e.dateStart,
    e.dateEnd,
    ...(e.themes ?? []),
    ...(e.sectors ?? []),
    e.notes,
  ]
    .filter(Boolean)
    .join(" "));
}

export function uniqueSorted(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export function applyHosmonyFilters(entries: HosmonyEntry[], f: HosmonyFilters) {
  const tokens = norm(f.q).split(/\s+/).filter(Boolean);

  const wantType = f.type;
  const wantRegion = norm(f.region);
  const wantTheme = norm(f.theme);
  const wantSector = norm(f.sector);

  return entries.filter((e) => {
    // Type
    if (wantType !== "all" && e.type !== wantType) return false;

    // Region
    if (wantRegion !== "all" && norm(e.region) !== wantRegion) return false;

    // Theme
    if (wantTheme !== "all") {
      const themes = (e.themes ?? []).map(norm);
      if (!themes.includes(wantTheme)) return false;
    }

    // Sector
    if (wantSector !== "all") {
      const sectors = (e.sectors ?? []).map(norm);
      if (!sectors.includes(wantSector)) return false;
    }

    // Recherche (Agadir carbone 2026)
    if (tokens.length) {
      const text = entryText(e);
      return tokens.every((t) => text.includes(t));
    }

    return true;
  });
}