import type { Agent } from './agentTypes';

let idCounter = 0;

// Spawn agents at waypoints that correspond to room interiors
// Using room centre X/Z offsets so they start well inside rooms
const GUEST_SPAWN_ZONES = [
  { x: -24, z: -16 }, { x: -14, z: -16 }, { x: -4, z: -16 },
  { x:   6, z: -16 }, { x:  18, z: -16 },
  { x: -24, z:  16 }, { x: -14, z:  16 }, { x:  -4, z:  16 },
  { x:   6, z:  16 }, { x:  18, z:  16 },
  { x:   2, z:  -6 }, { x:   2, z:   6 },
  { x:  24, z:  -6 }, { x:  24, z:   6 },
];

const STAFF_SPAWN_ZONES = [
  { x: -24, z:  0 },  // Lobby
  { x: -18, z:  0 },  // West corridor junction
  { x:  -4, z:  0 },  // Central spine
  { x:  14, z:  0 },  // East spine
  { x:  22, z:  0 },  // East hub
];

function jitter(base: { x: number; z: number }) {
  return {
    x: base.x + (Math.random() - 0.5) * 2.5,
    y: 0,
    z: base.z + (Math.random() - 0.5) * 2.5,
  };
}

export function createInitialAgents(): Agent[] {
  idCounter = 0;
  const agents: Agent[] = [];

  // 20 Guests – spread across all room zones
  for (let i = 0; i < 20; i++) {
    const zone = GUEST_SPAWN_ZONES[i % GUEST_SPAWN_ZONES.length];
    agents.push({
      id: `guest_${idCounter++}`,
      role: 'guest',
      status: 'healthy',
      position: jitter(zone),
      path: [],
      moveStatus: 'idle',
    });
  }

  // 5 Staff – spread across corridors
  for (let i = 0; i < 5; i++) {
    const zone = STAFF_SPAWN_ZONES[i % STAFF_SPAWN_ZONES.length];
    agents.push({
      id: `staff_${idCounter++}`,
      role: 'staff',
      status: 'healthy',
      position: jitter(zone),
      path: [],
      moveStatus: 'idle',
    });
  }

  return agents;
}
