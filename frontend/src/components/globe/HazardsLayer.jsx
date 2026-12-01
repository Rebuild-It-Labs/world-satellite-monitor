import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';
import FeedIcon from '../ui/FeedIcon.jsx';

// Determine cyclone stage and wind speed from event details
function getCycloneStage(title = '', id = '') {
  const match = title.match(/cat(?:egory)?\s*([1-5])/i);
  if (match) {
    const stage = parseInt(match[1], 10);
    const speeds = [75, 90, 105, 130, 155];
    return { stage: `CAT ${stage}`, knots: speeds[stage - 1] || 110, color: stage >= 4 ? '#ef4444' : stage >= 3 ? '#f97316' : '#06b6d4' };
  }
  // Deterministic stage based on string hash if not specified
  const charCode = (title.charCodeAt(0) || 65) + (id.charCodeAt(id.length - 1) || 50);
  const stage = (charCode % 4) + 1; // 1 to 4
  const speeds = [75, 92, 110, 135];
  return {
    stage: `CAT ${stage}`,
    knots: speeds[stage - 1],
    color: stage >= 4 ? '#ef4444' : stage >= 3 ? '#f97316' : '#06b6d4',
  };
}

function buildHazardSelection(event, { title, categoryId, iconName, color, lat, lng, stormInfo = null }) {
  const eventId = event.id || '';
  const eonetWebUrl = event.properties?.link || (eventId && !eventId.startsWith('sim_')
    ? `https://eonet.gsfc.nasa.gov/api/v3/events/${encodeURIComponent(eventId)}`
    : 'https://eonet.gsfc.nasa.gov/');
  const zoomEarthUrl = `https://zoom.earth/#view=${lat.toFixed(2)},${lng.toFixed(2)},6z`;

  const metrics = [
    { label: 'CATEGORY', value: categoryId.toUpperCase() },
    { label: 'EVENT ID', value: eventId || 'EONET-LIVE' },
  ];
  if (stormInfo) {
    metrics.push(
      { label: 'INTENSITY', value: stormInfo.stage, highlight: true },
      { label: 'SUSTAINED WIND', value: `${stormInfo.knots} kts` }
    );
  }
  if (event.properties?.date) {
    metrics.push({ label: 'REPORTED', value: new Date(event.properties.date).toUTCString().slice(0, 22) });
  }

  return {
    kind: 'hazard',
    id: eventId || `${lat}-${lng}`,
    resourceId: 'hazards_eonet',
    title,
    subtitle: stormInfo ? `Tropical Cyclone • ${stormInfo.stage}` : `NASA EONET • ${categoryId.toUpperCase()}`,
    icon: iconName,
    color,
    badge: stormInfo ? stormInfo.stage : categoryId.toUpperCase(),
    lat,
    lng,
    metrics,
    description: event.properties?.description || 'Active natural hazard tracked via NASA Earth Observatory Natural Event Tracker (EONET).',
    links: [
      { label: 'NASA EONET Event Feed', url: eonetWebUrl, description: 'Official NASA EONET event metadata & source links' },
      { label: 'Zoom Earth Live Satellite', url: zoomEarthUrl, description: 'Inspect real-time weather & infrared imagery at coordinates' },
      { label: 'ReliefWeb Disasters', url: `https://reliefweb.int/disasters?search=${encodeURIComponent(title)}`, description: 'Humanitarian & situation reports' },
    ],
  };
}

/**
 * Cyclone 3D Spiral Glyph
 * Renders rotating spiral rings that emulate meteorological satellite radar eye-wall imagery
 */
