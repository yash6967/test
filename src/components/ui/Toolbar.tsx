import { useSimStore } from '../../store/useSimStore';
import { RoleSwitcher } from './RoleSwitcher';
import { GuestView } from './GuestView';
import { FirefighterView } from './FirefighterView';
import { AnalyticsDashboard } from './AnalyticsDashboard';

export function Toolbar() {
  const status = useSimStore((state) => state.status);
  const startSim = useSimStore((state) => state.startSim);
  const startFire = useSimStore((state) => state.startFire);
  const consultAI = useSimStore((state) => state.consultAI);
  const isAiThinking = useSimStore((state) => state.isAiThinking);
  const aiAssessment = useSimStore((state) => state.aiAssessment);
  const activeRole = useSimStore((state) => state.activeRole);

  const handlePlaceFire = () => {
    // Place a fire at a random corridor junction in the larger floor
    const corridorSpots = [
      { x: -18, z: 0 }, { x: -12, z: 0 }, { x: 0, z: 0 }, { x: 14, z: 0 },
      { x: -18, z: -12 }, { x: -6, z: -12 }, { x: 9, z: -12 },
      { x: -18, z: 12 }, { x: -6, z: 12 }, { x: 9, z: 12 },
      { x: -5, z: 0 }, { x: 22, z: 0 },
    ];
    const spot = corridorSpots[Math.floor(Math.random() * corridorSpots.length)];
    startFire({ x: spot.x + (Math.random()-0.5)*3, y: 0, z: spot.z + (Math.random()-0.5)*2 });
  };

  return (
    <div className="absolute right-4 top-4 w-72 bg-slate-900/90 border border-slate-700 p-4 rounded-xl shadow-2xl text-slate-100 flex flex-col pointer-events-auto backdrop-blur-md max-h-[90vh] overflow-y-auto overflow-x-hidden">
      <RoleSwitcher />

      {activeRole === 'commander' && (
        <div className="flex flex-col gap-4">
          <h2 className="font-bold text-lg border-b border-slate-700 pb-2">Commander Controls</h2>
          
          {status === 'idle' ? (
            <button 
              onClick={startSim}
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded font-bold transition-colors"
            >
              Start Simulation
            </button>
          ) : (
            <div className="text-center py-2 bg-slate-800 text-emerald-400 font-bold rounded">
              Simulation Running
            </div>
          )}

          <button 
            onClick={handlePlaceFire}
            className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded font-bold transition-colors"
          >
            Start Fire
          </button>

          <div className="border-t border-slate-700 pt-2 mt-2">
            <button 
              onClick={consultAI}
              disabled={isAiThinking}
              className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded font-bold transition-colors flex justify-center items-center gap-2"
            >
              {isAiThinking ? 'AI is Thinking...' : 'Consult AI Commander'}
            </button>
          </div>

          {aiAssessment && (
            <div className="text-sm bg-indigo-900/50 p-2 rounded border border-indigo-700 mt-2">
              <p className="font-bold text-indigo-300">AI Assessment:</p>
              <p className="text-slate-200 mt-1">{aiAssessment}</p>
            </div>
          )}

          <AnalyticsDashboard />
          
          <div className="text-xs text-slate-400 mt-2">
            <p>• <span className="text-emerald-400">●</span> Healthy Guest</p>
            <p>• <span className="text-blue-400">●</span> Staff</p>
            <p>• <span className="text-orange-400">●</span> Firefighter</p>
            <p>• <span className="text-amber-400">●</span> Injured</p>
            <p>• <span className="text-violet-400">●</span> Rescued</p>
            <p>• <span className="text-red-500">●</span> Fire Hazard</p>
          </div>
        </div>
      )}

      {activeRole === 'guest' && <GuestView />}
      
      {activeRole === 'firefighter' && <FirefighterView />}
    </div>
  );
}
