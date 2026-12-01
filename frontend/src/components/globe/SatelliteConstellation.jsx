import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SATELLITE_CONSTELLATION, getOrbitRingPoints, getSatelliteState } from '../../lib/satelliteOrbit.js';
import { isElevatedObjectVisible, isSurfacePointVisible } from '../../lib/occlusion.js';

function OrbitRing({ sat, isSelected }) {
  const points = useMemo(() => getOrbitRingPoints(sat), [sat]);
  const line = useMemo(() => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: sat.color,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    return new THREE.Line(geometry, material);
  }, [points, sat.color]);

  useEffect(() => {
    line.material.opacity = isSelected ? 0.85 : 0.28;
  }, [isSelected, line]);

  return <primitive object={line} />;
}

function SatelliteEntity({ sat, isSelected, isHovered, onSelect, onHover }) {
  const satRef = useRef();
  const beamRef = useRef();
  const nadirDiscRef = useRef();
  const pulseRef = useRef(0);

  const beamLine = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const mat = new THREE.LineBasicMaterial({
      color: sat.color,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    return new THREE.Line(geom, mat);
  }, [sat.color]);

  useEffect(() => {
    beamLine.material.opacity = isSelected ? 0.7 : 0.25;
  }, [isSelected, beamLine]);

  useFrame((state, delta) => {
    const satState = getSatelliteState(sat, Date.now());
    const isSatVisible = isElevatedObjectVisible(satState.pos, state.camera.position);
    const isNadirVisible = isSurfacePointVisible(satState.nadirPos, state.camera.position);

    if (satRef.current) {
      satRef.current.visible = isSatVisible;
      if (isSatVisible) {
        satRef.current.position.copy(satState.pos);
        satRef.current.lookAt(0, 0, 0); // nadir orientation toward earth center
      }
    }

    if (beamRef.current) {
      const beamVisible = isSatVisible || isNadirVisible;
      beamRef.current.visible = beamVisible;
      if (beamVisible) {
        const posAttr = beamRef.current.geometry.attributes.position;
        posAttr.setXYZ(0, satState.pos.x, satState.pos.y, satState.pos.z);
        posAttr.setXYZ(1, satState.nadirPos.x, satState.nadirPos.y, satState.nadirPos.z);
        posAttr.needsUpdate = true;
      }
    }

    if (nadirDiscRef.current) {
      nadirDiscRef.current.visible = isNadirVisible;
      if (isNadirVisible) {
        nadirDiscRef.current.position.copy(satState.nadirPos);
        nadirDiscRef.current.lookAt(0, 0, 0);

        pulseRef.current += delta * 3;
        const s = 1 + 0.2 * Math.sin(pulseRef.current);
        nadirDiscRef.current.scale.set(s, s, s);
      }
    }
  });

  const satColor = new THREE.Color(sat.color);

  return (
    <group>
      {/* Sensor Nadir Track Line down to Earth */}
      <primitive object={beamLine} ref={beamRef} />

      {/* Earth Surface Nadir Swath Target */}
      <group ref={nadirDiscRef}>
        <mesh>
          <ringGeometry args={[0.015, 0.035, 24]} />
          <meshBasicMaterial
            color={sat.color}
            transparent
            opacity={isSelected ? 0.8 : 0.4}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Satellite Body in Orbit */}
      <group
        ref={satRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect?.(sat);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.(sat.id);
        }}
        onPointerOut={() => onHover?.(null)}
      >
        {/* Large invisible click / hover target disc */}
        <mesh>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {/* Satellite main bus / payload */}
        <mesh>
          <boxGeometry args={[0.024, 0.024, 0.04]} />
          <meshStandardMaterial color="#c0c5cc" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Solar Arrays Left & Right */}
        <mesh position={[0.05, 0, 0]}>
          <boxGeometry args={[0.065, 0.018, 0.003]} />
          <meshStandardMaterial color="#1a4b88" metalness={0.9} roughness={0.1} emissive="#0a2040" />
        </mesh>
        <mesh position={[-0.05, 0, 0]}>
          <boxGeometry args={[0.065, 0.018, 0.003]} />
          <meshStandardMaterial color="#1a4b88" metalness={0.9} roughness={0.1} emissive="#0a2040" />
        </mesh>

        {/* Nadir Sensor Aperture */}
        <mesh position={[0, 0, 0.022]}>
          <cylinderGeometry args={[0.008, 0.008, 0.006, 16]} rotation={[Math.PI / 2, 0, 0]} />
          <meshBasicMaterial color={sat.color} />
        </mesh>

        {/* Status Beacon LED */}
        <mesh position={[0, 0.016, 0]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <meshBasicMaterial color={sat.color} />
        </mesh>

        {/* Selection Aura */}
        {(isSelected || isHovered) && (
          <mesh>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color={sat.color} transparent opacity={0.3} wireframe />
          </mesh>
        )}
      </group>
    </group>
  );
}

export default function SatelliteConstellation({
  selectedSatelliteId,
  onSelectSatellite,
  showOrbits = true,
  hoverId,
  setHoverId,
}) {
  return (
    <group name="satellite-constellation">
      {SATELLITE_CONSTELLATION.map((sat) => (
        <group key={sat.id}>
          {showOrbits && (
            <OrbitRing sat={sat} isSelected={selectedSatelliteId === sat.id} />
          )}
          <SatelliteEntity
            sat={sat}
            isSelected={selectedSatelliteId === sat.id}
            isHovered={hoverId === sat.id}
            onSelect={onSelectSatellite}
            onHover={setHoverId}
          />
        </group>
      ))}
    </group>
  );
}

