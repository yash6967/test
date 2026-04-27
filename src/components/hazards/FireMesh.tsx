import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Fire } from '../../hazards/fireTypes';

export function FireMesh({ fire }: { fire: Fire }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    if (meshRef.current) {
      // Add a slight flicker/pulsate effect based on time and intensity
      const scaleBase = fire.damageRadius;
      const pulse = Math.sin(clock.getElapsedTime() * 10) * 0.1 * fire.intensity;
      const scale = scaleBase + pulse;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <mesh ref={meshRef} position={[fire.position.x, 0.5, fire.position.z]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial 
        color="#ff4400" 
        emissive="#ff2200" 
        emissiveIntensity={fire.intensity * 2}
        transparent 
        opacity={0.8} 
      />
    </mesh>
  );
}
