import { useSimStore } from '../../store/useSimStore';

export function AnalyticsDashboard() {
  const isAutoAIEnabled = useSimStore((state) => state.isAutoAIEnabled);
  const toggleAutoAI = useSimStore((state) => state.toggleAutoAI);
  const evacuatedCount = useSimStore((state) => state.evacuatedCount);
  const casualtyCount = useSimStore((state) => state.casualtyCount);
  const rescuedCount = useSimStore((state) => state.rescuedCount);
  const firetrucksDispatched = useSimStore((state) => state.firetrucksDispatched);
  const firefightersSent = useSimStore((state) => state.firefightersSent);
  const firesSuppressed = useSimStore((state) => state.firesSuppressed);
  const agents = useSimStore((state) => state.agents);
  const fires = useSimStore((state) => state.fires);
  const dispatchFireTruck = useSimStore((state) => state.dispatchFireTruck);
  
  const guestCount = agents.filter(a => a.role === 'guest').length;
  const ffCount = agents.filter(a => a.role === 'firefighter').length;
  const initialTotal = 20;
  const survivalRate = Math.round(((initialTotal - casualtyCount) / initialTotal) * 100);

  return (
    <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-600 mt-4 shadow-inner">
      <h3 className="font-bold text-slate-200 border-b border-slate-600 pb-2 mb-3 text-sm">
        Simulation Telemetry
      </h3>
      
      <div className="grid grid-cols-3 gap-1.5 mb-3 text-center">
        <div className="bg-slate-900 rounded p-1.5 border border-emerald-900/50">
          <p className="text-[9px] text-slate-400 uppercase tracking-wider">Evacuated</p>
          <p className="text-lg font-bold text-emerald-400">{evacuatedCount}</p>
        </div>
        <div className="bg-slate-900 rounded p-1.5 border border-red-900/50">
          <p className="text-[9px] text-slate-400 uppercase tracking-wider">Casualties</p>
          <p className="text-lg font-bold text-red-400">{casualtyCount}</p>
        </div>
        <div className="bg-slate-900 rounded p-1.5 border border-violet-900/50">
          <p className="text-[9px] text-slate-400 uppercase tracking-wider">Rescued</p>
          <p className="text-lg font-bold text-violet-400">{rescuedCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 mb-3 text-xs">
        <div className="bg-slate-900 rounded p-1.5 flex justify-between items-center px-2">
          <span className="text-slate-400">Guests Left:</span>
          <span className="font-bold text-slate-200">{guestCount}</span>
        </div>
        <div className="bg-slate-900 rounded p-1.5 flex justify-between items-center px-2">
          <span className="text-slate-400">Active Fires:</span>
          <span className="font-bold text-red-400">{fires.length}</span>
        </div>
        <div className="bg-slate-900 rounded p-1.5 flex justify-between items-center px-2">
          <span className="text-orange-400">🚒 Trucks:</span>
          <span className="font-bold text-orange-300">{firetrucksDispatched}</span>
        </div>
        <div className="bg-slate-900 rounded p-1.5 flex justify-between items-center px-2">
          <span className="text-orange-400">👨‍🚒 FFs:</span>
          <span className="font-bold text-orange-300">{ffCount} / {firefightersSent}</span>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
          <span>Survival Rate</span>
          <span>{survivalRate}%</span>
        </div>
        <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-700">
          <div 
            className={`h-full transition-all duration-500 ${survivalRate > 80 ? 'bg-emerald-500' : survivalRate > 50 ? 'bg-amber-500' : 'bg-red-500'}`} 
            style={{ width: `${survivalRate}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2 mb-2">
        <button 
          onClick={dispatchFireTruck}
          className="flex-1 py-1.5 rounded text-xs font-bold transition-all bg-orange-600 hover:bg-orange-500 text-white"
        >
          🚒 Call Fire Truck
        </button>
        <button 
          onClick={toggleAutoAI}
          className={`flex-1 py-1.5 rounded text-xs font-bold transition-all shadow-lg ${isAutoAIEnabled ? 'bg-indigo-600 text-white animate-pulse shadow-indigo-500/30' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
        >
          {isAutoAIEnabled ? '⚡ Auto-AI' : 'Auto-AI: OFF'}
        </button>
      </div>

      <div className="text-[10px] text-slate-500 text-center">
        Fires Suppressed: {firesSuppressed}
      </div>
    </div>
  );
}
