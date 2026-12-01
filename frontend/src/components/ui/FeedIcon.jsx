import {
  Activity,
  AlertTriangle,
  Coins,
  Compass,
  Flame,
  Globe,
  Landmark,
  Mountain,
  Plane,
  Radio,
  Satellite,
  Ship,
  SlidersHorizontal,
  Sun,
  Wind,
} from 'lucide-react';

const ICON_MAP = {
  globe: Globe,
  satellite: Satellite,
  plane: Plane,
  ship: Ship,
  activity: Activity,
  wind: Wind,
  cyclone: Wind,
  sun: Sun,
  radio: Radio,
  compass: Compass,
  landmark: Landmark,
  flame: Flame,
  mountain: Mountain,
  alert: AlertTriangle,
  coins: Coins,
  sliders: SlidersHorizontal,
};

/**
 * Lightweight vector icon wrapper backed by tree-shaken lucide-react SVGs.
 * Replaces all emoji symbols across monitoring themes, map markers, and HUD panels.
 */
export default function FeedIcon({ name = 'globe', className = 'h-3.5 w-3.5', strokeWidth = 2, ...props }) {
  const IconComponent = ICON_MAP[name] || Globe;
  return <IconComponent className={className} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}
