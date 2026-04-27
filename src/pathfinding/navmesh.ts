import { waypointMap, adjacency, HOTEL, type Waypoint } from '../constants/hotel.config';

type Vec3 = { x: number; y: number; z: number };

// ── BFS on the waypoint graph ──────────────────────────────────────────────
function bfsPath(startId: string, goalId: string): string[] {
  if (startId === goalId) return [goalId];
  const queue: string[][] = [[startId]];
  const visited = new Set<string>([startId]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    const node = path[path.length - 1];
    for (const neighbor of (adjacency.get(node) ?? [])) {
      if (visited.has(neighbor)) continue;
      const newPath = [...path, neighbor];
      if (neighbor === goalId) return newPath;
      visited.add(neighbor);
      queue.push(newPath);
    }
  }
  return [goalId]; // fallback — direct
}

// ── Nearest waypoint ──────────────────────────────────────────────────────
export function nearestWaypoint(pos: Vec3): Waypoint {
  let best: Waypoint = HOTEL.waypoints[0];
  let bestDist = Infinity;
  for (const w of HOTEL.waypoints) {
    const d = Math.hypot(w.x - pos.x, w.z - pos.z);
    if (d < bestDist) { bestDist = d; best = w; }
  }
  return best;
}

// ── findPath: snap to waypoint graph, BFS, convert to Vec3 list ───────────
export function findPath(from: Vec3, to: Vec3): Vec3[] {
  const fromWp = nearestWaypoint(from);
  const toWp   = nearestWaypoint(to);
  const ids    = bfsPath(fromWp.id, toWp.id);
  return ids.map(id => {
    const w = waypointMap.get(id)!;
    return { x: w.x, y: 0, z: w.z };
  });
}

// ── Exit convenience ──────────────────────────────────────────────────────
export const EXIT_WAYPOINTS = [
  { id: 'W1', x: -28, z: -18 },   // exit_nw
  { id: 'E3', x:  28, z:  18 },   // exit_se
];

export function findPathToNearestExit(from: Vec3): Vec3[] {
  let bestPath: Vec3[] = [];
  let bestLen = Infinity;
  for (const exit of EXIT_WAYPOINTS) {
    const path = findPath(from, { x: exit.x, y: 0, z: exit.z });
    if (path.length < bestLen) { bestLen = path.length; bestPath = path; }
  }
  return bestPath;
}

// ── Directional exit (away from fire) ────────────────────────────────────
export function findPathToSafeExit(from: Vec3, firePos: Vec3): Vec3[] {
  // Prefer the exit on the opposite side from the fire
  const sorted = [...EXIT_WAYPOINTS].sort((a, b) => {
    const da = Math.hypot(a.x - firePos.x, a.z - firePos.z);
    const db = Math.hypot(b.x - firePos.x, b.z - firePos.z);
    return db - da; // furthest from fire first
  });
  return findPath(from, { x: sorted[0].x, y: 0, z: sorted[0].z });
}
