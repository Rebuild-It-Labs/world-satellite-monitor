import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { latLngToVec3, surfaceQuaternion } from '../../lib/geo.js';
import { isSurfacePointVisible } from '../../lib/occlusion.js';

const GOLD_COLOR = '#f5b800';
const VAULT_COLOR = '#d91424';

function BankNodeMarker({ bank, hovered, onHover }) {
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

  return (
    <group
      ref={meshRef}
      position={pos}
      quaternion={quat}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.(bank);
      }}
      onPointerOut={() => onHover?.(null)}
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

      {/* Bank Ranking Badge */}
      {isVisRef.current && (
        <Html center distanceFactor={2.7} position={[0, 0.022, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
          <div className="pointer-events-none select-none flex items-center gap-1 rounded border border-amber-400/50 bg-black/85 px-1.5 py-0.5 font-mono text-[8px] font-bold text-amber-300 shadow-md backdrop-blur-sm whitespace-nowrap">
            <span className="text-red-500 font-extrabold">#{bank.rank}</span>
            <span>{bank.name.split(' ')[0]}</span>
            <span className="text-white/60">${bank.aumBillion}B</span>
          </div>
        </Html>
      )}

      {/* Detailed Tooltip on Hover */}
      {hovered && isVisRef.current && (
        <Html center distanceFactor={2.4} position={[0, 0.046, 0]} style={{ pointerEvents: 'none', userSelect: 'none' }}>
          <div className="pointer-events-none select-none whitespace-nowrap rounded border border-red-500/70 bg-black/95 px-2 py-1.5 font-mono text-[9px] text-white shadow-xl backdrop-blur-md">
            <div className="font-bold flex items-center justify-between gap-3 text-amber-400">
              <span>👑 RANK #{bank.rank} PRIVATE BANK</span>
              <span className="rounded bg-red-600/30 px-1 py-0.2 text-[8px] text-red-300">{bank.tier}</span>
            </div>
            <div className="text-white font-semibold mt-0.5">{bank.name}</div>
            <div className="text-white/70 text-[8.5px] mt-0.5">
              AUM: <span className="font-bold text-amber-300">${bank.aumBillion} Billion</span> • HQ: {bank.hq}
            </div>
            <div className="text-white/50 text-[8px] flex items-center justify-between mt-1 pt-1 border-t border-white/10">
              <span>Vault: <span className="text-red-400 font-bold">{bank.vaultStatus}</span></span>
              <span>Liquidity: <span className="text-emerald-400">{bank.liquidity}</span></span>
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function BankingMarketsLayer({ bankingData, visible = true }) {
  const [hoveredBank, setHoveredBank] = useState(null);

  const banks = useMemo(() => {
    if (!bankingData?.rankings) return [];
    return bankingData.rankings;
  }, [bankingData]);

  if (!visible || banks.length === 0) return null;

  return (
    <group>
      {banks.map((b) => (
        <BankNodeMarker
          key={b.rank}
          bank={b}
          hovered={hoveredBank?.rank === b.rank}
          onHover={setHoveredBank}
        />
      ))}
    </group>
  );
}
