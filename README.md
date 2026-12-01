# <img src="https://api.iconify.design/lucide/satellite.svg?color=%2300ff88" width="26" height="26" alt="Satellite" /> World Satellite Monitor

**Global AI Earth Observation, Multi-Source Public Telemetry & Land-Cover Intelligence**

<p>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/">
    <img src="https://img.shields.io/badge/LIVE_DASHBOARD-00ff88?style=flat-square&logo=leaflet&logoColor=09090b" alt="Live Dashboard" />
  </a>
  <a href="#-themes-engine">
    <img src="https://img.shields.io/badge/6_THEMES-00d8ff?style=flat-square&logo=palette&logoColor=09090b" alt="6 Themes" />
  </a>
  <a href="#-public-api-telemetry-feeds">
    <img src="https://img.shields.io/badge/PUBLIC_APIS-38bdf8?style=flat-square&logo=rss&logoColor=09090b" alt="Public APIs" />
  </a>
  <a href="#-quick-start">
    <img src="https://img.shields.io/badge/QUICK_START-f59e0b?style=flat-square&logo=vite&logoColor=09090b" alt="Quick Start" />
  </a>
  <a href="./LICENSE">
    <img src="https://img.shields.io/badge/LICENSE-MIT-a855f7?style=flat-square" alt="MIT License" />
  </a>
</p>

> A high-performance 3D WebGL Earth observation dashboard built with **React 19**, **Three.js**, **Space Grotesk**, **Plus Jakarta Sans**, and **JetBrains Mono** — uniting Sentinel-2 / Landsat super-resolution land-cover analytics with live public orbital, maritime, seismic, hazard, and financial feeds.

---

## <img src="https://api.iconify.design/lucide/sparkles.svg?color=%2300ff88" width="20" height="20" alt="Highlights" /> Core Capabilities

| Icon | Module | Description |
| :---: | :--- | :--- |
| <img src="https://api.iconify.design/lucide/globe.svg?color=%2300d8ff" width="18" height="18" alt="Globe" /> | **3D Satellite Globe** | 4K NASA Blue Marble & Night Lights Earth with atmospheric scattering, sovereign borders, and smooth camera flight controls. |
| <img src="https://api.iconify.design/lucide/orbit.svg?color=%2300f0ff" width="18" height="18" alt="Orbit" /> | **Constellation & 3D ISS Replica** | Keplerian orbital propagation for Sentinel-2A/B, Landsat-8/9, and a multi-module 3D ISS replica with exact inclined orbit tracks. |
| <img src="https://api.iconify.design/lucide/layers.svg?color=%2310b981" width="18" height="18" alt="Segmentation" /> | **7-Class AI Land-Cover** | OpenSR LDSR 2.5m super-resolution and LoveDA ConvNeXt-FPN segmentation tracking urban growth, water, forests, and agriculture. |
| <img src="https://api.iconify.design/lucide/ship.svg?color=%2338bdf8" width="18" height="18" alt="Maritime" /> | **Maritime, Ports & Oil Tankers** | Global shipping lanes, strategic chokepoints, private/commercial terminals, ULCC/LNG vessels, and Digitraffic Live AIS. |
| <img src="https://api.iconify.design/lucide/radio.svg?color=%23f59e0b" width="18" height="18" alt="Feeds" /> | **Resilient Public API Pipeline** | Parallel feed sync with a live loading bar, `6s -> 10s -> 12s -> 10s -> 18s` 3-attempt retry schedule, and click-to-inspect `FeedDetailsPanel`. |

---

## <img src="https://api.iconify.design/lucide/palette.svg?color=%23f59e0b" width="20" height="20" alt="Themes" /> Themes Engine

Switch between 6 instant, zero-reload visual themes with synchronized CSS variables (`--color-primary`, `--color-secondary`, `--color-glow`), custom audio cues, and sheer `.linear-card` glassmorphism:

<p>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=mission-control">
    <img src="https://img.shields.io/badge/Mission_Control-00ff88?style=flat-square&logo=radar&logoColor=09090b" alt="Mission Control" />
  </a>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=harry-potter">
    <img src="https://img.shields.io/badge/Harry_Potter-d4af37?style=flat-square&logo=sparkles&logoColor=09090b" alt="Harry Potter" />
  </a>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=dr-doom">
    <img src="https://img.shields.io/badge/Dr_Doom-00ff77?style=flat-square&logo=shield&logoColor=09090b" alt="Dr Doom" />
  </a>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=spider-man">
    <img src="https://img.shields.io/badge/Spider--Man-e21b24?style=flat-square&logo=crosshair&logoColor=ffffff" alt="Spider-Man" />
  </a>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=beauty-beast">
    <img src="https://img.shields.io/badge/Beauty_%26_Beast-c084fc?style=flat-square&logo=flower&logoColor=09090b" alt="Beauty and the Beast" />
  </a>
  <a href="https://rebuild-it-labs.github.io/world-satellite-monitor/?theme=money-heist">
    <img src="https://img.shields.io/badge/Money_Heist-d91424?style=flat-square&logo=landmark&logoColor=ffffff" alt="Money Heist" />
  </a>