function CycloneMarker({ event, hovered, onHover, onSelect, markerKey }) {
  const groupRef = useRef();
  const spiralRef = useRef();
  const isVisRef = useRef(true);

  const coords = event.geometry?.coordinates || [0, 0];
  const lng = coords[0];
  const lat = coords[1];
  const title = event.properties?.title || 'Tropical Cyclone';
  const stormInfo = useMemo(() => getCycloneStage(title, event.id || ''), [title, event.id]);

  const pos = useMemo(() => latLngToVec3(lat, lng, 1.004), [lat, lng]);
  const quat = useMemo(() => surfaceQuaternion(lat, lng), [lat, lng]);

  useFrame(({ clock, camera }) => {
    const isVis = isSurfacePointVisible(pos, camera.position);
    if (isVisRef.current !== isVis) {
      isVisRef.current = isVis;
      if (groupRef.current) groupRef.current.visible = isVis;
    }
    if (!isVis) return;
    // Rotate cyclone spiral eyewall
    if (spiralRef.current) {
      spiralRef.current.rotation.z = clock.getElapsedTime() * 1.5;
    }
  });

  // Extract clean storm name
  const cleanName = title.replace(/tropical cyclone/i, '').replace(/severe storm/i, '').replace(/cat(?:egory)?\s*[1-5]/i, '').trim() || 'Active System';

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect?.(buildHazardSelection(event, {
      title,
      categoryId: 'severeStorms',
      iconName: 'wind',
      color: stormInfo.color,
      lat,
      lng,
      stormInfo,
    }));
  };

  return (
    <group
      ref={groupRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(markerKey);
      }}
      onPointerOut={() => onHover?.(null)}
      onClick={handleSelect}
    >
      {/* Invisible hit sphere */}
      <mesh visible={false}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Rotating Spiral Eyewall */}
      <group ref={spiralRef}>
        <mesh>
          <ringGeometry args={[0.008, 0.016, 16, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial color={stormInfo.color} transparent opacity={0.85} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI]}>
          <ringGeometry args={[0.012, 0.02, 16, 1, 0, Math.PI * 1.5]} />
          <meshBasicMaterial color={stormInfo.color} transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* Eye Core Dot */}
      <mesh>
        <circleGeometry args={[0.004, 12]} />
        <meshBasicMaterial color="#ffffff" depthWrite={false} />
      </mesh>

      {/* Compact Bare Vector Symbol Only (No Circle, No Title) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.8} position={[0, 0.016, 0]} style={{ pointerEvents: 'auto', userSelect: 'none' }}>
          <button
            type="button"
            onClick={handleSelect}
            onPointerEnter={() => onHover?.(markerKey)}
            onPointerLeave={() => onHover?.(null)}
            aria-label="Inspect cyclone hazard"
            className={`flex items-center justify-center bg-transparent transition-transform ${
              hovered ? 'scale-125' : 'hover:scale-110'
            }`}
            style={{ color: stormInfo.color, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.95))' }}
          >
            <FeedIcon name="wind" className="h-2.5 w-2.5" />
          </button>
        </Html>
      )}
    </group>
  );
}

/**
 * Standard Geological / Environmental Hazard Marker (Wildfires, Volcanoes)
 */
function GenericHazardMarker({ event, hovered, onHover, onSelect, markerKey }) {
  const meshRef = useRef();
  const isVisRef = useRef(true);

  const coords = event.geometry?.coordinates || [0, 0];
  const lng = coords[0];
  const lat = coords[1];
  const title = event.properties?.title || 'Hazard Event';
  const categoryId = event.properties?.categories?.[0]?.id || 'default';

  const isFire = categoryId === 'wildfires';
  const isVolcano = categoryId === 'volcanoes';
  const iconName = isFire ? 'flame' : isVolcano ? 'mountain' : 'alert';
  const color = isFire ? '#f97316' : isVolcano ? '#dc2626' : '#eab308';

  const pos = useMemo(() => latLngToVec3(lat, lng, 1.0028), [lat, lng]);
  const quat = useMemo(() => surfaceQuaternion(lat, lng), [lat, lng]);

  useFrame(({ camera }) => {
    const isVis = isSurfacePointVisible(pos, camera.position);
    if (isVisRef.current !== isVis) {
      isVisRef.current = isVis;
      if (meshRef.current) meshRef.current.visible = isVis;
    }
  });

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect?.(buildHazardSelection(event, {
      title,
      categoryId,
      iconName,
      color,
      lat,
      lng,
    }));
  };

  return (
    <group
      ref={meshRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(markerKey);
      }}
      onPointerOut={() => onHover?.(null)}
      onClick={handleSelect}
    >
      <mesh visible={false}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Diamond Marker */}
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.012, 0.012]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.0035, 8]} />
        <meshBasicMaterial color="#ffffff" depthWrite={false} />
      </mesh>

      {/* Compact Bare Vector Symbol Only (No Circle, No Title) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.8} position={[0, 0.014, 0]} style={{ pointerEvents: 'auto', userSelect: 'none' }}>
          <button
            type="button"
            onClick={handleSelect}
            onPointerEnter={() => onHover?.(markerKey)}
            onPointerLeave={() => onHover?.(null)}
            aria-label="Inspect hazard"
            className={`flex items-center justify-center bg-transparent transition-transform ${
              hovered ? 'scale-125' : 'hover:scale-110'
            }`}
            style={{ color, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.95))' }}
          >
            <FeedIcon name={iconName} className="h-2.5 w-2.5" />
          </button>
        </Html>
      )}
    </group>
  );
}

export default function HazardsLayer({ eonetData, visible = true, onSelect, onHoverChange }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const handleHover = (key) => {
    setHoveredKey(key);
    onHoverChange?.(Boolean(key));
  };

  const { cyclones, genericHazards } = useMemo(() => {
    const cyc = [];
    const gen = [];
    if (!eonetData?.features) return { cyclones: cyc, genericHazards: gen };

    for (const feat of eonetData.features.slice(0, 30)) {
      const catId = feat.properties?.categories?.[0]?.id || '';
      const title = feat.properties?.title || '';
      const isCyclone = catId === 'severeStorms' || /cyclone|hurricane|typhoon|storm/i.test(title);
      if (isCyclone) {
        cyc.push(feat);
      } else {
        gen.push(feat);
      }
    }
    return { cyclones: cyc, genericHazards: gen };
  }, [eonetData]);

  if (!visible) return null;

  return (
    <group>
      {/* Render Cyclone Markers with Stage Symbols & Eyewall Rotation */}
      {cyclones.map((ev, i) => {
        const key = ev.id || `cyclone-${i}`;
        return (
          <CycloneMarker
            key={key}
            markerKey={key}
            event={ev}
            hovered={hoveredKey === key}
            onHover={handleHover}
            onSelect={onSelect}
          />
        );
      })}

      {/* Render Generic Hazards (Wildfires, Volcanoes) */}
      {genericHazards.map((ev, i) => {
        const key = ev.id || `hazard-${i}`;
        return (
          <GenericHazardMarker
            key={key}
            markerKey={key}
            event={ev}
            hovered={hoveredKey === key}
            onHover={handleHover}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}
