/**
 * Monitoring Themes Taxonomy & Default Theme Configuration
 * ------------------------------------------------------------------------------------------------
 * Defines the thematic taxonomy inspired by world-monitor.com and worldmonitor.app:
 *  - 1 Default Composite Theme ('all-source-composite') enabling all active resources
 *  - 8 Domain Themes covering Space, Aviation, Maritime, Seismic, Hazards, Space Weather, Signals, Earth Obs
 */

export const DEFAULT_MONITORING_THEME_ID = 'all-source-composite';

export const MONITORING_THEMES = [
  {
    id: 'all-source-composite',
    name: 'Default (All-Source Composite)',
    shortName: 'Composite',
    badge: 'ALL',
    icon: 'globe',
    color: '#00ff88',
    description: 'Master planetary situational intelligence combining active satellites, flights, ships, earthquakes, natural hazards, space weather, and geopolitical signals.',
    resourceIds: [
      'space_iss',
      'space_orbits',
      'space_launches',
      'aviation_flights',
      'aviation_military',
      'maritime_ais',
      'maritime_chokepoints',
      'maritime_ports_wpi',
      'maritime_tides_noaa',
      'seismic_usgs',
      'seismic_emsc',
      'hazards_eonet',
      'weather_openmeteo',
      'weather_alerts',
      'space_weather_kp',
      'space_weather_wind',
      'signals_osint',
      'signals_gdelt',
      'signals_ripe',
      'imagery_satellite',
      'imagery_stac',
      'finance_crypto',
      'finance_fx',
      'finance_banking',
      'finance_news',
    ],
  },
  {
    id: 'theme-space',
    name: 'Space & Satellites',
    shortName: 'Space',
    badge: 'LEO',
    icon: 'satellite',
    color: '#00e5ff',
    description: 'Orbital constellation tracks (Sentinel-2A/B, Landsat-8/9) and live ISS telemetry stream.',
    resourceIds: ['space_iss', 'space_orbits', 'space_launches'],
  },
  {
    id: 'theme-aviation',
    name: 'Aviation & ADS-B',
    shortName: 'Aviation',
    badge: 'ADS-B',
    icon: 'plane',
    color: '#38bdf8',
    description: 'Transoceanic airway corridors, commercial flight vectors, and high-altitude surveillance.',
    resourceIds: ['aviation_flights', 'aviation_military'],
  },
  {
    id: 'theme-maritime',
    name: 'Maritime & AIS',
    shortName: 'Maritime',
    badge: 'AIS',
    icon: 'ship',
    color: '#3b82f6',
    description: 'Global sea routes, 9 strategic chokepoints, and real-time merchant vessel kinematics.',
    resourceIds: ['maritime_ais', 'maritime_chokepoints', 'maritime_ports_wpi', 'maritime_tides_noaa'],
  },
  {
    id: 'theme-seismic',
    name: 'Geosphere & Seismic',
    shortName: 'Seismic',
    badge: 'TECTONIC',
    icon: 'activity',
    color: '#ef4444',
    description: 'USGS global earthquakes, Pacific Ring of Fire faultline tremors, and tectonic hypocenters.',
    resourceIds: ['seismic_usgs', 'seismic_emsc'],
  },
  {
    id: 'theme-hazards',
    name: 'Weather & Hazards',
    shortName: 'Hazards',
    badge: 'HAZARDS',
    icon: 'wind',
    color: '#f59e0b',
    description: 'NASA EONET active wildfires, severe cyclonic storms, volcanic plumes, and barometric telemetry.',
    resourceIds: ['hazards_eonet', 'weather_openmeteo', 'weather_alerts'],
  },
  {
    id: 'theme-spaceweather',
    name: 'Space Weather & Solar',
    shortName: 'Solar',
    badge: 'SWPC',
    icon: 'sun',
    color: '#eab308',
    description: 'NOAA SWPC planetary Kp-index, solar flare probabilities, and real-time solar wind proton speeds.',
    resourceIds: ['space_weather_kp', 'space_weather_wind'],
  },
  {
    id: 'theme-signals',
    name: 'Geopolitical & Signals',
    shortName: 'Signals',
    badge: 'OSINT',
    icon: 'radio',
    color: '#ec4899',
    description: 'Open-source intelligence bulletins, critical infrastructure signals, and breaking tech dispatches.',
    resourceIds: ['signals_osint', 'signals_gdelt', 'signals_ripe'],
  },
  {
    id: 'theme-earthobs',
    name: 'Earth Observation',
    shortName: 'Remote Sensing',
    badge: 'OPTICAL',
    icon: 'compass',
    color: '#10b981',
    description: 'NASA Blue Marble surface textures, ESRI basemap imagery, and AWS Sentinel-2 L2A STAC items.',
    resourceIds: ['imagery_satellite', 'imagery_stac'],
  },
  {
    id: 'theme-finance',
    name: 'Financial Markets & Private Banking',
    shortName: 'Markets / Banking',
    badge: 'CAPITAL',
    icon: 'landmark',
    color: '#d91424',
    description: 'Stock & crypto market telemetry, top global private banking wealth rankings ($34T AUM), and central bank vault liquidity.',
    resourceIds: ['finance_crypto', 'finance_fx', 'finance_banking', 'finance_news'],
  },
];

export function getMonitoringTheme(id) {
  return MONITORING_THEMES.find((t) => t.id === id) || MONITORING_THEMES[0];
}

export function getAllMonitoringThemes() {
  return MONITORING_THEMES;
}
