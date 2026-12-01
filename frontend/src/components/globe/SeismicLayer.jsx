import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';
import FeedIcon from '../ui/FeedIcon.jsx';

function QuakeMarker({ event, hovered, onHover, onSelect, markerKey }) {
  const meshRef = useRef();
  const ringRef = useRef();
  const isVisRef = useRef(true);

  const coords = event.geometry?.coordinates || [0, 0, 10];
  const lng = coords[0];
  const lat = coords[1];
  const depth = coords[2] || 10;
  const mag = event.properties?.mag || 4.5;
  const place = event.properties?.place || event.properties?.title || 'Global Tremor';

  const pos = useMemo(() => latLngToVec3(lat, lng, 1.0025), [lat, lng]);
  const quat = useMemo(() => surfaceQuaternion(lat, lng), [lat, lng]);

  const color = mag >= 6.0 ? '#ef4444' : mag >= 5.0 ? '#f97316' : '#eab308';
  const baseScale = Math.max(0.6, (mag - 2.5) * 0.45);

  useFrame(({ clock, camera }) => {
    const isVis = isSurfacePointVisible(pos, camera.position);
    if (isVisRef.current !== isVis) {
      isVisRef.current = isVis;
      if (meshRef.current) meshRef.current.visible = isVis;
    }
    if (!isVis || !ringRef.current) return;
    const t = clock.getElapsedTime() * 2 + mag;
    const pulse = 1 + (Math.sin(t) * 0.35 + 0.35);
    ringRef.current.scale.set(pulse * baseScale, pulse * baseScale, 1);
  });

  const handleSelect = (e) => {
    e.stopPropagation();
    const eventId = event.id || '';
    const usgsUrl = event.properties?.url || (eventId && !eventId.startsWith('sim_')
      ? `https://earthquake.usgs.gov/earthquakes/eventpage/${encodeURIComponent(eventId)}/executive`
      : 'https://earthquake.usgs.gov/earthquakes/map/');
    onSelect?.({
      kind: 'seismic',
      id: eventId || `${lat}-${lng}`,
      resourceId: 'seismic_usgs',
      title: `M ${mag.toFixed(1)} — ${place}`,
      subtitle: 'Global Seismic Telemetry • USGS / EMSC',
      icon: 'activity',
      color,
      badge: `M ${mag.toFixed(1)}`,
      lat,
      lng,
      metrics: [
        { label: 'MAGNITUDE', value: `M ${mag.toFixed(1)}`, highlight: true },
        { label: 'DEPTH', value: `${depth.toFixed(1)} km` },
        { label: 'ALERT LEVEL', value: (event.properties?.alert || 'GREEN').toUpperCase() },
        { label: 'TSUNAMI FLAG', value: event.properties?.tsunami ? 'WARNING' : 'NONE' },
        ...(event.properties?.time ? [{ label: 'ORIGIN TIME', value: new Date(event.properties.time).toUTCString().slice(0, 22) }] : []),
      ],
      description: event.properties?.title || 'Real-time tectonic seismic event reported via USGS / EMSC.',
      links: [
        { label: 'USGS Event Page', url: usgsUrl, description: 'ShakeMap, fault plane solutions & felt reports' },
        { label: 'EMSC Real-Time Catalog', url: 'https://www.emsc-csem.org/Earthquake/', description: 'European-Mediterranean Seismological Centre' },
        { label: 'NOAA Tsunami Warning', url: 'https://www.tsunami.gov/', description: 'Pacific & regional tsunami advisories' },
      ],
    });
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
      {/* Invisible hit sphere for reliable clicking */}
      <mesh visible={false}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Epicenter Center Dot */}
      <mesh>
        <circleGeometry args={[0.007 * baseScale, 16]} />
        <meshBasicMaterial color={color} depthWrite={false} />
      </mesh>

      {/* Pulsing Seismic Wave Ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.01 * baseScale, 0.014 * baseScale, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Compact Bare Vector Symbol Only (No Circle, No Title) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.9} position={[0, 0.014, 0]} style={{ pointerEvents: 'auto', userSelect: 'none' }}>
          <button
            type="button"
            onClick={handleSelect}
            onPointerEnter={() => onHover?.(markerKey)}
            onPointerLeave={() => onHover?.(null)}
            aria-label="Inspect seismic event"
            className={`flex items-center justify-center bg-transparent transition-transform ${
              hovered ? 'scale-125' : 'hover:scale-110'
            }`}
            style={{ color, filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.95))' }}
          >
            <FeedIcon name="activity" className="h-2.5 w-2.5" />
          </button>
        </Html>
      )}
    </group>
  );
}

export default function SeismicLayer({ usgsData, emscData, visible = true, onSelect, onHoverChange }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const handleHover = (key) => {
    setHoveredKey(key);
    onHoverChange?.(Boolean(key));
  };

  const quakes = useMemo(() => {
    const list = [];
    if (usgsData?.features) list.push(...usgsData.features.slice(0, 30));
    if (emscData?.features) list.push(...emscData.features.slice(0, 15));
    return list;
  }, [usgsData, emscData]);

  if (!visible || quakes.length === 0) return null;

  return (
    <group>
      {quakes.map((q, i) => {
        const key = q.id || `quake-${i}`;
        return (
          <QuakeMarker
            key={key}
            markerKey={key}
            event={q}
            hovered={hoveredKey === key}
            onHover={handleHover}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}
