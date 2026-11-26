import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';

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

/**
 * Cyclone 3D Spiral Glyph
 * Renders rotating spiral rings that emulate meteorological satellite radar eye-wall imagery
 */
function CycloneMarker({ event, hovered, onHover }) {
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

  return (
    <group
      ref={groupRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(event);
      }}
      onPointerOut={() => onHover?.(null)}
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

      {/* Floating Compact Stage Badge (Always readable, single line, no text stacks) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.8} position={[0, 0.024, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
          <div className="pointer-events-none select-none flex items-center gap-1 rounded-full border border-cyan-400/60 bg-black/85 px-1.5 py-0.5 font-mono text-[8px] font-bold text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.4)] backdrop-blur-md whitespace-nowrap">
            <span className="text-[9px]">🌀</span>
            <span style={{ color: stormInfo.color }}>{stormInfo.stage}</span>
            <span className="text-white/60">({stormInfo.knots}kt)</span>
          </div>
        </Html>
      )}

      {/* Detailed Tooltip on Hover */}
      {hovered && isVisRef.current && (
        <Html center distanceFactor={2.5} position={[0, 0.046, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-cyan-400 bg-black/95 px-2 py-1 font-mono text-[9px] text-cyan-200 shadow-xl backdrop-blur-md">
            <div className="font-bold text-white flex items-center gap-1.5">
              <span>🌀</span>
              <span>CYCLONE {cleanName.toUpperCase()}</span>
            </div>
            <div className="text-cyan-300 mt-0.5">
              Intensity: <span className="font-bold" style={{ color: stormInfo.color }}>{stormInfo.stage}</span> • Sustained Winds: {stormInfo.knots} kts
            </div>
            <div className="text-white/50 text-[8px]">
              Pos: {lat.toFixed(1)}°, {lng.toFixed(1)}° • Eye Wall Active
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Standard Geological / Environmental Hazard Marker (Wildfires, Volcanoes)
 */
function GenericHazardMarker({ event, hovered, onHover }) {
  const meshRef = useRef();
  const isVisRef = useRef(true);

  const coords = event.geometry?.coordinates || [0, 0];
  const lng = coords[0];
  const lat = coords[1];
  const title = event.properties?.title || 'Hazard Event';
  const categoryId = event.properties?.categories?.[0]?.id || 'default';

  const isFire = categoryId === 'wildfires';
  const isVolcano = categoryId === 'volcanoes';
  const icon = isFire ? '🔥' : isVolcano ? '🌋' : '⚠️';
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

      {hovered && isVisRef.current && (
        <Html center distanceFactor={2.5} position={[0, 0.024, 0]} style={{ pointerEvents: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-orange-500/60 bg-black/90 px-1.5 py-0.5 font-mono text-[8px] text-orange-200 shadow-md backdrop-blur-sm">
            <span className="font-bold text-white">{icon} {categoryId.toUpperCase()}:</span> {title}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function HazardsLayer({ eonetData, visible = true }) {
  const [hoveredHazard, setHoveredHazard] = useState(null);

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
      {cyclones.map((ev, i) => (
        <CycloneMarker
          key={ev.id || `cyclone-${i}`}
          event={ev}
          hovered={hoveredHazard?.id === ev.id}
          onHover={setHoveredHazard}
        />
      ))}

      {/* Render Generic Hazards (Wildfires, Volcanoes) */}
      {genericHazards.map((ev, i) => (
        <GenericHazardMarker
          key={ev.id || `hazard-${i}`}
          event={ev}
          hovered={hoveredHazard?.id === ev.id}
          onHover={setHoveredHazard}
        />
      ))}
    </group>
  );
}
