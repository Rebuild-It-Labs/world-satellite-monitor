import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ISS_ORBIT_CONFIG, getIssOrbitRingPoints, getIssOrbitState } from '../../lib/satelliteOrbit.js';
import { isElevatedObjectVisible, isSurfacePointVisible } from '../../lib/occlusion.js';

const ISS_COLOR = ISS_ORBIT_CONFIG.color;

/**
 * IssOrbitLayer
 * Renders a multi-module 3D ISS replica using the same orbital propagation,
 * smooth lagging interpolation, nadir beam, and exact inclined orbit line as
 * Sentinel-2A/B and Landsat-8/9.
 */
export default function IssOrbitLayer({ issData, visible = true, onSelect, onHoverChange }) {
  const satRef = useRef();
  const beamRef = useRef();
  const nadirDiscRef = useRef();
  const pulseRef = useRef(0);
  const smoothedPosRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const orbitPoints = useMemo(() => getIssOrbitRingPoints(issData, 128), [issData]);
  const orbitLine = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    const mat = new THREE.LineBasicMaterial({
      color: ISS_COLOR,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    });
    return new THREE.Line(geom, mat);
  }, [orbitPoints]);

  const beamLine = useMemo(() => {
    const geom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const mat = new THREE.LineBasicMaterial({
      color: ISS_COLOR,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });
    return new THREE.Line(geom, mat);
  }, []);

  useEffect(() => {
    orbitLine.material.opacity = hovered ? 0.75 : 0.3;
    beamLine.material.opacity = hovered ? 0.65 : 0.25;
  }, [hovered, orbitLine, beamLine]);

  useFrame((state, delta) => {
    if (!visible) return;
    const issState = getIssOrbitState(issData, Date.now());

    // Smooth lagging interpolation toward propagated live orbital position
    if (!smoothedPosRef.current) {
      smoothedPosRef.current = issState.pos.clone();
    } else {
      smoothedPosRef.current.lerp(issState.pos, Math.min(1, delta * 4));
    }

    const curPos = smoothedPosRef.current;
    const isSatVisible = isElevatedObjectVisible(curPos, state.camera.position, 1.0);
    const isNadirVisible = isSurfacePointVisible(issState.nadirPos, state.camera.position);

    if (satRef.current) {
      satRef.current.visible = isSatVisible;
      if (isSatVisible) {
        satRef.current.position.copy(curPos);
        satRef.current.lookAt(0, 0, 0);
      }
    }

    if (beamRef.current) {
      const beamVisible = isSatVisible || isNadirVisible;
      beamRef.current.visible = beamVisible;
      if (beamVisible) {
        const posAttr = beamRef.current.geometry.attributes.position;
        posAttr.setXYZ(0, curPos.x, curPos.y, curPos.z);
        posAttr.setXYZ(1, issState.nadirPos.x, issState.nadirPos.y, issState.nadirPos.z);
        posAttr.needsUpdate = true;
      }
    }

    if (nadirDiscRef.current) {
      nadirDiscRef.current.visible = isNadirVisible;
      if (isNadirVisible) {
        nadirDiscRef.current.position.copy(issState.nadirPos);
        nadirDiscRef.current.lookAt(0, 0, 0);
        pulseRef.current += delta * 3;
        const s = 1 + 0.2 * Math.sin(pulseRef.current);
        nadirDiscRef.current.scale.set(s, s, s);
      }
    }
  });

  if (!visible) return null;

  const lat = issData?.latitude ?? 0;
  const lng = issData?.longitude ?? 0;
  const altKm = issData?.altitude ?? 420;
  const vel = issData?.velocity ?? 27580;

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect?.({
      kind: 'iss',
      id: 'iss-zarya-25544',
      resourceId: 'space_iss',
      title: 'ISS (Zarya) #25544',
      subtitle: 'International Space Station • LEO Telemetry',
      icon: 'satellite',
      color: ISS_COLOR,
      badge: 'NORAD 25544',
      lat,
      lng,
      metrics: [
        { label: 'ALTITUDE', value: `${Math.round(altKm)} km`, highlight: true },
        { label: 'VELOCITY', value: `${Math.round(vel).toLocaleString()} km/h` },
        { label: 'INCLINATION', value: '51.64°' },
        { label: 'VISIBILITY', value: (issData?.visibility || 'DAYLIGHT').toUpperCase() },
        { label: 'FOOTPRINT', value: `${Math.round(issData?.footprint || 4520)} km` },
      ],
      description: 'Live orbital state vector from WhereTheISS.at API (NORAD Catalog ID 25544).',
      links: [
        { label: 'NASA Spot The Station', url: 'https://spotthestation.nasa.gov/', description: 'Official NASA sighting opportunities & live tracker' },
        { label: 'Heavens-Above ISS Pass', url: `https://www.heavens-above.com/PassSummary.aspx?satid=25544&lat=${lat.toFixed(2)}&lng=${lng.toFixed(2)}`, description: 'Orbital pass predictions & sky charts' },
        { label: 'WhereTheISS.at API', url: 'https://api.wheretheiss.at/v1/satellites/25544', description: 'Raw JSON telemetry endpoint' },
      ],
    });
  };

  return (
    <group>
      {/* Exact Inclined Orbital Path Line */}
      <primitive object={orbitLine} />

      {/* Nadir Ground-Track Beam */}
      <primitive ref={beamRef} object={beamLine} />

      {/* Earth Surface Nadir Target Ring */}
      <group ref={nadirDiscRef}>
        <mesh>
          <ringGeometry args={[0.015, 0.032, 24]} />
          <meshBasicMaterial color={ISS_COLOR} transparent opacity={hovered ? 0.75 : 0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* 3D ISS Replica Spacecraft */}
      <group
        ref={satRef}
        onClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHoverChange?.(true);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHoverChange?.(false);
        }}
      >
        {/* Invisible click/hover target */}
        <mesh>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {/* Integrated Truss Structure (ITS) Main Backbone */}
        <mesh>
          <boxGeometry args={[0.11, 0.005, 0.005]} />
          <meshStandardMaterial color="#d4d8df" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Pressurized Habitation & Lab Core Modules (Zvezda / Destiny / Harmony) */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.007, 0.007, 0.056, 12]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Cross-Node Modules (Columbus / Kibo) */}
        <mesh position={[0, 0, 0.008]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0055, 0.0055, 0.032, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
        </mesh>

        {/* 4 Pairs of Dual-Wing Photovoltaic Solar Arrays (Port & Starboard) */}
        {[-0.048, -0.034, 0.034, 0.048].map((xPos) => (
          <group key={xPos} position={[xPos, 0, 0]}>
            <mesh position={[0, 0.024, 0]}>
              <boxGeometry args={[0.011, 0.042, 0.0018]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.9} roughness={0.12} emissive="#0a1f44" />
            </mesh>
            <mesh position={[0, -0.024, 0]}>
              <boxGeometry args={[0.011, 0.042, 0.0018]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.9} roughness={0.12} emissive="#0a1f44" />
            </mesh>
          </group>
        ))}

        {/* Thermal Radiator Panels */}
        {[-0.018, 0.018].map((xPos) => (
          <mesh key={`rad-${xPos}`} position={[xPos, 0, -0.014]}>
            <boxGeometry args={[0.008, 0.026, 0.0015]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.4} />
          </mesh>
        ))}

        {/* Nadir Cupola / Beacon */}
        <mesh position={[0, 0, 0.012]}>
          <sphereGeometry args={[0.0045, 10, 10]} />
          <meshBasicMaterial color={ISS_COLOR} />
        </mesh>

        {/* Selection / Hover Aura */}
        {hovered && (
          <mesh>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshBasicMaterial color={ISS_COLOR} transparent opacity={0.28} wireframe />
          </mesh>
        )}
      </group>
    </group>
  );
}
