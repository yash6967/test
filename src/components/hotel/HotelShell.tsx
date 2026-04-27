import { useFrame } from '@react-three/fiber';
import { useSimStore } from '../../store/useSimStore';
import { HOTEL } from '../../constants/hotel.config';
import { OrbitControls } from '@react-three/drei';
import { useMemo } from 'react';

// ── Wall segment renderer ─────────────────────────────────────────────────
function WallSegment({ x1, z1, x2, z2 }: { x1: number; z1: number; x2: number; z2: number }) {
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const isHoriz = z1 === z2;
  const len = isHoriz ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
  const w   = isHoriz ? len : HOTEL.wallThickness;
  const d   = isHoriz ? HOTEL.wallThickness : len;
  return (
    <mesh position={[cx, HOTEL.floorHeight / 2, cz]} castShadow>
      <boxGeometry args={[w, HOTEL.floorHeight, d]} />
      <meshStandardMaterial color="#4a5568" transparent opacity={HOTEL.wallOpacity} />
    </mesh>
  );
}

// ── Room label tile ──────────────────────────────────────────────────────
function RoomTile({ cx, cz, w, d, id: _id }: { cx: number; cz: number; w: number; d: number; id: string }) {
  const isLobby = _id === 'LOBBY';
  return (
    <mesh position={[cx, 0.01, cz]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w - 0.6, d - 0.6]} />
      <meshStandardMaterial 
        color={isLobby ? '#1e3a5f' : '#1a1a2e'} 
        transparent 
        opacity={0.7} 
      />
    </mesh>
  );
}

// ── Exit zone ────────────────────────────────────────────────────────────
function ExitZone({ x, z, id: _id }: { x: number; z: number; id: string }) {
  return (
    <group position={[x, 0, z]}>
      {/* Glowing floor patch */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 3]} />
        <meshStandardMaterial color="#22c55e" transparent opacity={0.6} emissive="#22c55e" emissiveIntensity={0.4} />
      </mesh>
      {/* Vertical marker beacon */}
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[0.3, 3, 0.3]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

// ── Waypoint debug dots (dev only) ───────────────────────────────────────
function WaypointDots() {
  const dots = useMemo(() => HOTEL.waypoints.map(w => (
    <mesh key={w.id} position={[w.x, 0.05, w.z]}>
      <sphereGeometry args={[0.15, 8, 8]} />
      <meshStandardMaterial color="#6366f1" transparent opacity={0.5} />
    </mesh>
  )), []);
  return <>{dots}</>;
}

export function HotelShell() {
  const tickSim = useSimStore((state) => state.tickSim);

  useFrame((_, delta) => {
    tickSim(Math.min(delta, 0.1));
  });

  return (
    <>
      <OrbitControls makeDefault />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 30, 10]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-25, 5, 0]}  intensity={0.4} color="#6080ff" />
      <pointLight position={[ 25, 5, 0]}  intensity={0.4} color="#ff8060" />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[HOTEL.floorWidth, HOTEL.floorDepth]} />
        <meshStandardMaterial color="#1c1c2e" />
      </mesh>

      {/* Floor grid lines */}
      <gridHelper 
        args={[HOTEL.floorWidth, HOTEL.floorWidth, '#333355', '#222244']} 
        position={[0, 0.005, 0]} 
      />

      {/* Room tiles */}
      {HOTEL.rooms.map(r => (
        <RoomTile key={r.id} cx={r.cx} cz={r.cz} w={r.w} d={r.d} id={r.id} />
      ))}

      {/* All wall segments */}
      {HOTEL.walls.map((w, i) => (
        <WallSegment key={i} x1={w.x1} z1={w.z1} x2={w.x2} z2={w.z2} />
      ))}

      {/* Exit zones */}
      {HOTEL.exits.map(e => (
        <ExitZone key={e.id} x={e.x} z={e.z} id={e.id} />
      ))}

      {/* Waypoint debug dots */}
      <WaypointDots />
    </>
  );
}
