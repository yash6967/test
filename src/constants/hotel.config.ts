// ─────────────────────────────────────────────────────────────────────────────
// HOTEL CONFIG  –  Complex labyrinthine floor plan
// Coordinate system:  X runs West(-) → East(+),  Z runs North(-) → South(+)
// Floor spans X: -30 to +30,  Z: -20 to +20
// ─────────────────────────────────────────────────────────────────────────────

export const HOTEL = {
  floorWidth: 60,
  floorDepth: 40,
  floorHeight: 3.5,
  wallThickness: 0.4,
  wallOpacity: 0.55,

  // ── Exits – tucked into corners so they're hard to find ──────────────────
  exits: [
    { id: 'exit_nw', x: -28, z: -18 },   // North-West corner
    { id: 'exit_se', x:  28, z:  18 },   // South-East corner
  ],

  // ── Room rectangles  [cx, cz, w, d]  (centre, full width, full depth) ─────
  rooms: [
    // ─ North wing ─
    { id: 'R101', cx: -24, cz: -16, w: 8,  d: 6  },
    { id: 'R102', cx: -14, cz: -16, w: 8,  d: 6  },
    { id: 'R103', cx:  -4, cz: -16, w: 8,  d: 6  },
    { id: 'R104', cx:   6, cz: -16, w: 8,  d: 6  },
    { id: 'R105', cx:  18, cz: -16, w: 10, d: 6  },

    // ─ South wing ─
    { id: 'R201', cx: -24, cz:  16, w: 8,  d: 6  },
    { id: 'R202', cx: -14, cz:  16, w: 8,  d: 6  },
    { id: 'R203', cx:  -4, cz:  16, w: 8,  d: 6  },
    { id: 'R204', cx:   6, cz:  16, w: 8,  d: 6  },
    { id: 'R205', cx:  18, cz:  16, w: 10, d: 6  },

    // ─ East hub / utility rooms ─
    { id: 'R301', cx:  24, cz:  -6, w: 10, d: 6  },
    { id: 'R302', cx:  24, cz:   6, w: 10, d: 6  },

    // ─ West hub / lobby ─
    { id: 'LOBBY', cx: -24, cz: 0,  w: 8,  d: 10 },

    // ─ Central cluster (creates dead-end pockets) ─
    { id: 'R401', cx:  2, cz: -6,  w: 6,  d: 5  },
    { id: 'R402', cx:  2, cz:  6,  w: 6,  d: 5  },
  ],

  // ── Wall segments  [x1,z1 → x2,z2]  (axis-aligned) ─────────────────────
  // These are rendered as thin box geometry and also used by pathfinding
  // to prune waypoint edges that cross a wall.
  walls: [
    // ═══ Outer perimeter ═══
    { x1: -30, z1: -20, x2:  30, z2: -20 }, // North outer
    { x1: -30, z1:  20, x2:  30, z2:  20 }, // South outer
    { x1: -30, z1: -20, x2: -30, z2:  20 }, // West outer
    { x1:  30, z1: -20, x2:  30, z2:  20 }, // East outer

    // ═══ North corridor divider (z = -10) ═══
    { x1: -30, z1: -10, x2: -20, z2: -10 },
    { x1: -16, z1: -10, x2:  -8, z2: -10 },
    { x1:  -2, z1: -10, x2:   4, z2: -10 },
    { x1:   8, z1: -10, x2:  14, z2: -10 },
    { x1:  20, z1: -10, x2:  30, z2: -10 },

    // ═══ South corridor divider (z = +10) ═══
    { x1: -30, z1:  10, x2: -20, z2:  10 },
    { x1: -16, z1:  10, x2:  -8, z2:  10 },
    { x1:  -2, z1:  10, x2:   4, z2:  10 },
    { x1:   8, z1:  10, x2:  14, z2:  10 },
    { x1:  20, z1:  10, x2:  30, z2:  10 },

    // ═══ Vertical room dividers – North wing ═══
    { x1: -20, z1: -20, x2: -20, z2: -14 },  // Between R101 & R102 (gap = door)
    { x1: -10, z1: -20, x2: -10, z2: -12 },
    { x1:  -0, z1: -20, x2:  -0, z2: -14 },
    { x1:  10, z1: -20, x2:  10, z2: -12 },

    // ═══ Vertical room dividers – South wing ═══
    { x1: -20, z1:  20, x2: -20, z2:  14 },
    { x1: -10, z1:  20, x2: -10, z2:  12 },
    { x1:   0, z1:  20, x2:   0, z2:  14 },
    { x1:  10, z1:  20, x2:  10, z2:  12 },

    // ═══ Central island walls (creates loops + dead ends) ═══
    { x1: -2, z1: -8,  x2:  6, z2: -8  },
    { x1:  6, z1: -8,  x2:  6, z2:  8  },
    { x1: -2, z1:  8,  x2:  6, z2:  8  },
    { x1: -2, z1: -4,  x2: -2, z2: -8  },
    { x1: -2, z1:  4,  x2: -2, z2:  8  },
    // Dead-end spur going west from island
    { x1: -8, z1: -4,  x2: -2, z2: -4  },
    { x1: -8, z1:  4,  x2: -2, z2:  4  },
    { x1: -8, z1: -4,  x2: -8, z2:  4  },  // closes the dead-end box

    // ═══ East hub divider ═══
    { x1:  18, z1: -10, x2:  18, z2:  10 },
    { x1:  18, z1:  -2, x2:  30, z2:  -2 }, // splits R301 / R302
    { x1:  18, z1:   2, x2:  30, z2:   2 }, // narrow gap = tricky door

    // ═══ West Lobby walls ═══
    { x1: -20, z1: -5, x2: -20, z2:  5 },   // Lobby east wall
    { x1: -28, z1: -5, x2: -20, z2: -5 },   // Lobby north inner
    { x1: -28, z1:  5, x2: -20, z2:  5 },   // Lobby south inner
  ],

  // ── Waypoint graph for pathfinding ────────────────────────────────────────
  // Each node = { id, x, z }.  Edges connect navigable adjacent nodes.
  // Agents navigate hop-by-hop through this graph using BFS/Dijkstra.
  waypoints: [
    // West zone
    { id: 'W1', x: -28, z: -18 },  // ← Exit NW
    { id: 'W2', x: -26, z: -14 },
    { id: 'W3', x: -26, z:  -7 },
    { id: 'W4', x: -26, z:   0 },  // Lobby centre
    { id: 'W5', x: -26, z:   7 },
    { id: 'W6', x: -26, z:  14 },
    { id: 'W7', x: -22, z: -14 },
    { id: 'W8', x: -22, z:   0 },
    { id: 'W9', x: -22, z:  14 },

    // North corridor (z = -12)
    { id: 'N1', x: -18, z: -12 },
    { id: 'N2', x: -14, z: -12 },
    { id: 'N3', x:  -6, z: -12 },
    { id: 'N4', x:   2, z: -12 },
    { id: 'N5', x:   9, z: -12 },
    { id: 'N6', x:  16, z: -12 },
    { id: 'N7', x:  22, z: -12 },

    // South corridor (z = +12)
    { id: 'S1', x: -18, z:  12 },
    { id: 'S2', x: -14, z:  12 },
    { id: 'S3', x:  -6, z:  12 },
    { id: 'S4', x:   2, z:  12 },
    { id: 'S5', x:   9, z:  12 },
    { id: 'S6', x:  16, z:  12 },
    { id: 'S7', x:  22, z:  12 },

    // Central spine (z ≈ 0)
    { id: 'C1', x: -18, z:   0 },
    { id: 'C2', x: -12, z:   0 },
    { id: 'C3', x:  -8, z:   0 },
    { id: 'C4', x:  -4, z:   0 },  // dead-end pocket entrance
    { id: 'C5', x:   0, z:   0 },  // island west side
    { id: 'C6', x:  14, z:   0 },
    { id: 'C7', x:  18, z:   0 },  // East hub entrance

    // Island interior dead-end
    { id: 'D1', x:  -5, z:  -2 },
    { id: 'D2', x:  -5, z:   2 },
    { id: 'D3', x:  -6, z:   0 },  // spur dead-end

    // East hub
    { id: 'E1', x:  22, z:  -6 },
    { id: 'E2', x:  22, z:   6 },
    { id: 'E3', x:  28, z:  18 },  // ← Exit SE
    { id: 'E4', x:  26, z:  12 },
    { id: 'E5', x:  26, z:  -6 },

    // Cross-connectors (N↔C↔S vertical links)
    { id: 'V1', x: -18, z:  -6 },
    { id: 'V2', x: -18, z:   6 },
    { id: 'V3', x: -12, z:  -6 },
    { id: 'V4', x: -12, z:   6 },
    { id: 'V5', x:   9, z:  -6 },
    { id: 'V6', x:   9, z:   6 },
    { id: 'V7', x:  16, z:  -6 },
    { id: 'V8', x:  16, z:   6 },
  ],

  waypointEdges: [
    // West zone verticals
    ['W1','W2'], ['W2','W3'], ['W3','W4'], ['W4','W5'], ['W5','W6'],
    ['W2','W7'], ['W7','N1'], ['W6','W9'], ['W9','S1'],
    ['W4','W8'], ['W8','C1'],

    // North corridor
    ['N1','N2'], ['N2','N3'], ['N3','N4'], ['N4','N5'], ['N5','N6'], ['N6','N7'],
    ['N7','E5'],

    // South corridor
    ['S1','S2'], ['S2','S3'], ['S3','S4'], ['S4','S5'], ['S5','S6'], ['S6','S7'],
    ['S7','E4'],

    // Central spine
    ['C1','C2'], ['C2','C3'], ['C3','C4'], ['C4','C5'], ['C5','C6'], ['C6','C7'],

    // Cross (N↔spine↔S)
    ['N1','V1'], ['V1','C1'], ['V1','V2'], ['V2','C1'], ['V2','S1'],
    ['N2','V3'], ['V3','C2'], ['V4','C2'], ['V4','S2'], ['V3','V4'],
    ['N5','V5'], ['V5','C6'], ['V6','C6'], ['V6','S5'], ['V5','V6'],
    ['N6','V7'], ['V7','C6'], ['V8','C6'], ['V8','S6'], ['V7','V8'],

    // Dead-end island spur
    ['C4','D1'], ['C4','D2'], ['D1','D3'], ['D2','D3'],

    // East hub
    ['C7','E1'], ['C7','E2'], ['E1','E5'], ['E2','E4'],
    ['E4','E3'], ['E4','S7'], ['E5','N7'],

    // Exit connections
    ['W1','W2'],   // exit NW already in west zone
    ['E3','E4'],   // exit SE already in east hub
  ],

  navGrid: { cellSize: 1 },
};

// Convenience maps for pathfinding
export type Waypoint = { id: string; x: number; z: number };
export const waypointMap = new Map<string, Waypoint>(
  HOTEL.waypoints.map(w => [w.id, w])
);

// Build adjacency list
export const adjacency = new Map<string, string[]>();
for (const [a, b] of HOTEL.waypointEdges) {
  if (!adjacency.has(a)) adjacency.set(a, []);
  if (!adjacency.has(b)) adjacency.set(b, []);
  adjacency.get(a)!.push(b);
  adjacency.get(b)!.push(a);
}