</p>

| Icon | Theme | Primary Palette | Ambient Mode |
| :---: | :--- | :--- | :--- |
| <img src="https://api.iconify.design/lucide/radar.svg?color=%2300ff88" width="16" height="16" alt="Mission Control" /> | **Mission Control** | `#00ff88` Emerald / `#00d8ff` Cyan | Clean deep-space HUD |
| <img src="https://api.iconify.design/lucide/wand-2.svg?color=%23d4af37" width="16" height="16" alt="Harry Potter" /> | **Harry Potter** | `#d4af37` Antique Gold / `#9e1b32` Crimson | Floating warm embers |
| <img src="https://api.iconify.design/lucide/shield-alert.svg?color=%2300ff77" width="16" height="16" alt="Dr Doom" /> | **Dr Doom** | `#00ff77` Arcane Green / `#c5a059` Titanium | Cosmic energy sparks |
| <img src="https://api.iconify.design/lucide/target.svg?color=%23e21b24" width="16" height="16" alt="Spider-Man" /> | **Spider-Man** | `#e21b24` Scarlet / `#0066cc` Suit Blue | Drifting web strands |
| <img src="https://api.iconify.design/lucide/crown.svg?color=%23c084fc" width="16" height="16" alt="Beauty and the Beast" /> | **Beauty & the Beast** | `#c084fc` Velvet Plum / `#f5c85a` Gold | Fluttering rose petals |
| <img src="https://api.iconify.design/lucide/landmark.svg?color=%23d91424" width="16" height="16" alt="Money Heist" /> | **Money Heist** | `#d91424` Mint Crimson / `#f5b800` Bullion | Falling banknotes |

---

## <img src="https://api.iconify.design/lucide/activity.svg?color=%2338bdf8" width="20" height="20" alt="Public APIs" /> Public API Telemetry Feeds

All public feeds render as compact, circle-free vector symbols on the globe and open a slide-over `FeedDetailsPanel` with live telemetry and external follow-up links:

| Icon | Domain | Live Public Sources |
| :---: | :--- | :--- |
| <img src="https://api.iconify.design/lucide/satellite.svg?color=%2300f0ff" width="16" height="16" alt="Space" /> | **Space & Orbits** | WhereTheISS.at, Keplerian Ephemeris, Launch Library 2 |
| <img src="https://api.iconify.design/lucide/plane.svg?color=%2338bdf8" width="16" height="16" alt="Aviation" /> | **Aviation (ADS-B)** | OpenSky Network state vectors & transoceanic corridors |
| <img src="https://api.iconify.design/lucide/ship.svg?color=%233b82f6" width="16" height="16" alt="Maritime" /> | **Maritime & Ports** | Digitraffic Marine AIS, NGA World Port Index, NOAA CO-OPS Tides |
| <img src="https://api.iconify.design/lucide/activity.svg?color=%23ef4444" width="16" height="16" alt="Seismic" /> | **Seismic & Tectonic** | USGS Real-Time GeoJSON, EMSC Seismic Portal |
| <img src="https://api.iconify.design/lucide/wind.svg?color=%23f59e0b" width="16" height="16" alt="Hazards" /> | **Hazards & Weather** | NASA EONET v3, Open-Meteo, NOAA NWS Alerts |
| <img src="https://api.iconify.design/lucide/sun.svg?color=%23eab308" width="16" height="16" alt="Solar" /> | **Space Weather** | NOAA SWPC Planetary Kp-Index & Solar Wind |
| <img src="https://api.iconify.design/lucide/radio.svg?color=%23ec4899" width="16" height="16" alt="Signals" /> | **Signals & OSINT** | Hacker News Top Stories, GDELT 2.0, RIPEstat BGP |
| <img src="https://api.iconify.design/lucide/landmark.svg?color=%23d91424" width="16" height="16" alt="Finance" /> | **Markets & Banking** | CoinGecko / Coinbase Rates, Frankfurter Central Bank FX, Private Banking AUM |

---

## <img src="https://api.iconify.design/lucide/folder-tree.svg?color=%23a855f7" width="20" height="20" alt="Structure" /> Repository Structure

```text
world-satellite-monitor/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deployment
├── coordinates/                   # Generated temporal satellite imagery & masks
├── frontend/                      # React 19 + Three.js + Tailwind + Vite app
│   ├── public/                    # 4K Earth textures, theme audio & assets
│   └── src/                       # Globe layers, orbit engine, HUD & sidebars
├── coordinates.json               # Monitored site coordinates registry
├── last_run.json                  # Latest pipeline run summary & metrics
└── LICENSE                        # MIT License
```

---

## <img src="https://api.iconify.design/lucide/terminal.svg?color=%2300ff88" width="20" height="20" alt="Quick Start" /> Quick Start

```bash
git clone https://github.com/Rebuild-It-Labs/world-satellite-monitor.git
cd world-satellite-monitor/frontend
npm install
npm run dev
```

Build for production:

```bash
cd frontend
npm run build
npm run preview
```
