import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isElevatedObjectVisible } from '../../lib/occlusion.js';
import FeedIcon from '../ui/FeedIcon.jsx';

const FLIGHT_ALT = 1.018; // ~38,000 ft altitude in normalized unit sphere
const AIR_COLOR = '#38bdf8';
const MIL_COLOR = '#f43f5e';

function PlaneMarker({ flight, isMil = false, hovered, onHover, onSelect, markerKey }) {
  const markerRef = useRef();
  const isVisRef = useRef(true);

  const pos = useMemo(() => {
    return latLngToVec3(flight.lat, flight.lng, FLIGHT_ALT);
  }, [flight.lat, flight.lng]);

  const quat = useMemo(() => {
    const baseQuat = surfaceQuaternion(flight.lat, flight.lng);
    const headingRad = THREE.MathUtils.degToRad(-(flight.heading || 0));
    const headingQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), headingRad);
    return baseQuat.multiply(headingQuat);
  }, [flight.lat, flight.lng, flight.heading]);

  useFrame(({ camera }) => {
    if (!markerRef.current) return;
    const isVis = isElevatedObjectVisible(pos, camera.position, 1.0);
    if (isVisRef.current !== isVis) {
      isVisRef.current = isVis;
      markerRef.current.visible = isVis;
    }
  });

  const handleSelect = (e) => {
    e.stopPropagation();
    const cs = (flight.callsign || 'FLIGHT').trim();
    onSelect?.({
      kind: 'aviation',
      id: cs,
      resourceId: 'aviation_flights',
      title: cs,
      subtitle: flight.route ? `ADS-B Corridor • ${flight.route}` : 'Live ADS-B Flight Vector',
      icon: 'plane',
      color: isMil ? MIL_COLOR : AIR_COLOR,
      badge: `FL${Math.round((flight.alt || 35000) / 100)}`,
      lat: flight.lat,
      lng: flight.lng,
      metrics: [
        { label: 'CALLSIGN', value: cs, highlight: true },
        { label: 'ROUTE', value: flight.route || 'INTERNATIONAL' },
        { label: 'ALTITUDE', value: `${(flight.alt || 35000).toLocaleString()} ft` },
        { label: 'GROUND SPEED', value: `${flight.speed || 480} kts` },
        { label: 'HEADING', value: `${Math.round(flight.heading || 0)}°` },
      ],
      description: 'Transoceanic airway telemetry tracked via OpenSky Network / ADS-B state vectors.',
      links: [
        { label: 'FlightAware Live Track', url: `https://www.flightaware.com/live/flight/${encodeURIComponent(cs)}`, description: 'Live flight plan, altitude profile & ATC status' },
        { label: 'Flightradar24 Search', url: `https://www.flightradar24.com/${encodeURIComponent(cs)}`, description: 'Real-time ADS-B radar track' },
        { label: 'OpenSky Network Explorer', url: 'https://opensky-network.org/network/explorer', description: 'Open ADS-B research receiver network' },
      ],
    });
  };

  return (
    <group
      ref={markerRef}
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

      {/* Aircraft Chevron / Delta Wing */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.006, 0.018, 3]} />
        <meshBasicMaterial color={isMil ? MIL_COLOR : AIR_COLOR} />
      </mesh>

      {/* Trailing indicator */}
      <mesh position={[0, -0.01, 0]}>
        <boxGeometry args={[0.014, 0.003, 0.001]} />
        <meshBasicMaterial color={isMil ? MIL_COLOR : AIR_COLOR} transparent opacity={0.8} />
      </mesh>

      {/* Compact Bare Vector Symbol Only (No Circle, No Title) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.9} position={[0, 0.014, 0]} style={{ pointerEvents: 'auto', userSelect: 'none' }}>
          <button
            type="button"
            onClick={handleSelect}
            onPointerEnter={() => onHover?.(markerKey)}
            onPointerLeave={() => onHover?.(null)}
            aria-label="Inspect flight"
            className={`flex items-center justify-center bg-transparent text-sky-400 transition-transform ${
              hovered ? 'scale-125' : 'hover:scale-110'
            }`}
            style={{ filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.95))' }}
          >
            <FeedIcon name="plane" className="h-2 w-2" />
          </button>
        </Html>
      )}
    </group>
  );
}

export default function AviationLayer({ flightsData, milData, visible = true, onSelect, onHoverChange }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const handleHover = (key) => {
    setHoveredKey(key);
    onHoverChange?.(Boolean(key));
  };

  const flights = useMemo(() => {
    if (!flightsData) return [];
    if (Array.isArray(flightsData.states)) return flightsData.states;
    if (Array.isArray(flightsData)) return flightsData;
    return [];
  }, [flightsData]);

  if (!visible || flights.length === 0) return null;

  return (
    <group>
      {flights.map((f, i) => {
        const key = f.callsign || `flight-${i}`;
        return (
          <PlaneMarker
            key={key}
            markerKey={key}
            flight={f}
            isMil={false}
            hovered={hoveredKey === key}
            onHover={handleHover}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}
