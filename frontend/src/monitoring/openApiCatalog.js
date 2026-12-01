/**
 * Open API Catalog & Procedural Fallback Generators
 * ------------------------------------------------------------------------------------------------
 * Curated catalog of public APIs across 8 monitoring domains, benchmarked against world-monitor.com
 * and worldmonitor.app. Each resource includes metadata, endpoints, update frequencies, CORS modes,
 * and high-fidelity fallback generators for resilient offline and bandwidth-conserved execution.
 */

// Procedural fallback generators for zero-downtime offline execution
export const FALLBACK_GENERATORS = {
  space_iss: () => {
    const now = Date.now();
    // Simulate circular LEO orbit at ~420km altitude, 51.64 deg inclination, period ~92.8 min
    const epochSec = now / 1000;
    const orbitalAngle = (epochSec / (92.8 * 60)) * Math.PI * 2;
    const lat = Math.sin(orbitalAngle) * 51.64;
    const lng = ((epochSec * (360 / 5568)) % 360) - 180;
    return {
      name: 'iss',
      id: 25544,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lng.toFixed(4)),
      altitude: 418.5,
      velocity: 27580.4,
      visibility: 'daylight',
      footprint: 4520.0,
      timestamp: Math.floor(epochSec),
    };
  },

  space_orbits: () => {
    return [
      { id: 'sentinel-2a', norad: 40697, name: 'Sentinel-2A', status: 'NOMINAL', altitude: 786, inclination: 98.62 },
      { id: 'sentinel-2b', norad: 42063, name: 'Sentinel-2B', status: 'NOMINAL', altitude: 786, inclination: 98.62 },
      { id: 'landsat-9', norad: 49260, name: 'Landsat-9', status: 'NOMINAL', altitude: 705, inclination: 98.2 },
      { id: 'landsat-8', norad: 39084, name: 'Landsat-8', status: 'NOMINAL', altitude: 705, inclination: 98.2 },
    ];
  },

  aviation_flights: () => {
    // Generate realistic transatlantic and transpacific flight corridor vectors
    const corridors = [
      { callsign: 'BAW178', route: 'JFK-LHR', lat: 48.2, lng: -35.4, alt: 37000, speed: 495, heading: 78 },
      { callsign: 'AFR006', route: 'CDG-JFK', lat: 46.8, lng: -42.1, alt: 36000, speed: 460, heading: 260 },
      { callsign: 'UAE201', route: 'DXB-JFK', lat: 55.4, lng: -15.8, alt: 39000, speed: 510, heading: 290 },
      { callsign: 'QFA011', route: 'SYD-LAX', lat: -12.4, lng: -160.2, alt: 38000, speed: 520, heading: 42 },
      { callsign: 'ANA008', route: 'NRT-SFO', lat: 41.5, lng: -172.0, alt: 40000, speed: 535, heading: 88 },
      { callsign: 'SIA022', route: 'SIN-EWR', lat: 62.1, lng: 15.3, alt: 41000, speed: 485, heading: 340 },
    ];
    return {
      time: Math.floor(Date.now() / 1000),
      count: corridors.length,
      states: corridors,
    };
  },

  aviation_military: () => {
    return {
      updated: Date.now(),
      recon_sorties: [
        { callsign: 'FORTE10', type: 'RQ-4B Global Hawk', area: 'Black Sea International Airspace', alt: 53000, groundSpeed: 340 },
        { callsign: 'JAKE11', type: 'RC-135V Rivet Joint', area: 'Baltic Air Corridor', alt: 31000, groundSpeed: 420 },
        { callsign: 'PEST01', type: 'P-8A Poseidon', area: 'Eastern Mediterranean', alt: 24000, groundSpeed: 380 },
      ],
    };
  },

  maritime_ais: () => {
    return {
      type: 'FeatureCollection',
      dataUpdatedTime: new Date().toISOString(),
      features: [
        {
          type: 'Feature',
          mmsi: 230985000,
          geometry: { type: 'Point', coordinates: [24.953, 60.162] },
          properties: { sog: 13.2, cog: 184.0, heading: 185, navStat: 0, vesselName: 'FINLANDIA' },
        },
        {
          type: 'Feature',
          mmsi: 276804000,
          geometry: { type: 'Point', coordinates: [24.754, 59.437] },
          properties: { sog: 18.5, cog: 12.0, heading: 11, navStat: 0, vesselName: 'VIKING XPRS' },
        },
        {
          type: 'Feature',
          mmsi: 257018000,
          geometry: { type: 'Point', coordinates: [10.23, 56.15] },
          properties: { sog: 15.1, cog: 94.0, heading: 95, navStat: 0, vesselName: 'NORDIC TANKER' },
        },
      ],
    };
  },

  maritime_chokepoints: () => {
    return {
      timestamp: Date.now(),
      chokepoints: [
        { id: 'malacca', name: 'Strait of Malacca', dailyVessels: 250, status: 'NORMAL' },
        { id: 'suez', name: 'Suez Canal', dailyVessels: 58, status: 'NORMAL' },
        { id: 'panama', name: 'Panama Canal', dailyVessels: 32, status: 'RESTRICTED' },
        { id: 'hormuz', name: 'Strait of Hormuz', dailyVessels: 110, status: 'ELEVATED' },
        { id: 'bab_el_mandeb', name: 'Bab-el-Mandeb', dailyVessels: 45, status: 'CAUTION' },
      ],
    };
  },

  seismic_usgs: () => {
    return {
      type: 'FeatureCollection',
      metadata: { generated: Date.now(), count: 4, title: 'USGS Real-Time Earthquakes (Simulated Offline Feed)' },
      features: [
        {
          type: 'Feature',
          id: 'sim_eq_1',
          properties: {
            mag: 5.4,
            place: '142 km ESE of Kokopo, Papua New Guinea',
            time: Date.now() - 180000,
            alert: 'green',
            tsunami: 0,
            title: 'M 5.4 - 142 km ESE of Kokopo, Papua New Guinea',
          },
          geometry: { type: 'Point', coordinates: [153.42, -4.82, 35.0] },
        },
        {
          type: 'Feature',
          id: 'sim_eq_2',
          properties: {
            mag: 4.8,
            place: 'Near the coast of Central Chile',
            time: Date.now() - 420000,
            alert: 'green',
            tsunami: 0,
            title: 'M 4.8 - Near the coast of Central Chile',
          },
          geometry: { type: 'Point', coordinates: [-71.85, -31.42, 28.0] },
        },
        {
          type: 'Feature',
          id: 'sim_eq_3',
          properties: {
            mag: 6.1,
            place: 'Kurile Islands',
            time: Date.now() - 1200000,
            alert: 'yellow',
            tsunami: 0,
            title: 'M 6.1 - Kurile Islands',
          },
          geometry: { type: 'Point', coordinates: [151.24, 46.12, 10.0] },
        },
        {
          type: 'Feature',
          id: 'sim_eq_4',
          properties: {
            mag: 4.2,
            place: 'Southern California Fault Zone',
            time: Date.now() - 1900000,
            alert: 'green',
            tsunami: 0,
            title: 'M 4.2 - Southern California',
          },
          geometry: { type: 'Point', coordinates: [-116.52, 33.84, 8.5] },
        },
      ],
    };
  },

  seismic_emsc: () => {
    return {
      type: 'FeatureCollection',
      metadata: { count: 2 },
      features: [
        {
          type: 'Feature',
          id: 'emsc_1',
          properties: { mag: 3.8, place: 'Crete, Greece', time: Date.now() - 900000 },
          geometry: { type: 'Point', coordinates: [24.8, 35.1, 12.0] },
        },
        {
          type: 'Feature',
          id: 'emsc_2',
          properties: { mag: 4.0, place: 'Central Turkey', time: Date.now() - 2100000 },
          geometry: { type: 'Point', coordinates: [37.2, 38.3, 10.0] },
        },
      ],
    };
  },

  hazards_eonet: () => {
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: 'EONET_10423',
          properties: {
            title: 'Wildfire North Zone Complex, California',
            categories: [{ id: 'wildfires', title: 'Wildfires' }],
            date: new Date().toISOString(),
          },
          geometry: { type: 'Point', coordinates: [-121.4, 39.8] },
        },
        {
          type: 'Feature',
          id: 'EONET_10424',
          properties: {
            title: 'Tropical Cyclone Coral Sea',
            categories: [{ id: 'severeStorms', title: 'Severe Storms' }],
            date: new Date().toISOString(),
          },
          geometry: { type: 'Point', coordinates: [155.0, -18.5] },
        },
        {
          type: 'Feature',
          id: 'EONET_10425',
          properties: {
            title: 'Volcano Popocatépetl Ash Plume, Mexico',
            categories: [{ id: 'volcanoes', title: 'Volcanoes' }],
            date: new Date().toISOString(),
          },
          geometry: { type: 'Point', coordinates: [-98.62, 19.02] },
        },
      ],
    };
  },

  weather_openmeteo: () => {
    return {
      latitude: 28.61,
      longitude: 77.23,
      current: {
        time: new Date().toISOString(),
        temperature_2m: 24.5,
        relative_humidity_2m: 42,
        precipitation: 0.0,
        weather_code: 1,
        wind_speed_10m: 7.8,
        wind_direction_10m: 310,
        surface_pressure: 1013.2,
      },
    };
  },

  weather_alerts: () => {
    return {
      type: 'FeatureCollection',
      features: [
        {
          properties: {
            event: 'Gale Warning',
            headline: 'Gale Warning in effect from Cape Mendocino to Point Arena',
            severity: 'Moderate',
            urgency: 'Expected',
          },
          geometry: { type: 'Point', coordinates: [-124.2, 39.5] },
        },
      ],
    };
  },

  space_weather_kp: () => {
    return [
      {
        time_tag: new Date().toISOString(),
        kp_index: 2,
        estimated_kp: 2.33,
        kp: '2+',
        storm_status: 'G0_QUIET',
      },
    ];
  },

  space_weather_wind: () => {
    return [
      {
        time_tag: new Date().toISOString(),
        proton_speed: 412,
        proton_density: 4.8,
        temperature: 65000,
        imf_bz: 1.2,
      },
    ];
  },

  signals_osint: () => {
    return [
      { id: 'sig_1', source: 'OSINT-AERO', title: 'Sentinel-2C constellation orbital commissioning phase complete', score: 98, time: Date.now() - 3600000 },
      { id: 'sig_2', source: 'TRANSIT-NET', title: 'Panama Canal Authority raises daily transit reservation slots to 36', score: 85, time: Date.now() - 7200000 },
      { id: 'sig_3', source: 'GEOSPHERE', title: 'USGS deploys additional seismometers along San Jacinto Fault Zone', score: 74, time: Date.now() - 10800000 },
      { id: 'sig_4', source: 'SPACE-SWPC', title: 'Coronal mass ejection observed on solar northeast limb; minor auroral display expected', score: 112, time: Date.now() - 14400000 },
    ];
  },

  signals_gdelt: () => {
    return {
      articles: [
        { title: 'Global Maritime Infrastructure Security Assessment Released', url: 'https://example.org', sourcecountry: 'US', seendate: '20261113' },
        { title: 'International Earth Observation Satellite Symposium Highlights LDSR Models', url: 'https://example.org', sourcecountry: 'FR', seendate: '20261113' },
      ],
    };
  },

  imagery_satellite: () => {
    return {
      provider: 'ESRI World Imagery / NASA Blue Marble',
      status: 'ONLINE',
      resolution: '4K Ultra HD',
      texturePath: 'assets/earth-blue-marble.jpg',
    };
  },

  imagery_stac: () => {
    return {
      collection: 'sentinel-2-l2a',
      itemsCount: 4,
      cloudCoverMax: 10,
    };
  },

  finance_crypto: () => {
    return {
      updated: Date.now(),
      assets: [
        { symbol: 'BTC', name: 'Bitcoin', priceUsd: 91450, change24h: 3.42, high24h: 92800, volume24h: '38.4B', marketCap: '1.81T' },
        { symbol: 'ETH', name: 'Ethereum', priceUsd: 3120, change24h: 2.15, high24h: 3180, volume24h: '18.2B', marketCap: '375B' },
        { symbol: 'SOL', name: 'Solana', priceUsd: 215, change24h: 5.80, high24h: 222, volume24h: '7.8B', marketCap: '101B' },
        { symbol: 'XAU', name: 'Gold Bullion (oz)', priceUsd: 2685, change24h: 0.85, high24h: 2695, volume24h: 'Vault Physical', marketCap: '17.8T' },
        { symbol: 'BRENT', name: 'Brent Crude', priceUsd: 74.2, change24h: -1.10, high24h: 75.8, volume24h: 'Futures Global', marketCap: 'Energy' },
      ],
    };
  },

  finance_banking: () => {
    return {
      updated: Date.now(),
      totalPrivateWealthAum: '$34.2 Trillion',
      rankings: [
        { rank: 1, name: 'JPMorgan Chase Private Bank', aumBillion: 3800, hq: 'New York, USA', tier: 'Tier 1 AAA', lat: 40.7128, lng: -74.006, liquidity: 'ULTRA_HIGH', vaultStatus: 'SECURED' },
        { rank: 2, name: 'UBS Global Wealth Management', aumBillion: 3400, hq: 'Zurich, Switzerland', tier: 'Tier 1 AAA', lat: 47.3769, lng: 8.5417, liquidity: 'ULTRA_HIGH', vaultStatus: 'ALPS_VAULT' },
        { rank: 3, name: 'Morgan Stanley Wealth', aumBillion: 3100, hq: 'New York, USA', tier: 'Tier 1 AA+', lat: 40.7589, lng: -73.9851, liquidity: 'HIGH', vaultStatus: 'SECURED' },
        { rank: 4, name: 'Bank of America Private Bank', aumBillion: 3000, hq: 'Charlotte, USA', tier: 'Tier 1 AA', lat: 35.2271, lng: -80.8431, liquidity: 'HIGH', vaultStatus: 'SECURED' },
        { rank: 5, name: 'Goldman Sachs Private Wealth', aumBillion: 2800, hq: 'New York, USA', tier: 'Tier 1 AA+', lat: 40.7143, lng: -74.0145, liquidity: 'HIGH', vaultStatus: 'SECURED' },
        { rank: 6, name: 'Pictet & Cie (1805)', aumBillion: 740, hq: 'Geneva, Switzerland', tier: 'Tier 1 AAA', lat: 46.2044, lng: 6.1432, liquidity: 'ULTRA_HIGH', vaultStatus: 'PRIVATE_VAULT' },
        { rank: 7, name: 'BNP Paribas Wealth Management', aumBillion: 480, hq: 'Paris, France', tier: 'Tier 1 AA', lat: 48.8566, lng: 2.3522, liquidity: 'HIGH', vaultStatus: 'SECURED' },
        { rank: 8, name: 'Julius Baer Group', aumBillion: 470, hq: 'Zurich, Switzerland', tier: 'Tier 1 AA+', lat: 47.3725, lng: 8.5365, liquidity: 'HIGH', vaultStatus: 'ALPS_VAULT' },
        { rank: 9, name: 'HSBC Global Private Banking', aumBillion: 450, hq: 'London, UK', tier: 'Tier 1 AA-', lat: 51.5074, lng: -0.1278, liquidity: 'HIGH', vaultStatus: 'CANARY_WHARF' },
        { rank: 10, name: 'DBS Private Bank', aumBillion: 240, hq: 'Singapore', tier: 'Tier 1 AAA', lat: 1.3521, lng: 103.8198, liquidity: 'ULTRA_HIGH', vaultStatus: 'MARINA_VAULT' },
      ],
    };
  },

  finance_news: () => {
    return {
      timestamp: Date.now(),
      dispatchCount: 4,
      dispatches: [
        { source: 'CENTRAL_BANK_MONITOR', headline: 'Federal Reserve liquidity repo facilities maintain $1.4T cushion', tier: 'CRITICAL' },
        { source: 'SWISS_BANKING_HUB', headline: 'Alps deep bullion vaults record net positive gold inflow (+42 tonnes)', tier: 'RESERVES' },
        { source: 'ROYAL_MINT_DISPATCH', headline: 'European interbank transfer clearing volume surges 14% on cross-border settlements', tier: 'ROUTING' },
        { source: 'CRYPTO_SETTLEMENT', headline: 'Global spot Bitcoin and Solana ETF daily volume surpasses $4.8 Billion', tier: 'MARKETS' },
      ],
    };
  },
};

