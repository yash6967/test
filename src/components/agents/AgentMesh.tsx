import type { Agent } from '../../agents/agentTypes';
import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function AgentMesh({ agent }: { agent: Agent }) {
  const getAgentColor = () => {
    if (agent.status === 'trapped') return '#EF4444';
    if (agent.status === 'injured') return '#F59E0B';
    if (agent.status === 'rescued') return '#A78BFA';
    if (agent.role === 'firefighter') return '#FFD700'; // Gold
    if (agent.role === 'staff') return '#3B82F6';
    return '#10B981';
  };

  const isFirefighter = agent.role === 'firefighter';
  const radius = isFirefighter ? 0.65 : 0.5;

  return (
    <mesh position={[agent.position.x, radius, agent.position.z]} castShadow>
      <sphereGeometry args={[radius, 16, 16]} />
      <meshStandardMaterial 
        color={getAgentColor()} 
        emissive={isFirefighter ? '#FFD700' : undefined}
        emissiveIntensity={isFirefighter ? 0.5 : 0}
      />
    </mesh>
  );
}

// Tether line between firefighter and rescued guest
export function TetherLine({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) {
  const ref = useRef<THREE.BufferGeometry>(null);
  
  useFrame(() => {
    if (ref.current) {
      const points = [from, to];
      ref.current.setFromPoints(points);
    }
  });

  return (
    <line>
      <bufferGeometry ref={ref} />
      <lineBasicMaterial color="#FFD700" linewidth={2} transparent opacity={0.7} />
    </line>
  );
}
