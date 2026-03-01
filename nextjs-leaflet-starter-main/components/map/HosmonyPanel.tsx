"use client";

import { useState } from "react";
import { useHosmony } from "@/contexts/HosmonyContext";
import type { HosmonyEntry } from "@/types/hosmony";
import { hosmonyToCsv, downloadCsv } from "@/lib/hosmony-csv";
import { MOROCCO_REGIONS } from "@/constants/morocco-regions";
import { HOSMONY_THEMES } from "@/constants/hosmony-themes";
import { HOSMONY_SECTORS } from "@/constants/hosmony-sectors";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function HosmonyPanel() {
  const {
    entries,
    filtered,
    filters,
    patchFilters,
    selectedId,
    select,
    addEntry,
    verifyToday,
    deleteEntry,
  } = useHosmony();

  const [showForm, setShowForm] = useState(false);

  function exportCsv() {
    const csv = hosmonyToCsv(filtered);
    const name = `hosmony_maroc_${new Date().toISOString().slice(0, 10)}.csv`;
    downloadCsv(name, csv);
    toast.success("Export CSV généré");
  }

  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <div>
        <div className="text-lg font-black">HOSMONY — Maroc (RSE)</div>
        <div className="text-xs text-muted-foreground">
          Total: {entries.length} • Filtrés: {filtered.length} •{" "}
          {filtered.filter((x) => x.type === "event").length} événements •{" "}
          {filtered.filter((x) => x.type === "actor").length} acteurs
        </div>
      </div>

      {/* Recherche */}
      <Input
        placeholder='Rechercher : "Agadir carbone 2026"'
        value={filters.q ?? ""}
        onChange={(e) => patchFilters({ q: e.target.value })}
      />

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => setShowForm(true)}>+ Ajouter</Button>
        <Button variant="outline" onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      {/* Filtres */}
      <div className="grid gap-2">
        <Select value={filters.type} onValueChange={(v) => patchFilters({ type: v as any })}>
          <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="event">Événements</SelectItem>
            <SelectItem value="actor">Acteurs</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.region} onValueChange={(v) => patchFilters({ region: v })}>
          <SelectTrigger><SelectValue placeholder="Région" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les régions</SelectItem>
            {MOROCCO_REGIONS.map((r) => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.theme} onValueChange={(v) => patchFilters({ theme: v })}>
          <SelectTrigger><SelectValue placeholder="Thème" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les thèmes</SelectItem>
            {HOSMONY_THEMES.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.sector} onValueChange={(v) => patchFilters({ sector: v })}>
          <SelectTrigger><SelectValue placeholder="Secteur" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les secteurs</SelectItem>
            {HOSMONY_SECTORS.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Liste */}
      <div className="mt-1 flex-1 space-y-2 overflow-auto">
        {filtered.slice(0, 120).map((e) => (
          <button
            key={e.id}
            onClick={() => select(e.id)}
            className={[
              "w-full rounded-xl border p-3 text-left transition",
              selectedId === e.id ? "border-foreground" : "border-border hover:bg-muted/40",
            ].join(" ")}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="font-extrabold">{e.name}</div>
              <Badge variant={e.type === "event" ? "default" : "secondary"}>
                {e.type === "event" ? "Événement" : "Acteur"}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">{e.city} — {e.region}</div>
            <div className="mt-1 text-xs opacity-80">
              {(e.themes ?? []).slice(0, 3).join(", ")} • {(e.sectors ?? []).slice(0, 2).join(", ")}
            </div>

            <div className="mt-2 flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={(ev) => {
                  ev.preventDefault();
                  ev.stopPropagation();
                  verifyToday(e.id);
                  toast.success("Marqué vérifié aujourd’hui");
                }}
              >
                ✅ Vérifié
              </Button>

              <Button
                size="sm"
                variant="destructive"
                onClick={(ev) => {
                  ev.preventDefault();
                  ev.stopPropagation();
                  deleteEntry(e.id);
                  toast.success("Supprimé");
                }}
              >
                Supprimer
              </Button>
            </div>

            {e.lastVerifiedAt ? (
              <div className="mt-1 text-[11px] text-muted-foreground">Vérifié le: {e.lastVerifiedAt}</div>
            ) : (
              <div className="mt-1 text-[11px] text-amber-600">⚠️ À vérifier</div>
            )}
          </button>
        ))}
      </div>

      {showForm ? <HosmonyAddModal onClose={() => setShowForm(false)} onAdd={addEntry} /> : null}
    </div>
  );
}

