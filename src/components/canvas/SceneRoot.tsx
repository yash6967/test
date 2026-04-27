import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { HotelShell } from '../hotel/HotelShell';
import { AgentLayer } from '../agents/AgentLayer';
import { FireLayer } from '../hazards/FireLayer';

export function SceneRoot() {
  return (
    <div className="absolute inset-0 w-full h-full bg-slate-900">
      <Canvas shadows camera={{ position: [0, 45, 35], fov: 60 }}>
        <Suspense fallback={null}>
          <HotelShell />
          <AgentLayer />
          <FireLayer />
        </Suspense>
      </Canvas>
    </div>
  );
}