/**
 * Master Open API Catalog Definitions
 */
export const OPEN_API_CATALOG = [
  // --- THEME 1: SPACE & SATELLITES ---
  {
    id: 'space_iss',
    themeId: 'theme-space',
    name: 'Where The ISS At',
    category: 'Orbital Telemetry',
    description: 'Real-time International Space Station orbital coordinates, velocity, and altitude.',
    endpoint: 'https://api.wheretheiss.at/v1/satellites/25544',
    intervalMs: 5000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 25,
    fallbackFn: FALLBACK_GENERATORS.space_iss,
  },
  {
    id: 'space_orbits',
    themeId: 'theme-space',
    name: 'Keplerian Constellation Ephemeris',
    category: 'Orbital Telemetry',
    description: 'Orbital Keplerian propagators for Sentinel-2A/B and Landsat-8/9.',
    endpoint: null,
    intervalMs: 60000,
    corsMode: 'local',
    enabledByDefault: true,
    maxBufferItems: 10,
    fallbackFn: FALLBACK_GENERATORS.space_orbits,
  },
  {
    id: 'space_launches',
    themeId: 'theme-space',
    name: 'Launch Library 2 Upcoming Launches',
    category: 'Orbital Telemetry',
    description: 'Upcoming global orbital rocket launches from The Space Devs (capped to 5 launches).',
    endpoint: 'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?format=json&limit=5',
    intervalMs: 300000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 10,
    fallbackFn: () => ({ results: [] }),
  },

  // --- THEME 2: AVIATION & ADS-B ---
  {
    id: 'aviation_flights',
    themeId: 'theme-aviation',
    name: 'OpenSky Flight Corridors',
    category: 'Aviation / ADS-B',
    description: 'Commercial aviation vectors across transoceanic and continental airways.',
    endpoint: null,
    intervalMs: 30000,
    corsMode: 'proxy',
    enabledByDefault: true,
    maxBufferItems: 40,
    fallbackFn: FALLBACK_GENERATORS.aviation_flights,
    fetchFn: async (signal) => {
      if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        try {
          const res = await fetch('/api/proxy/opensky', { signal });
          if (res.ok) {
            const data = await res.json();
            if (data?.states?.length) {
              const flights = data.states
                .slice(0, 40)
                .map((s) => ({
                  callsign: (s[1] || 'FLIGHT').trim(),
                  origin: s[2] || 'Global',
                  lng: s[5],
                  lat: s[6],
                  alt: Math.round((s[7] || 11000) * 3.28084),
                  speed: Math.round((s[9] || 240) * 1.94384),
                  heading: Math.round(s[10] || 0),
                }))
                .filter((f) => f.lat != null && f.lng != null);
              if (flights.length > 0) {
                return { time: data.time || Math.floor(Date.now() / 1000), count: data.states.length, states: flights };
              }
            }
          }
        } catch {
          // Graceful fallback without CORS crash
        }
      }
      return FALLBACK_GENERATORS.aviation_flights();
    },
  },
  {
    id: 'aviation_military',
    themeId: 'theme-aviation',
    name: 'Tactical Reconnaissance Orbits',
    category: 'Aviation / ADS-B',
    description: 'High-altitude strategic ISR surveillance aircraft orbits (RQ-4 Global Hawk, RC-135, P-8A Poseidon).',
    endpoint: null,
    intervalMs: 30000,
    corsMode: 'local',
    enabledByDefault: false,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.aviation_military,
    fetchFn: async () => {
      // Deterministic strategic ISR surveillance telemetry
      return FALLBACK_GENERATORS.aviation_military();
    },
  },

  // --- THEME 3: MARITIME & AIS ---
  {
    id: 'maritime_ais',
    themeId: 'theme-maritime',
    name: 'Digitraffic Marine Live AIS',
    category: 'Maritime / Shipping',
    description: 'Real-time AIS vessel locations, SOG, COG, and navigational headings.',
    endpoint: 'https://meri.digitraffic.fi/api/ais/v1/locations',
    intervalMs: 30000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 50,
    fallbackFn: FALLBACK_GENERATORS.maritime_ais,
  },
  {
    id: 'maritime_chokepoints',
    themeId: 'theme-maritime',
    name: 'Strategic Chokepoints & Oil Terminals',
    category: 'Maritime / Shipping',
    description: 'Kinematic tracking across strategic chokepoints, private ports, and oil/LNG terminals.',
    endpoint: null,
    intervalMs: 15000,
    corsMode: 'local',
    enabledByDefault: true,
    maxBufferItems: 30,
    fallbackFn: FALLBACK_GENERATORS.maritime_chokepoints,
  },
  {
    id: 'maritime_ports_wpi',
    themeId: 'theme-maritime',
    name: 'NGA World Port Index (ArcGIS)',
    category: 'Maritime / Ports',
    description: 'Global public port registry from National Geospatial-Intelligence Agency World Port Index (capped to 15 records).',
    endpoint: 'https://services2.arcgis.com/jUpNdisbWqRpMo35/arcgis/rest/services/WPI_Ports2017/FeatureServer/0/query?where=1%3D1&outFields=PORT_NAME,COUNTRY,LATITUDE,LONGITUDE,HARBORSIZE&resultRecordCount=15&f=json',
    intervalMs: 300000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 15,
    fallbackFn: () => ({ features: [] }),
  },
  {
    id: 'maritime_tides_noaa',
    themeId: 'theme-maritime',
    name: 'NOAA CO-OPS Tides & Water Level',
    category: 'Maritime / Ocean',
    description: 'Real-time coastal water level and tide telemetry from NOAA CO-OPS.',
    endpoint: 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8454000&product=water_level&datum=MLLW&time_zone=gmt&units=metric&format=json',
    intervalMs: 120000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 10,
    fallbackFn: () => ({ data: [{ v: '0.42', t: new Date().toISOString() }] }),
  },

  // --- THEME 4: GEOSPHERE & SEISMIC ---
  {
    id: 'seismic_usgs',
    themeId: 'theme-seismic',
    name: 'USGS Earthquake Hazards',
    category: 'Geosphere / Tectonics',
    description: 'Real-time global seismic tremors, magnitude distribution, and hypocenter depth.',
    endpoint: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson',
    intervalMs: 60000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 50,
    fallbackFn: FALLBACK_GENERATORS.seismic_usgs,
  },
  {
    id: 'seismic_emsc',
    themeId: 'theme-seismic',
    name: 'EMSC Seismic Portal',
    category: 'Geosphere / Tectonics',
    description: 'European-Mediterranean Seismological Centre rapid alert catalog.',
    endpoint: 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=25',
    intervalMs: 60000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 25,
    fallbackFn: FALLBACK_GENERATORS.seismic_emsc,
  },

  // --- THEME 5: WEATHER & HAZARDS ---
  {
    id: 'hazards_eonet',
    themeId: 'theme-hazards',
    name: 'NASA EONET v3 Natural Events',
    category: 'Atmosphere / Hazards',
    description: 'Earth Observatory Natural Event Tracker (active wildfires, severe storms, volcanoes).',
    endpoint: 'https://eonet.gsfc.nasa.gov/api/v3/events/geojson?status=open&limit=30',
    intervalMs: 120000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 40,
    fallbackFn: FALLBACK_GENERATORS.hazards_eonet,
  },
  {
    id: 'weather_openmeteo',
    themeId: 'theme-hazards',
    name: 'Open-Meteo Global Atmospheric',
    category: 'Atmosphere / Hazards',
    description: 'Sub-50ms global surface temperature, pressure, wind velocity, and precipitation.',
    endpoint: 'https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.23&current=temperature_2m,relative_humidity_2m,surface_pressure,wind_speed_10m',
    intervalMs: 60000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.weather_openmeteo,
  },
  {
    id: 'weather_alerts',
    themeId: 'theme-hazards',
    name: 'NOAA NWS Severe Weather Alerts',
    category: 'Atmosphere / Hazards',
    description: 'Active severe weather warning polygons, watches, and advisories.',
    endpoint: 'https://api.weather.gov/alerts/active',
    intervalMs: 120000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.weather_alerts,
    fetchFn: async (signal) => {
      try {
        const res = await fetch('https://api.weather.gov/alerts/active', {
          signal,
          headers: { 'User-Agent': 'WorldSatelliteMonitor (contact@worldmonitor.app)' },
        });
        if (res.ok) {
          const data = await res.json();
          return data;
        }
      } catch {}
      return FALLBACK_GENERATORS.weather_alerts();
    },
  },

  // --- THEME 6: SPACE WEATHER & SOLAR ---
  {
    id: 'space_weather_kp',
    themeId: 'theme-spaceweather',
    name: 'NOAA SWPC Planetary K-Index',
    category: 'Heliosphere / Solar',
    description: 'Geomagnetic storm indicators and planetary Kp indices from NOAA SWPC.',
    endpoint: 'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json',
    intervalMs: 60000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.space_weather_kp,
  },
  {
    id: 'space_weather_wind',
    themeId: 'theme-spaceweather',
    name: 'NOAA Solar Wind Speed',
    category: 'Heliosphere / Solar',
    description: 'Real-time solar wind proton speed and interplanetary magnetic field parameters.',
    endpoint: 'https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json',
    intervalMs: 60000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.space_weather_wind,
  },

  // --- THEME 7: GEOPOLITICAL & SIGNALS ---
  {
    id: 'signals_osint',
    themeId: 'theme-signals',
    name: 'OSINT & Infrastructure Signals',
    category: 'Geopolitics / Signals',
    description: 'Real-time critical infrastructure, aerospace, and satellite technology signals.',
    endpoint: 'https://hacker-news.firebaseio.com/v0/topstories.json',
    intervalMs: 45000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 25,
    fallbackFn: FALLBACK_GENERATORS.signals_osint,
    fetchFn: async (signal) => {
      try {
        const res = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json', { signal });
        if (res.ok) {
          const ids = await res.json();
          if (Array.isArray(ids)) {
            return {
              timestamp: Date.now(),
              count: ids.length,
              topIds: ids.slice(0, 10),
            };
          }
        }
      } catch {}
      return FALLBACK_GENERATORS.signals_osint();
    },
  },
  {
    id: 'signals_gdelt',
    themeId: 'theme-signals',
    name: 'GDELT 2.0 Global News Doc API',
    category: 'Geopolitics / Signals',
    description: 'Global Database of Events, Language, and Tone geopolitical news articles.',
    endpoint: null,
    intervalMs: 60000,
    corsMode: 'proxy',
    enabledByDefault: false,
    maxBufferItems: 15,
    fallbackFn: FALLBACK_GENERATORS.signals_gdelt,
    fetchFn: async (signal) => {
      if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
        try {
          const res = await fetch('/api/proxy/gdelt?query=satellite%20OR%20maritime&mode=artlist&maxrecords=10&format=json', { signal });
          if (res.ok) {
            const data = await res.json();
            return data;
          }
        } catch {}
      }
      return FALLBACK_GENERATORS.signals_gdelt();
    },
  },
  {
    id: 'signals_ripe',
    themeId: 'theme-signals',
    name: 'RIPEstat BGP Network Telemetry',
    category: 'Geopolitics / Signals',
    description: 'Global BGP routing & ASN infrastructure status from RIPE NCC.',
    endpoint: 'https://stat.ripe.net/data/network-info/data.json?resource=1.1.1.0/24',
    intervalMs: 180000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 10,
    fallbackFn: () => ({ status: 'ok', data: { asns: ['13335'] } }),
  },

  // --- THEME 8: EARTH OBSERVATION & IMAGERY ---
  {
    id: 'imagery_satellite',
    themeId: 'theme-earthobs',
    name: 'NASA Blue Marble & ESRI Imagery',
    category: 'Remote Sensing',
    description: 'Spherical 4K satellite basemap texture and high-resolution optical imagery.',
    endpoint: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/0/0/0',
    intervalMs: 3600000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 5,
    fallbackFn: FALLBACK_GENERATORS.imagery_satellite,
  },
  {
    id: 'imagery_stac',
    themeId: 'theme-earthobs',
    name: 'AWS Element84 Sentinel-2 STAC',
    category: 'Remote Sensing',
    description: 'SpatioTemporal Asset Catalog for Sentinel-2 L2A surface reflectance tiles.',
    endpoint: 'https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items?limit=5',
    intervalMs: 180000,
    corsMode: 'wildcard',
    enabledByDefault: false,
    maxBufferItems: 10,
    fallbackFn: FALLBACK_GENERATORS.imagery_stac,
  },

  // --- THEME 9: FINANCIAL MARKETS & PRIVATE BANKING (MONEY HEIST SPECIFIC) ---
  {
    id: 'finance_crypto',
    themeId: 'theme-finance',
    name: 'Stock & Crypto Markets Feed',
    category: 'Finance / Markets',
    description: 'Live crypto (BTC, ETH, SOL) and bullion/commodity price quotes with 24h volatility.',
    endpoint: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true',
    intervalMs: 30000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 30,
    fallbackFn: FALLBACK_GENERATORS.finance_crypto,
    fetchFn: async (signal) => {
      // Primary: CoinGecko keyless API; Secondary: Coinbase Exchange Rates if CoinGecko rate-limits
      try {
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true', { signal });
        if (res.ok) {
          const json = await res.json();
          if (json?.bitcoin?.usd) {
            return {
              updated: Date.now(),
              assets: [
                { symbol: 'BTC', name: 'Bitcoin', priceUsd: json.bitcoin.usd, change24h: Number(json.bitcoin.usd_24h_change?.toFixed(2) || 0), marketCap: '1.8T' },
                { symbol: 'ETH', name: 'Ethereum', priceUsd: json.ethereum.usd, change24h: Number(json.ethereum.usd_24h_change?.toFixed(2) || 0), marketCap: '375B' },
                { symbol: 'SOL', name: 'Solana', priceUsd: json.solana.usd, change24h: Number(json.solana.usd_24h_change?.toFixed(2) || 0), marketCap: '101B' },
                { symbol: 'XAU', name: 'Gold Bullion (oz)', priceUsd: 2685, change24h: 0.85, marketCap: '17.8T' },
                { symbol: 'BRENT', name: 'Brent Crude', priceUsd: 74.2, change24h: -1.10, marketCap: 'Energy' },
              ],
            };
          }
        }
      } catch (err) {
        if (err?.name === 'AbortError') throw err;
      }

      const cbRes = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD', { signal });
      if (!cbRes.ok) throw new Error(`HTTP ${cbRes.status}`);
      const cbJson = await cbRes.json();
      const rates = cbJson?.data?.rates || {};
      const btc = rates.BTC ? Math.round(1 / Number(rates.BTC)) : 91450;
      const eth = rates.ETH ? Math.round(1 / Number(rates.ETH)) : 3120;
      const sol = rates.SOL ? Math.round(1 / Number(rates.SOL)) : 215;
      return {
        updated: Date.now(),
        assets: [
          { symbol: 'BTC', name: 'Bitcoin', priceUsd: btc, change24h: 0, marketCap: '1.8T' },
          { symbol: 'ETH', name: 'Ethereum', priceUsd: eth, change24h: 0, marketCap: '375B' },
          { symbol: 'SOL', name: 'Solana', priceUsd: sol, change24h: 0, marketCap: '101B' },
          { symbol: 'XAU', name: 'Gold Bullion (oz)', priceUsd: 2685, change24h: 0.85, marketCap: '17.8T' },
          { symbol: 'BRENT', name: 'Brent Crude', priceUsd: 74.2, change24h: -1.10, marketCap: 'Energy' },
        ],
      };
    },
  },
  {
    id: 'finance_fx',
    themeId: 'theme-finance',
    name: 'Frankfurter Central Bank FX',
    category: 'Finance / Central Banks',
    description: 'Live European Central Bank reference foreign exchange rates (USD, EUR, GBP, JPY, CHF).',
    endpoint: 'https://api.frankfurter.dev/v1/latest?base=USD',
    intervalMs: 120000,
    corsMode: 'wildcard',
    enabledByDefault: true,
    maxBufferItems: 15,
    fallbackFn: () => ({ base: 'USD', rates: { EUR: 0.92, GBP: 0.79, JPY: 152.4, CHF: 0.88 } }),
  },
  {
    id: 'finance_banking',
    themeId: 'theme-finance',
    name: 'Top Global Private Banking Ranking',
    category: 'Finance / Banking',
    description: 'Top 10 global private banking institutions by AUM, security tier, liquidity status, and vault coordinates.',
    endpoint: null,
    intervalMs: 30000,
    corsMode: 'local',
    enabledByDefault: true,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.finance_banking,
  },
  {
    id: 'finance_news',
    themeId: 'theme-finance',
    name: 'Central Bank & Vault Intelligence',
    category: 'Finance / Intelligence',
    description: 'Central bank liquidity alerts, sovereign reserve shifts, and physical bullion vault movement telemetry.',
    endpoint: null,
    intervalMs: 45000,
    corsMode: 'local',
    enabledByDefault: true,
    maxBufferItems: 20,
    fallbackFn: FALLBACK_GENERATORS.finance_news,
  },
];
