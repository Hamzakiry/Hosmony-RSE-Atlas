export type HosmonyEntryType = "event" | "actor";

export type HosmonyEntry = {
  id: string;
  type: HosmonyEntryType;

  name: string;
  city: string;
  region: string;

  lat: number;
  lng: number;

  themes?: string[];
  sectors?: string[];

  // Events
  dateStart?: string; // YYYY-MM-DD
  dateEnd?: string;

  organizer?: string;
  contact?: string;
  url?: string;

  source?: "seed" | "manual" | "scrape";
  lastVerifiedAt?: string; // YYYY-MM-DD
  notes?: string;
};