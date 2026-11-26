# Architectural Integration Plan: Open Monitoring APIs, Thematic Taxonomy & Client-Side Load Balancing

**Platform**: World Satellite Monitor  
**Target Inspiration**: [World Monitor](https://world-monitor.com/) & [WorldMonitor App](https://www.worldmonitor.app/) (Global Real-Time Situational Awareness)  
**Date**: 2026-11-13  
**Status**: APPROVED & ACTIVE  

---

## 1. Executive Summary & Architecture Overview

The World Satellite Monitor integrates multi-domain planetary observation, remote sensing, and real-time situational intelligence inside an interactive 3D WebGL/Three.js environment. Inspired by platforms such as [world-monitor.com](https://world-monitor.com/) and [worldmonitor.app](https://www.worldmonitor.app/), the platform aggregates live sensor feeds across:
1. **Space & Satellites** (LEO constellations, orbital telemetry, ISS tracking)
2. **Aviation & ADS-B** (Commercial flight vectors, transcontinental airways, surveillance)
3. **Maritime & AIS** (Global shipping routes, strategic maritime chokepoints, vessel kinematics)
4. **Geosphere & Seismic** (Tectonic tremors, earthquake magnitude catalogs, faultlines)
5. **Weather & Natural Hazards** (NASA EONET wildfires, severe storms, volcanoes, atmospheric pressure)
6. **Space Weather & Solar** (NOAA SWPC Planetary Kp-index, solar flare probabilities, solar wind velocity)
7. **Geopolitical & Signals** (OSINT bulletins, breaking technology developments, global crisis signals)
8. **Earth Observation & Remote Sensing** (Multispectral satellite tiles, 2.5m super-resolution land-cover)

To deliver high responsiveness on consumer browsers without overloading client CPU/GPU threads or exhausting upstream API quotas, the architecture incorporates:
- **A Thematic Catalog & Default Theme**: An "All-Source Composite" default theme enabling all operational resources, alongside domain-specific thematic presets.
- **Master & Granular Controls**: Independent toggle switches for thematic groupings and individual resource endpoints.
- **Client-Side Load Balancing**: In-flight `AbortController` cancellation, polling timer clearance, circular FIFO memory buffers, Page Visibility API suspension, and closed-form 3D Earth horizon occlusion culling ($\mathbf{P} \cdot \mathbf{C} \ge 1.0$).

---

## 2. Master Open API Catalog

The table and detailed specifications below catalog real-world open APIs evaluated for direct browser invocation, CORS compliance, and deterministic fallback behavior.

### 2.1 Thematic Catalog Matrix

| # | Theme | Resource Name | Endpoint / Protocol | Auth | CORS | Update Cadence | Primary Payload Format |
|---|---|---|---|---|---|---|---|
| 1.1 | **Space & Satellites** | Where The ISS At | `https://api.wheretheiss.at/v1/satellites/25544` | None | `*` | 3s - 5s | JSON (lat, lon, alt, vel, footprint) |
| 1.2 | **Space & Satellites** | CelesTrak TLE & GP | `https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=json` | None | Restricted / Timeout | 12h - 24h | JSON / Plain TLE (Keplerian orbital elements) |
| 2.1 | **Aviation & ADS-B** | OpenSky Network | `https://opensky-network.org/api/states/all` | None (Anon / Free) | Origin Restricted | 10s - 30s | JSON array of 17 flight state vectors |
| 2.2 | **Aviation & ADS-B** | Airplanes.live | `https://api.airplanes.live/v2/mil` | None (Requires App Header) | Restricted | 10s - 20s | JSON array of tactical aircraft |
| 3.1 | **Maritime & AIS** | Digitraffic Marine AIS | `https://meri.digitraffic.fi/api/ais/v1/locations` | None | `*` | 15s - 60s | GeoJSON FeatureCollection (vessels, SOG, COG) |
| 3.2 | **Maritime & AIS** | AISStream.io | `wss://stream.aisstream.io/v0/stream` | Free API Key | WebSocket | Real-time | JSON over WebSocket (AIS Types 1, 2, 3, 5) |
| 4.1 | **Geosphere & Seismic** | USGS Earthquake Hazards | `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson` | None | `*` | 60s | GeoJSON FeatureCollection (mag, depth, alert) |
| 4.2 | **Geosphere & Seismic** | EMSC FDSNWS | `https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=50` | None | `*` | 60s | GeoJSON FeatureCollection (European/Global events) |
| 5.1 | **Weather & Hazards** | NASA EONET v3 | `https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=60` | None | `*` | 5m - 15m | GeoJSON FeatureCollection (wildfires, storms, volcanoes) |
| 5.2 | **Weather & Hazards** | Open-Meteo Forecast | `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=...` | None | `*` | 60s - 5m | JSON (temp, wind, pressure, weather code) |
| 5.3 | **Weather & Hazards** | NOAA NWS Alerts | `https://api.weather.gov/alerts/active` | User-Agent | `*` | 60s - 120s | GeoJSON FeatureCollection (severe weather warnings) |
| 6.1 | **Space Weather** | NOAA SWPC K-Index | `https://services.swpc.noaa.gov/json/planetary_k_index_1m.json` | None | `*` | 60s | JSON array (Kp index, estimated Kp, timestamp) |
| 6.2 | **Space Weather** | NOAA Solar Wind Speed | `https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json` | None | `*` | 60s | JSON array (proton_speed km/s, time_tag) |
| 6.3 | **Space Weather** | NOAA Solar Flare Probs | `https://services.swpc.noaa.gov/json/solar_probabilities.json` | None | `*` | 5m | JSON array (C-class, M-class, X-class 1-day probs) |
| 7.1 | **Geopolitical / Signals** | Hacker News Firebase | `https://hacker-news.firebaseio.com/v0/topstories.json` | None | `*` | 30s - 60s | JSON array of IDs + item detail endpoints |
| 7.2 | **Geopolitical / Signals** | GDELT 2.0 Doc API | `https://api.gdeltproject.org/api/v2/doc/doc?query=...&mode=artlist` | None | Restricted / Rate-limited | 60s | JSON array of OSINT international news articles |
| 8.1 | **Earth Observation** | NASA GIBS WMTS | `https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi` | None | `*` | Daily | XML capabilities + JPEG/PNG raster map tiles |
| 8.2 | **Earth Observation** | AWS Element84 STAC | `https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items` | None | `*` | On demand | STAC GeoJSON (Sentinel-2 L2A surface reflectance) |
| 8.3 | **Earth Observation** | ESRI World Imagery | `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}` | None | `*` | Static | 256x256 JPEG satellite surface tiles |

---

### 2.2 Deep Resource Specifications & Fallback Strategies

#### Theme 1: Space & Satellites
1. **Where The ISS At**:
   - *Endpoint*: `https://api.wheretheiss.at/v1/satellites/25544`
   - *Data Schema*: `{"name":"iss","id":25544,"latitude":-43.38,"longitude":-109.77,"altitude":436.87,"velocity":27576.22,"visibility":"daylight"}`
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Procedural circular orbital forward propagator at 51.64° inclination and 420 km altitude, producing continuous coordinates in the absence of internet connectivity.
2. **CelesTrak Keplerian Ephemeris**:
   - *Endpoint*: `https://celestrak.org/NORAD/elements/gp.php?CATNR=40697&FORMAT=json` (Sentinel-2A)
   - *Data Schema*: Ephemeris containing Mean Motion, Eccentricity, Inclination, RAAN, Arg of Perigee.
   - *CORS*: Cloud IP throttled.
   - *Fallback Mechanism*: Bundled orbital dictionary in `frontend/src/lib/satelliteOrbit.js` computing real-time Cartesian 3D coordinates based on Greenwich Mean Sidereal Time (GMST).

#### Theme 2: Aviation & ADS-B
1. **OpenSky Network Live Flight Vectors**:
   - *Endpoint*: `https://opensky-network.org/api/states/all`
   - *Data Schema*: Arrays of `[icao24, callsign, origin_country, time_position, last_contact, longitude, latitude, baro_altitude, on_ground, velocity, true_track, vertical_rate]`.
   - *CORS*: Restricted to first-party origins.
   - *Fallback Mechanism*: Great-circle flight vector generator simulating major international corridors (Transatlantic JFK-LHR, Transpacific LAX-NRT, Eurasian DXB-SIN) with realistic cruising altitudes (32,000–41,000 ft) and speeds (480–540 knots).

#### Theme 3: Maritime & AIS
1. **Digitraffic Marine AIS**:
   - *Endpoint*: `https://meri.digitraffic.fi/api/ais/v1/locations` (sent with `Accept-Encoding: gzip`)
   - *Data Schema*: GeoJSON FeatureCollection of marine vessels with MMSI, speed over ground (SOG), course over ground (COG), and true heading.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Kinematic dead-reckoning engine (`frontend/src/lib/maritimeData.js`) simulating container ships, LNG tankers, and bulk carriers across the 9 strategic maritime chokepoints (Malacca, Suez, Panama, Hormuz, Bab-el-Mandeb, Gibraltar, Dover, Cape of Good Hope, Bosphorus).

#### Theme 4: Geosphere & Seismic
1. **USGS Earthquake Hazards Program**:
   - *Endpoint*: `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson`
   - *Data Schema*: GeoJSON FeatureCollection with magnitude, depth (km), event time, alert level, and tsunami warning flag.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Historical Gutenberg-Richter tremor synthesizer generating realistic Pacific Ring of Fire events (M2.0–M6.5) along convergent tectonic margins.

#### Theme 5: Weather & Natural Hazards
1. **NASA EONET v3**:
   - *Endpoint*: `https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=60`
   - *Data Schema*: GeoJSON FeatureCollection categorizing active wildfires, severe storms, volcanic eruptions, and sea ice events.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Procedural disaster clustering generating active wildfire and storm coordinates across high-incidence zones.
2. **Open-Meteo Atmospheric Forecast**:
   - *Endpoint*: `https://api.open-meteo.com/v1/forecast`
   - *Data Schema*: JSON object with surface temperature, relative humidity, wind speed/direction, and surface barometric pressure.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Diurnal barometric pressure and temperature model indexed to solar zenith angle and latitude.

#### Theme 6: Space Weather & Solar
1. **NOAA SWPC Planetary K-Index & Solar Wind**:
   - *Endpoint*: `https://services.swpc.noaa.gov/json/planetary_k_index_1m.json`
   - *Data Schema*: Array of 1-minute cadence geomagnetic disturbance observations (Kp index 0–9).
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Synthetic solar storm fluctuation model generating Kp readings (Kp 1–5) and solar wind speeds (350–650 km/s).

#### Theme 7: Geopolitical & Signals
1. **Hacker News Firebase Live Stream**:
   - *Endpoint*: `https://hacker-news.firebaseio.com/v0/topstories.json` + `https://hacker-news.firebaseio.com/v0/item/{id}.json`
   - *Data Schema*: Real-time story headlines, URLs, scores, and timestamps.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Pre-cached situational intelligence headlines focusing on aerospace, telecom, and critical infrastructure.

#### Theme 8: Earth Observation & Imagery
1. **NASA GIBS & ESRI World Imagery**:
   - *Endpoints*: NASA GIBS WMTS tiles and ESRI World Imagery XYZ tiles (`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}`).
   - *Data Schema*: Standard 256x256 spherical mercator JPEG tiles.
   - *CORS*: Full wildcard `*`.
   - *Fallback Mechanism*: Offline 4K NASA Blue Marble spherical surface texture bundled at `frontend/src/assets/earth-blue-marble.jpg`.

---

## 3. Thematic Taxonomy & Default Theme Specification

### 3.1 Taxonomy Hierarchy

The platform defines **9 Monitoring Themes**:

```
[all-source-composite] (DEFAULT THEME - ALL ACTIVE SOURCES ENABLED)
  ├── [theme-space]        (Space & Satellites)
  ├── [theme-aviation]     (Aviation & ADS-B)
  ├── [theme-maritime]     (Maritime & AIS Shipping)
  ├── [theme-seismic]      (Geosphere & Earthquakes)
  ├── [theme-hazards]      (Weather & Natural Hazards)
  ├── [theme-spaceweather] (Space Weather & Solar Activity)
  ├── [theme-signals]      (Geopolitical & OSINT Signals)
  └── [theme-earthobs]     (Earth Observation & Remote Sensing)
```

### 3.2 The Default Theme (`all-source-composite`)
- **Theme ID**: `all-source-composite`
- **Name**: `Default Theme (All-Source Composite)`
- **Badge**: `COMPOSITE`
- **Description**: Comprehensive planetary situational awareness feed combining active satellite constellations, ISS tracking, flight corridors, maritime shipping, seismic events, natural hazard warnings, space weather alerts, and geopolitical signals.
- **Initial State**: All 10 core monitoring resources are active upon application boot.

### 3.3 Granular On/Off Toggle Architecture
The system provides dual-tier toggle controls:
1. **Theme-Level Master Switch**:
   - Enabling a theme activates all member resources that are marked as active in user preferences.
   - Disabling a theme invokes immediate termination on all underlying resource streams: in-flight HTTP requests abort, polling timers clear, and 3D visual markers unmount.
2. **Resource-Level Granular Switch**:
   - Each individual API resource within a theme features an independent toggle button in the `ResourceControlsDrawer` HUD.
   - Toggling off an individual resource stops only that specific stream, preserving remaining feeds within the theme.

---

## 4. Client-Side Load Balancing & Resource Management Strategy

```
+---------------------------------------------------------------------------------------+
|                                CLIENT-SIDE LOAD BALANCER                              |
+---------------------------------------------------------------------------------------+
|                                                                                       |
|   1. StreamLifecycleManager                                                           |
|      - StreamResource instances (HTTP_POLL, WEBSOCKET, EVENT_SOURCE)                  |
|      - AbortController signal binding                                                 |
|      - Dynamic setTimeout with exponential backoff & jitter                           |
|                                                                                       |
|   2. Memory Safety: FIFORingBuffer                                                    |
|      - Enforces strict capacity limits (50 items) on live telemetry feeds             |
|      - Eliminates progressive heap growth in long sessions                            |
|                                                                                       |
|   3. Page Visibility & Idle Throttling                                                |
|      - document.visibilityState === 'hidden' -> pauseAll()                            |
|      - document.visibilityState === 'visible' -> resumeAll() (staggered 150ms delays) |
|                                                                                       |
|   4. 3D Earth Horizon Occlusion Culling                                               |
|      - Surface points: P · C >= 1.0 (with 0.98 tolerance)                             |
|      - Elevated objects: Ray-sphere intersection check                                |
|      - Bypasses useFrame trig, damping, and HTML overlay render                       |
|                                                                                       |
+---------------------------------------------------------------------------------------+
```

### 4.1 In-Flight Request Cancellation (`AbortController`)
Every network transaction is governed by a dedicated `AbortController`. When a resource is toggled OFF, paused, or replaced:
```javascript
if (this.abortController) {
  this.abortController.abort('RESOURCE_STOPPED_OR_PAUSED');
  this.abortController = null;
}
```
Browsers immediately discard the underlying TCP/HTTP socket transaction, freeing browser connection pools and reducing mobile bandwidth consumption.

### 4.2 Bounded Memory Allocation (`FIFORingBuffer`)
High-frequency streams (such as seismic tremor alerts, flight positions, and telemetry logs) must not accumulate indefinitely in JavaScript memory. The `FIFORingBuffer` enforces fixed maximum capacities ($N \le 50$ items) using bounded unshift and length truncation, maintaining constant memory overhead $\mathcal{O}(1)$.

### 4.3 Page Visibility & Staggered Resumption
When the browser tab is hidden (`document.visibilityState === 'hidden'`), polling timers and animation passes are suspended. When the tab becomes visible again, feeds resume with staggered 150ms offsets:
$$\Delta t_k = k \times 150\,\text{ms}$$
This prevents network connection thundering herds and browser event-loop freezing upon wake.

### 4.4 Closed-Form 3D Earth Horizon Occlusion Math

In a 3D unit-sphere coordinate system ($R = 1.0$) centered at origin $\mathbf{O} = (0, 0, 0)$ with camera at $\mathbf{C}$:

1. **Surface Points ($\|\mathbf{P}\| \approx 1$)**:
   - The line of sight from camera $\mathbf{C}$ to surface point $\mathbf{P}$ is tangent to the sphere when:
     $$\cos(\angle P O C) = \frac{1}{\|\mathbf{C}\|}$$
   - Since $\mathbf{P} \cdot \mathbf{C} = \|\mathbf{P}\| \|\mathbf{C}\| \cos(\angle P O C) \approx \|\mathbf{C}\| \cos(\angle P O C)$, the condition for visibility simplifies to:
     $$\mathbf{P} \cdot \mathbf{C} \ge 1.0$$
   - Applying a minor safety threshold of $0.98$ prevents edge clipping and pop-in at the planetary limb.
   - Any point with $\mathbf{P} \cdot \mathbf{C} < 0.98$ is physically blocked by the Earth's bulk and is culled from rendering.

2. **Elevated Orbital Objects ($\|\mathbf{S}\| > 1$)**:
   - If $\mathbf{S} \cdot \mathbf{C} \ge 0$, the object is located in the front hemisphere and is visible.
   - For objects with $\mathbf{S} \cdot \mathbf{C} < 0$, a ray-sphere intersection test determines if the segment $\mathbf{C} \to \mathbf{S}$ penetrates the unit sphere $R = 1$. The closest approach parameter $t$ along the ray $\mathbf{C} + t(\mathbf{S} - \mathbf{C})$ is:
     $$t = -\frac{\mathbf{C} \cdot (\mathbf{S} - \mathbf{C})}{\|\mathbf{S} - \mathbf{C}\|^2}$$
   - If $0 < t < 1$, the perpendicular distance squared from origin to ray is:
     $$d_\perp^2 = \|\mathbf{C}\|^2 - t^2 \|\mathbf{S} - \mathbf{C}\|^2$$
   - The satellite is occluded if and only if $d_\perp^2 < R^2 = 1.0$.

---

## 5. Verification & Testing Strategy

Verification of the architectural implementation follows three complementary layers:
1. **Automated Programmatic Test Suite (`frontend/scripts/test-resource-manager.mjs`)**:
   - Validates resource startup and timer registration.
   - Validates AbortController cancellation upon stopping or toggling OFF.
   - Validates tab visibility suspension and staggered resumption.
   - Validates FIFO ring buffer capacity bounds.
   - Validates horizon occlusion math with exact geometric test vectors.
2. **Frontend Production Build Compilation (`npm --prefix frontend run build`)**:
   - Verifies ES2020 compilation, chunk bundling, and JSX/CSS syntax integrity.
3. **Python Analytical Test Discovery (`python -m unittest discover tests`)**:
   - Confirms zero regressions across benchmark metrics, Keplerian orbits, and spatial math.
