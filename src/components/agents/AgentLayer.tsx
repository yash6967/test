import { useSimStore } from '../../store/useSimStore';
import { AgentMesh, TetherLine } from './AgentMesh';
import * as THREE from 'three';

export function AgentLayer() {
  const agents = useSimStore((state) => state.agents);

  // Find tether pairs: firefighter escorting a rescued guest
  const tethers: { from: THREE.Vector3; to: THREE.Vector3 }[] = [];
  agents.forEach(ff => {
    if (ff.role === 'firefighter' && ff.moveStatus === 'evacuating' && ff.escortTargetId) {
      const guest = agents.find(a => a.id === ff.escortTargetId);
      if (guest) {
        tethers.push({
          from: new THREE.Vector3(ff.position.x, 0.5, ff.position.z),
          to: new THREE.Vector3(guest.position.x, 0.5, guest.position.z),
        });
      }
    }
  });

  return (
    <group>
      {agents.map((agent) => (
        <AgentMesh key={agent.id} agent={agent} />
      ))}
      {tethers.map((t, i) => (
        <TetherLine key={`tether_${i}`} from={t.from} to={t.to} />
      ))}
    </group>
  );
}