/* Modal identique à toi (je garde tel quel) */
function HosmonyAddModal({ onClose, onAdd }: { onClose: () => void; onAdd: (e: HosmonyEntry) => void }) {
  const [type, setType] = useState<"event" | "actor">("event");
  const [name, setName] = useState("");
  const [region, setRegion] = useState("Souss-Massa");
  const [city, setCity] = useState("Agadir");
  const [themes, setThemes] = useState("rse");
  const [sectors, setSectors] = useState("services");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [contact, setContact] = useState("");
  const [url, setUrl] = useState("");
  const [lat, setLat] = useState("30.4278");
  const [lng, setLng] = useState("-9.5981");
  const [notes, setNotes] = useState("");

  const ok = name.trim().length > 2 && region && city && !!Number(lat) && !!Number(lng);

  function submit() {
    if (!ok) return;

    const entry: HosmonyEntry = {
      id: `${type}-${crypto.randomUUID()}`,
      type,
      name: name.trim(),
      region,
      city,
      themes: themes.split(",").map((s) => s.trim()).filter(Boolean),
      sectors: sectors.split(",").map((s) => s.trim()).filter(Boolean),
      dateStart: type === "event" ? (dateStart || undefined) : undefined,
      dateEnd: type === "event" ? (dateEnd || undefined) : undefined,
      organizer: organizer || undefined,
      contact: contact || undefined,
      url: url || undefined,
      lat: Number(lat),
      lng: Number(lng),
      source: "manual",
      lastVerifiedAt: new Date().toISOString().slice(0, 10),
      notes: notes || undefined,
    };

    onAdd(entry);
    toast.success("Entrée ajoutée");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[9999] grid place-items-center bg-black/40 p-3">
      <div className="w-full max-w-xl rounded-2xl bg-background p-4 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div className="text-lg font-black">Ajouter (Maroc)</div>
          <Button variant="outline" onClick={onClose}>Fermer</Button>
        </div>

        <div className="mt-3 grid gap-2">
          <Select value={type} onValueChange={(v) => setType(v as any)}>
            <SelectTrigger><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="event">Événement</SelectItem>
              <SelectItem value="actor">Acteur</SelectItem>
            </SelectContent>
          </Select>

          <Input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />

          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger><SelectValue placeholder="Région" /></SelectTrigger>
            <SelectContent>
              {MOROCCO_REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>

          <Input placeholder="Ville" value={city} onChange={(e) => setCity(e.target.value)} />
          <Input placeholder="Thèmes (comma) ex: carbone,eau,rse" value={themes} onChange={(e) => setThemes(e.target.value)} />
          <Input placeholder="Secteurs (comma) ex: industrie,tourisme" value={sectors} onChange={(e) => setSectors(e.target.value)} />

          {type === "event" ? (
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="Date début YYYY-MM-DD" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
              <Input placeholder="Date fin YYYY-MM-DD" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Organisateur (optionnel)" value={organizer} onChange={(e) => setOrganizer(e.target.value)} />
            <Input placeholder="Contact (email/tel)" value={contact} onChange={(e) => setContact(e.target.value)} />
          </div>

          <Input placeholder="URL (source)" value={url} onChange={(e) => setUrl(e.target.value)} />

          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Latitude" value={lat} onChange={(e) => setLat(e.target.value)} />
            <Input placeholder="Longitude" value={lng} onChange={(e) => setLng(e.target.value)} />
          </div>

          <Textarea placeholder="Notes (optionnel)" value={notes} onChange={(e) => setNotes(e.target.value)} />

          <Button disabled={!ok} onClick={submit} className="mt-2">Ajouter</Button>
        </div>
      </div>
    </div>
  );
}