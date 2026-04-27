import { useSimStore } from '../../store/useSimStore';

export function FirefighterView() {
  const agents = useSimStore((state) => state.agents);
  
  const casualties = agents.filter(a => a.status !== 'healthy');

  return (
    <div className="bg-blue-900/30 border border-blue-800 p-4 rounded mt-4 max-h-64 overflow-y-auto">
      <h3 className="font-bold text-blue-400 mb-2">Firefighter HUD</h3>
      
      <div className="flex justify-between text-xs text-blue-300 mb-2 font-semibold border-b border-blue-800 pb-1">
        <span>Agent ID</span>
        <span>Status</span>
      </div>

      {casualties.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">No casualties reported.</p>
      ) : (
        <ul className="space-y-2">
          {casualties.map(agent => (
            <li key={agent.id} className="flex justify-between items-center text-xs p-2 bg-blue-950/50 rounded">
              <div className="flex flex-col">
                <span className="text-slate-300 font-bold">{agent.id}</span>
                <span className="text-blue-500/70 font-mono mt-0.5">Loc: [{agent.position.x.toFixed(1)}, {agent.position.z.toFixed(1)}]</span>
              </div>
              <span className={`px-2 py-1 rounded font-bold ${agent.status === 'trapped' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                {agent.status.toUpperCase()}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
