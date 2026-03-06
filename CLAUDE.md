# OpenClaw Data Visualiser

A Next.js static website for browsing OpenClaw agent data: persona profiles, shopping history, healthcare data, connected apps, and agent skill definitions.

## Project Structure

```
openclaw-data-vis/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Homepage (Personas + Skills cards)
│   │   ├── personas/           # Persona browsing
│   │   └── skills/             # Agent skill browser
│   ├── components/             # Reusable UI components
│   ├── lib/                    # Utilities (CSV parser)
│   └── types/                  # TypeScript interfaces
├── public/
│   ├── data/                   # Persona data (synced from external repo)
│   │   ├── index.json          # All personas + global stats
│   │   ├── mock-data/          # CSV catalog data for stores
│   │   └── persona_XXX/        # Per-persona directories
│   └── skills/                 # Agent skill definitions (generated)
│       ├── index.json          # Skills index
│       └── {slug}.json         # Individual skill data
├── scripts/
│   └── generate-skills.py      # Generates skills JSON from source
└── CLAUDE.md
```

---

## Data Sources

### Persona Data (`public/data/`)

Synced from an external repo. Contains persona profiles, store orders, healthcare records, connected apps.

**Structure per persona:**
```
persona_XXX/
├── profile.json                # Full persona profile
├── stores/                     # Shopping data
│   ├── amazon/
│   │   ├── index.json          # Store summary + order list
│   │   └── orders/
│   │       └── ORDER-XXX.json  # Individual order detail
│   ├── ticketmaster/
│   ├── walmart/
│   ├── target/
│   ├── logistics_tracking/     # Shipment tracking (shown in Connected Apps)
│   └── ...
├── healthcare/                 # Health data sources
│   ├── fitbit/
│   │   └── index.json          # Categories with items (daily_stats, sleep, etc.)
│   ├── apple_health/
│   ├── garmin_health/
│   ├── whoop/
│   ├── eight_sleep/
│   ├── strava/
│   ├── myfitnesspal/
│   └── renpho/
├── sonos/                      # Sonos speakers + playlists
│   └── index.json
└── obsidian/                   # Obsidian vault notes
    ├── Home.md
    └── ...
```

### Skills Data (`public/skills/`)

Generated from `~/scaleapi/server/docker/openclaw/skills/` using `scripts/generate-skills.py`. Isolated from `public/data/` to keep data sync clean.

### Mock Data (`public/data/mock-data/`)

CSV catalog/product data for stores. Read at build time by the skills detail page to render interactive data tables.

**Skill-to-mock-data mapping:**

| Skill | Mock Data Dir |
|-------|--------------|
| amazon | amazon-shop |
| amazon-fresh | amazon-fresh-shop |
| freshdirect | fresh-direct-shop |
| instacart | grocery-shop |
| walmart | walmart |
| ticketmaster | ticketmaster |
| strava | strava |
| zillow | zillow |
| target | target |

---

## Pages

| Route | Purpose |
|-------|---------|
| `/` | Homepage with Personas and Skills cards |
| `/personas` | Persona list with stats |
| `/personas/[personaId]` | Persona profile (demographics, connected apps, stores, health) |
| `/personas/[personaId]/store/[storeId]` | Store order list |
| `/personas/[personaId]/store/[storeId]/order/[orderId]` | Order detail (items or shipment events) |
| `/personas/[personaId]/healthcare/[serverId]` | Healthcare data (dashboards or generic view) |
| `/personas/[personaId]/sonos` | Sonos speakers + playlists |
| `/personas/[personaId]/obsidian` | Obsidian vault browser |
| `/personas/[personaId]/obsidian/[...notePath]` | Individual note view |
| `/skills` | Agent skills list |
| `/skills/[skillSlug]` | Skill detail (files, references, mock data browser) |

### Persona Profile Layout

The persona profile page sections appear in this order:

1. **Profile Header** - name, profession, location, summary, total orders
2. **Demographics** - 4-column grid: demographics, location, interests, personality traits
3. **Connected Apps** - Sonos, Obsidian Vault, Logistics Tracking
4. **Stores** - Shopping stores (Amazon, Walmart, Target, Ticketmaster, etc.)
5. **Health** - Combined health profile cards + healthcare data source links

Connected Apps vs Stores: stores in `appStoreIds` set (currently `logistics_tracking`) are shown under Connected Apps instead of Stores.

---

## Components

### Healthcare Dashboards

Custom chart dashboards for fitness/health trackers using `recharts`:

| Component | Server | Charts |
|-----------|--------|--------|
| `FitbitDashboard` | fitbit | Steps, sleep stages, resting HR, activity breakdown |
| `AppleHealthDashboard` | apple_health | Steps, sleep, HR (min/avg/max), workouts, VO2 max |
| `GarminDashboard` | garmin_health | Steps, sleep score, body battery, HR, HRV |
| `WhoopDashboard` | whoop | Strain, recovery/HRV, sleep duration |
| `EightSleepDashboard` | eight_sleep | Sleep stages, scores, HRV/HR, temp schedules |
| `StravaDashboard` | strava | Activity timeline, distance, HR, type breakdown |
| `MyFitnessPalDashboard` | myfitnesspal | Nutrition data |
| `RenphoDashboard` | renpho | Body composition |

All dashboards show full 90-day data (no slicing).

Healthcare servers without a dedicated dashboard use a generic `CategorySection` + `ItemCard` renderer.

### ServerDataBrowser

Client component for interactive CSV data browsing. Used on skill detail pages. Features:
- Tabbed interface for multiple CSV files
- Real-time search/filter across all columns
- Row count display

### Other Components

- `MarkdownRenderer` - Renders markdown content for Obsidian notes
- `StoreItemBrowser` - Store item list browser

---

## Tech Stack

- **Next.js 16** with App Router and Turbopack
- **TypeScript**
- **Static Export** (`output: "export"` in next.config.ts)
- **Recharts** for healthcare dashboards
- **CSS Variables** for theming (dark mode default)

---

## Common Tasks

### Run Development Server

```bash
npm run dev
# Runs on http://localhost:3000
```

### Build Static Site

```bash
npm run build
# Output in out/
```

### Regenerate Skills Data

After skills are added/changed in `~/scaleapi/server/docker/openclaw/skills/`:

```bash
python3 scripts/generate-skills.py
```

This reads skill `_meta.json`, `SKILL.md`, Python files, and references, then writes to `public/skills/`.

To add a new skill with mock data, also update `SKILL_DATA_MAP` in:
- `scripts/generate-skills.py` (for index stats)
- `src/app/skills/[skillSlug]/page.tsx` (for data browser)

### Add a New Connected App

To move a store from the Stores section to Connected Apps, add its ID to the `appStoreIds` set in `src/app/personas/[personaId]/page.tsx`.

### Add a New Healthcare Dashboard

1. Create `src/components/NewDashboard.tsx` (use `FitbitDashboard.tsx` as template)
2. Import and add to the switch in `src/app/personas/[personaId]/healthcare/[serverId]/page.tsx`
3. Add emoji mapping in the same file's header section

### Data Sync

`public/data/` is synced from an external repository. Do not manually edit files there.

`public/skills/` is generated locally via `scripts/generate-skills.py`. It is separate from `public/data/` to avoid conflicts during data sync.
