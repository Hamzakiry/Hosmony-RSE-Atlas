# Hosmony Atlas

Hosmony Atlas is a web mapping application designed to centralize and visualize **sustainability-related events and key actors in Morocco**.

It helps companies, organizations, and professionals quickly discover:

- **Sustainability / CSR / ESG events** (conferences, workshops, fairs, forums)
- **Key actors** (associations, experts, consulting firms, labels, organizers)

The platform is built as a practical tool for companies in Morocco that want to move forward on **CSR (Corporate Social Responsibility)**, reduce environmental impact, improve governance, and identify networking or collaboration opportunities.

---

## Project Purpose

In Morocco, sustainability-related information is often fragmented:

- one event is published on a website,
- another on social media,
- some actors are visible on LinkedIn,
- others are listed on official or private platforms.

This makes it difficult for businesses to:

- find relevant opportunities quickly,
- stay up to date,
- identify the right people to contact,
- track sustainable initiatives by region or sector.

**Hosmony Atlas solves this by offering a living, searchable, and map-based directory for Morocco.**

---

## Main Features

### Interactive Morocco Map
- Displays events and sustainability actors as map points
- Morocco-centered map experience
- Clickable markers with detailed information

### Smart Search
Users can search using natural queries such as:

- `Agadir carbone 2026`
- `Casablanca ESG`
- `Rabat eau`

The search matches across:
- name
- city
- region
- themes
- sectors
- organizer
- dates
- contact information

### Filters
The app supports filtering by:

- **Type**: Event / Actor
- **Region**: Moroccan official regions
- **Theme**: Carbon, Water, ESG, Circular Economy, Inclusion, etc.
- **Sector**: Industry, Tourism, Agriculture, Tech, Services, etc.

### Living Database
- Initial entries are loaded from a local seed dataset
- Users can manually add new events or actors
- Data is persisted locally via browser storage

### CSV Export
- Export filtered results as CSV
- Useful for internal sharing, reporting, or follow-up

### Verification Workflow
- Each entry can be marked as **verified today**
- Helps keep the information fresh and usable

---

## Target Users

Hosmony Atlas is designed for:

- SMEs and companies in Morocco
- CSR / ESG managers
- Sustainability consultants
- Associations and organizers
- Business networks
- Innovation and impact ecosystems

---

## Tech Stack

- **Next.js**
- **React**
- **TypeScript**
- **Leaflet** (map rendering)
- **Tailwind CSS**
- **shadcn/ui**
- **LocalStorage** (for local persistence)

---

## How It Works

The application combines two data sources:

1. **Seed data**  
   A preloaded JSON file with initial Morocco-based entries.

2. **User-added data**  
   Entries manually added through the UI and stored locally in the browser.

At runtime, the app:

- loads seed entries,
- loads local entries,
- merges both sources,
- applies search and filters,
- displays the result list and map markers.

---

## Project Structure

```bash
app/
  map/
    page.tsx              # Main map page

components/
  map/
    HosmonyPanel.tsx      # Left panel: search, filters, list, add modal
    HosmonyLayer.tsx      # Map layer rendering entries on Leaflet
  ui/                     # shadcn/ui components

constants/
  morocco-regions.ts      # Official Moroccan regions
  hosmony-themes.ts       # Sustainability themes
  hosmony-sectors.ts      # Business sectors

contexts/
  HosmonyContext.tsx      # State management for entries, filters, selection
  MapContext.tsx          # Leaflet map instance context

lib/
  hosmony-filters.ts      # Search + filtering logic
  hosmony-storage.ts      # Seed loading + localStorage persistence
  hosmony-csv.ts          # CSV export utilities

types/
  hosmony.ts              # Main Hosmony entry type

public/
  data/
    hosmony-seed.json     # Initial dataset
