import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';

function QuakeMarker({ event, hovered, onHover }) {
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

  return (
    <group
      ref={meshRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(event);
      }}
      onPointerOut={() => onHover?.(null)}
    >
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

      {hovered && isVisRef.current && (
        <Html center distanceFactor={2.5} position={[0, 0.02, 0]} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-amber-500/60 bg-black/90 px-1.5 py-0.5 font-mono text-[8px] text-amber-200 shadow-md backdrop-blur-sm">
            <span className="font-bold text-white">M {mag.toFixed(1)}</span> • {place} • <span className="text-white/60">{depth.toFixed(0)} km</span>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function SeismicLayer({ usgsData, emscData, visible = true }) {
  const [hoveredQuake, setHoveredQuake] = useState(null);

  const quakes = useMemo(() => {
    const list = [];
    if (usgsData?.features) list.push(...usgsData.features.slice(0, 30));
    if (emscData?.features) list.push(...emscData.features.slice(0, 15));
    return list;
  }, [usgsData, emscData]);

  if (!visible || quakes.length === 0) return null;

  return (
    <group>
      {quakes.map((q, i) => (
        <QuakeMarker
          key={q.id || `quake-${i}`}
          event={q}
          hovered={hoveredQuake?.id === q.id}
          onHover={setHoveredQuake}
        />
      ))}
    </group>
  );
}
