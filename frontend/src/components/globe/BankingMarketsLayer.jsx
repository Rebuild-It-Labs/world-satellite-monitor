import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';
import FeedIcon from '../ui/FeedIcon.jsx';

const GOLD_COLOR = '#f5b800';
const VAULT_COLOR = '#d91424';

function BankNodeMarker({ bank, hovered, onHover, onSelect, markerKey }) {
  const meshRef = useRef();
  const ringRef = useRef();
  const isVisRef = useRef(true);

  const pos = useMemo(() => latLngToVec3(bank.lat, bank.lng, 1.0032), [bank.lat, bank.lng]);
  const quat = useMemo(() => surfaceQuaternion(bank.lat, bank.lng), [bank.lat, bank.lng]);

  useFrame(({ clock, camera }) => {
    const isVis = isSurfacePointVisible(pos, camera.position);
    if (isVisRef.current !== isVis) {
      isVisRef.current = isVis;
      if (meshRef.current) meshRef.current.visible = isVis;
    }
    if (!isVis || !ringRef.current) return;
    const t = clock.getElapsedTime() * 2 + bank.rank;
    const pulse = 1 + Math.sin(t) * 0.25;
    ringRef.current.scale.set(pulse, pulse, 1);
  });

  const handleSelect = (e) => {
    e.stopPropagation();
    onSelect?.({
      kind: 'banking',
      id: `bank-${bank.rank}`,
      resourceId: 'finance_banking',
      title: bank.name,
      subtitle: `Rank #${bank.rank} Global Private Bank • ${bank.hq}`,
      icon: 'landmark',
      color: GOLD_COLOR,
      badge: `RANK #${bank.rank}`,
      lat: bank.lat,
      lng: bank.lng,
      metrics: [
        { label: 'ASSETS UNDER MGMT', value: `$${bank.aumBillion}B`, highlight: true },
        { label: 'TIER', value: bank.tier || 'TIER 1' },
        { label: 'HEADQUARTERS', value: bank.hq || 'Global' },
        { label: 'VAULT STATUS', value: bank.vaultStatus || 'SECURED' },
        { label: 'LIQUIDITY', value: bank.liquidity || 'HIGH' },
      ],
      description: `Global private banking capital hub ranked #${bank.rank} by Assets Under Management.`,
      links: [
        { label: 'Institution Profile Search', url: `https://www.google.com/search?q=${encodeURIComponent(bank.name + ' private banking AUM')}`, description: 'Financial reports and institutional filings' },
        { label: 'BIS Global Liquidity Indicators', url: 'https://www.bis.org/statistics/gli.htm', description: 'Bank for International Settlements liquidity telemetry' },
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
      <mesh visible={false}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Center Gold Coin Node */}
      <mesh>
        <circleGeometry args={[0.007, 16]} />
        <meshBasicMaterial color={GOLD_COLOR} depthWrite={false} />
      </mesh>

      {/* Pulsing Vault Security Ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.009, 0.013, 20]} />
        <meshBasicMaterial color={VAULT_COLOR} transparent opacity={0.8} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* Compact Bare Vector Symbol Only (No Circle, No Title) */}
      {isVisRef.current && (
        <Html center distanceFactor={2.7} position={[0, 0.014, 0]} style={{ pointerEvents: 'auto', userSelect: 'none' }}>
          <button
            type="button"
            onClick={handleSelect}
            onPointerEnter={() => onHover?.(markerKey)}
            onPointerLeave={() => onHover?.(null)}
            aria-label="Inspect banking hub"
            className={`flex items-center justify-center bg-transparent text-amber-400 transition-transform ${
              hovered ? 'scale-125' : 'hover:scale-110'
            }`}
            style={{ filter: 'drop-shadow(0 0 3px rgba(0,0,0,0.95))' }}
          >
            <FeedIcon name="landmark" className="h-2.5 w-2.5" />
          </button>
        </Html>
      )}
    </group>
  );
}

export default function BankingMarketsLayer({ bankingData, visible = true, onSelect, onHoverChange }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const handleHover = (key) => {
    setHoveredKey(key);
    onHoverChange?.(Boolean(key));
  };

  const banks = useMemo(() => {
    if (!bankingData?.rankings) return [];
    return bankingData.rankings;
  }, [bankingData]);

  if (!visible || banks.length === 0) return null;

  return (
    <group>
      {banks.map((b, i) => {
        const key = b.rank ?? `bank-${i}`;
        return (
          <BankNodeMarker
            key={key}
            markerKey={key}
            bank={b}
            hovered={hoveredKey === key}
            onHover={handleHover}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}
