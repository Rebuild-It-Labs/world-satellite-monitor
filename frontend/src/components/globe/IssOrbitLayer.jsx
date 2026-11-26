import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3 } from '../../lib/geo.js';
import { isElevatedObjectVisible } from '../../lib/occlusion.js';

const ISS_COLOR = '#00f0ff';
const ORBIT_ALT = 1.066; // 420 km altitude in normalized unit sphere (R=1.0)
const INCLINATION = (51.64 * Math.PI) / 180;

/**
 * IssOrbitLayer
 * Renders the International Space Station with its live orbital inclination ring
 * and 3D station marker with closed-form occlusion culling.
 */
export default function IssOrbitLayer({ issData, visible = true }) {
  const markerRef = useRef();
  const [hovered, setHovered] = useState(false);
  const isVisibleRef = useRef(true);

  // Calculate live ISS 3D coordinates
  const lat = issData?.latitude ?? 0;
  const lng = issData?.longitude ?? 0;
  const altKm = issData?.altitude ?? 420;
  const vel = issData?.velocity ?? 27580;

  const currentPos = useMemo(() => {
    return latLngToVec3(lat, lng, ORBIT_ALT);
  }, [lat, lng]);

  // Pre-generate orbital track ring for 51.64 deg inclination
  const orbitPoints = useMemo(() => {
    const pts = [];
    const segments = 128;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      const x = Math.cos(theta) * ORBIT_ALT;
      const y = Math.sin(theta) * Math.sin(INCLINATION) * ORBIT_ALT;
      const z = Math.sin(theta) * Math.cos(INCLINATION) * ORBIT_ALT;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return pts;
  }, []);

  const orbitGeometry = useMemo(() => {
    return new THREE.BufferGeometry().setFromPoints(orbitPoints);
  }, [orbitPoints]);

  useFrame(({ camera }) => {
    if (!markerRef.current || !visible) return;
    const isVis = isElevatedObjectVisible(currentPos, camera.position, 1.0);
    if (isVisibleRef.current !== isVis) {
      isVisibleRef.current = isVis;
      markerRef.current.visible = isVis;
    }
  });

  if (!visible) return null;

  return (
    <group>
      {/* Orbital Inclination Path Line */}
      <line geometry={orbitGeometry}>
        <lineBasicMaterial color={ISS_COLOR} transparent opacity={0.25} />
      </line>

      {/* ISS 3D Station Marker */}
      <group
        ref={markerRef}
        position={currentPos}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        {/* Core Pulsing Station Node */}
        <mesh>
          <sphereGeometry args={[0.012, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Solar Array Wings */}
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.038, 0.008, 0.002]} />
          <meshBasicMaterial color={ISS_COLOR} />
        </mesh>

        {/* Glowing Halo */}
        <mesh scale={hovered ? 1.6 : 1.2}>
          <ringGeometry args={[0.015, 0.022, 16]} />
          <meshBasicMaterial color={ISS_COLOR} transparent opacity={hovered ? 0.9 : 0.5} side={THREE.DoubleSide} />
        </mesh>

        {/* Station Telemetry HUD Tooltip on Hover */}
        {hovered && isVisibleRef.current && (
          <Html center distanceFactor={2.4} position={[0, 0.035, 0]} style={{ pointerEvents: 'none' }}>
            <div className="pointer-events-none select-none whitespace-nowrap rounded border border-cyan-400 bg-black/90 px-2 py-1 font-mono text-[9px] text-cyan-300 shadow-[0_0_12px_rgba(0,240,255,0.4)] backdrop-blur-md">
              <div className="font-bold text-white flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                ISS (ZARYA) #25544
              </div>
              <div className="text-white/70 mt-0.5">
                {lat.toFixed(2)}°, {lng.toFixed(2)}° • Alt: {Math.round(altKm)} km
              </div>
              <div className="text-cyan-400/90 text-[8px]">
                Vel: {Math.round(vel).toLocaleString()} km/h
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
