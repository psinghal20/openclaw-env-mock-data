# OpenClaw Data Visualiser

A static website for browsing and visualising OpenClaw agent data -- persona profiles, shopping history, healthcare metrics, connected apps, and agent skill definitions.

## Features

- **Persona Browser** - Browse 11 personas with demographic details, interests, and personality traits
- **Shopping Data** - Order history across Amazon, Walmart, Target, Ticketmaster, and more
- **Healthcare Dashboards** - Interactive charts for Fitbit, Apple Health, Garmin, WHOOP, Eight Sleep, Strava, MyFitnessPal, and Renpho with 90 days of data
- **Connected Apps** - Sonos speaker systems, Obsidian note vaults, logistics tracking
- **Agent Skills** - Browse 19 OpenClaw agent skills with source code, references, and mock data catalogs

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build static site
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to browse.

## Data

### Persona Data (`public/data/`)

Pre-generated JSON data for personas, synced from an external repository. Includes:
- Store orders and purchase history
- Healthcare records from 8 fitness/health trackers (90 days each)
- Sonos speaker configurations and playlists
- Obsidian vault notes
- Logistics shipment tracking

### Skills Data (`public/skills/`)

Generated from OpenClaw agent skill definitions. Regenerate after skill changes:

```bash
python3 scripts/generate-skills.py
```

Each skill includes SKILL.md documentation, Python data scripts, reference files, and links to mock catalog data.

## Tech Stack

- [Next.js 16](https://nextjs.org/) with App Router
- [TypeScript](https://www.typescriptlang.org/)
- [Recharts](https://recharts.org/) for health data visualisation
- Static export for deployment anywhere
