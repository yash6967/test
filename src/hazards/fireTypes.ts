export interface Fire {
  id: string;
  position: { x: number; y: number; z: number };
  intensity: number; // 0.0 -> 1.0, grows over time
  damageRadius: number; // starts small, grows with intensity
}
