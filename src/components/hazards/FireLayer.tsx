import { useSimStore } from '../../store/useSimStore';
import { FireMesh } from './FireMesh';

export function FireLayer() {
  const fires = useSimStore((state) => state.fires);

  return (
    <group>
      {fires.map((fire) => (
        <FireMesh key={fire.id} fire={fire} />
      ))}
    </group>
  );
}
