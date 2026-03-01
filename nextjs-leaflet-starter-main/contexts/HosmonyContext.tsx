"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { HosmonyEntry } from "@/types/hosmony";
import { defaultHosmonyFilters, applyHosmonyFilters, type HosmonyFilters, uniqueSorted } from "@/lib/hosmony-filters";
import { ensureVerifiedToday, loadLocalEntries, loadSeedEntries, saveLocalEntries } from "@/lib/hosmony-storage";

type HosmonyCtx = {
  entries: HosmonyEntry[];
  filtered: HosmonyEntry[];

  filters: HosmonyFilters;
  setFilters: (f: HosmonyFilters) => void;
  patchFilters: (p: Partial<HosmonyFilters>) => void;

  regions: string[];
  themes: string[];
  sectors: string[];

  selectedId: string | null;
  select: (id: string | null) => void;

  addEntry: (e: HosmonyEntry) => void;
  updateEntry: (e: HosmonyEntry) => void;
  deleteEntry: (id: string) => void;
  verifyToday: (id: string) => void;
};

const Ctx = createContext<HosmonyCtx | null>(null);

export function HosmonyProvider({ children }: { children: React.ReactNode }) {
  const [seed, setSeed] = useState<HosmonyEntry[]>([]);
  const [local, setLocal] = useState<HosmonyEntry[]>([]);
  const [filters, setFilters] = useState<HosmonyFilters>(defaultHosmonyFilters);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setLocal(loadLocalEntries());
    loadSeedEntries().then(setSeed).catch(() => setSeed([]));
  }, []);

  const entries = useMemo(() => {
    // merge seed + local (local écrase seed si même id)
    const byId = new Map<string, HosmonyEntry>();
    for (const e of seed) byId.set(e.id, e);
    for (const e of local) byId.set(e.id, e);
    return Array.from(byId.values());
  }, [seed, local]);

  const filtered = useMemo(() => applyHosmonyFilters(entries, filters), [entries, filters]);

  const regions = useMemo(() => uniqueSorted(entries.map((e) => e.region)), [entries]);
  const themes = useMemo(() => uniqueSorted(entries.flatMap((e) => e.themes ?? [])), [entries]);
  const sectors = useMemo(() => uniqueSorted(entries.flatMap((e) => e.sectors ?? [])), [entries]);

  function persist(nextLocal: HosmonyEntry[]) {
    setLocal(nextLocal);
    saveLocalEntries(nextLocal);
  }

  function addEntry(e: HosmonyEntry) {
    persist([e, ...local]);
    setSelectedId(e.id);
  }

  function updateEntry(e: HosmonyEntry) {
    const exists = local.some((x) => x.id === e.id);
    const next = exists ? local.map((x) => (x.id === e.id ? e : x)) : [e, ...local];
    persist(next);
  }

  function deleteEntry(id: string) {
    persist(local.filter((x) => x.id !== id));
    setSelectedId((prev) => (prev === id ? null : prev));
  }

  function verifyToday(id: string) {
    const target = entries.find((e) => e.id === id);
    if (!target) return;
    updateEntry(ensureVerifiedToday(target));
  }

  function patchFilters(p: Partial<HosmonyFilters>) {
    setFilters((prev) => ({ ...prev, ...p }));
  }

  const value: HosmonyCtx = {
    entries,
    filtered,
    filters,
    setFilters,
    patchFilters,
    regions,
    themes,
    sectors,
    selectedId,
    select: setSelectedId,
    addEntry,
    updateEntry,
    deleteEntry,
    verifyToday,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHosmony() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHosmony must be used within HosmonyProvider");
  return ctx;
}