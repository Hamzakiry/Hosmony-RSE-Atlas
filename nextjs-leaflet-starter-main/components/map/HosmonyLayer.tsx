"use client";

import { useEffect } from "react";
import L from "leaflet";
import { useHosmony } from "@/contexts/HosmonyContext";
import { toast } from "sonner";

// ✅ le starter a un hook pour récupérer la map (souvent hooks/useLeafletMap)
import { useLeafletMap } from "@/hooks/useLeafletMap";

export default function HosmonyLayer() {
  const map = useLeafletMap();
  const { filtered, selectedId } = useHosmony();

  useEffect(() => {
    if (!map) return;

    const layer = L.layerGroup().addTo(map);

    filtered.forEach((e) => {
      const isSelected = e.id === selectedId;

      const marker = L.circleMarker([e.lat, e.lng], {
        radius: isSelected ? 9 : 7,
        weight: isSelected ? 3 : 2,
        color: e.type === "event" ? "#1f2937" : "#111827",
        fillColor: e.type === "event" ? "#60a5fa" : "#34d399",
        fillOpacity: 0.95,
      });

      const html = `
        <div style="min-width:240px">
          <div style="font-weight:800">${escapeHtml(e.name)}</div>
          <div style="opacity:.75;font-size:13px">
            ${e.type === "event" ? "📅 Événement" : "🏢 Acteur"} — ${escapeHtml(e.city)} (${escapeHtml(e.region)})
          </div>
          ${e.dateStart ? `<div style="font-size:13px">🗓 ${escapeHtml(e.dateStart)}${e.dateEnd ? " → " + escapeHtml(e.dateEnd) : ""}</div>` : ""}
          <div style="opacity:.8;font-size:12px;margin-top:6px">Thèmes: ${(e.themes||[]).map(escapeHtml).join(", ")}</div>
          <div style="opacity:.8;font-size:12px">Secteurs: ${(e.sectors||[]).map(escapeHtml).join(", ")}</div>
          ${e.contact ? `<div style="font-size:12px;margin-top:6px">📩 ${escapeHtml(e.contact)}</div>` : ""}
          ${e.url ? `<div style="margin-top:6px"><a href="${escapeAttr(e.url)}" target="_blank" rel="noreferrer">Voir la source</a></div>` : ""}
          ${e.lastVerifiedAt ? `<div style="opacity:.7;font-size:11px;margin-top:8px">Vérifié le: ${escapeHtml(e.lastVerifiedAt)}</div>` : ""}
        </div>
      `;

      marker.bindPopup(html);
      marker.addTo(layer);
    });

    return () => {
      layer.remove();
    };
  }, [map, filtered, selectedId]);

  // Fly-to quand on sélectionne depuis la liste
  useEffect(() => {
    if (!map || !selectedId) return;
    const e = filtered.find(x => x.id === selectedId);
    if (!e) return;
    map.flyTo([e.lat, e.lng], 11, { duration: 0.6 });
  }, [map, selectedId, filtered]);

  return null;
}

function escapeHtml(s: string) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
function escapeAttr(s: string) {
  return escapeHtml(s);
}
