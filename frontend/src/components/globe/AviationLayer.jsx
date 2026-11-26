import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isElevatedObjectVisible } from '../../lib/occlusion.js';

const FLIGHT_ALT = 1.018; // ~38,000 ft altitude in normalized unit sphere
const AIR_COLOR = '#38bdf8';
const MIL_COLOR = '#f43f5e';

function PlaneMarker({ flight, isMil = false, hovered, onHover }) {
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

  return (
    <group
      ref={markerRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(flight);
      }}
      onPointerOut={() => onHover?.(null)}
    >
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

      {hovered && isVisRef.current && (
        <Html center distanceFactor={2.5} position={[0, 0.02, 0]} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-sky-400/50 bg-black/90 px-1.5 py-0.5 font-mono text-[8px] text-sky-200 shadow-md backdrop-blur-sm">
            <span className="font-bold text-white">{flight.callsign}</span> {flight.route ? `(${flight.route})` : ''} • FL{Math.round((flight.alt || 35000) / 100)} • {flight.speed || 480} kts
          </div>
        </Html>
      )}
    </group>
  );
}

export default function AviationLayer({ flightsData, milData, visible = true }) {
  const [hoveredFlight, setHoveredFlight] = useState(null);

  const flights = useMemo(() => {
    if (!flightsData) return [];
    if (Array.isArray(flightsData.states)) return flightsData.states;
    if (Array.isArray(flightsData)) return flightsData;
    return [];
  }, [flightsData]);

  if (!visible || flights.length === 0) return null;

  return (
    <group>
      {flights.map((f, i) => (
        <PlaneMarker
          key={f.callsign || `flight-${i}`}
          flight={f}
          isMil={false}
          hovered={hoveredFlight?.callsign === f.callsign}
          onHover={setHoveredFlight}
        />
      ))}
    </group>
  );
}
