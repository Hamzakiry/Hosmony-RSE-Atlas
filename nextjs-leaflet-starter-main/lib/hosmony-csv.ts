import type { HosmonyEntry } from "@/types/hosmony";

function esc(v: unknown) {
  const s = String(v ?? "");
  if (s.includes('"') || s.includes(",") || s.includes("\n")) return `"${s.replaceAll('"', '""')}"`;
  return s;
}

export function hosmonyToCsv(entries: HosmonyEntry[]) {
  const headers = [
    "type","name","region","city","address",
    "themes","sectors","dateStart","dateEnd",
    "organizer","contact","url","lat","lng",
    "source","lastVerifiedAt","notes"
  ];

  const lines = [
    headers.join(","),
    ...entries.map(e => ([
      e.type,
      e.name,
      e.region,
      e.city,
      e.address ?? "",
      (e.themes ?? []).join("|"),
      (e.sectors ?? []).join("|"),
      e.dateStart ?? "",
      e.dateEnd ?? "",
      e.organizer ?? "",
      e.contact ?? "",
      e.url ?? "",
      e.lat,
      e.lng,
      e.source ?? "",
      e.lastVerifiedAt ?? "",
      e.notes ?? "",
    ]).map(esc).join(",")),
  ];

  return lines.join("\n");
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
