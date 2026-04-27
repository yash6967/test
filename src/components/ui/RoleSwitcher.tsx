import { useSimStore } from '../../store/useSimStore';

export function RoleSwitcher() {
  const activeRole = useSimStore((state) => state.activeRole);
  const setActiveRole = useSimStore((state) => state.setActiveRole);

  return (
    <div className="flex bg-slate-800 rounded-lg p-1 mb-4 border border-slate-700">
      <button
        className={`flex-1 py-1 text-xs font-bold rounded ${activeRole === 'commander' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}
        onClick={() => setActiveRole('commander')}
      >
        Commander
      </button>
      <button
        className={`flex-1 py-1 text-xs font-bold rounded ${activeRole === 'guest' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:text-white'}`}
        onClick={() => setActiveRole('guest')}
      >
        Guest
      </button>
      <button
        className={`flex-1 py-1 text-xs font-bold rounded ${activeRole === 'firefighter' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'}`}
        onClick={() => setActiveRole('firefighter')}
      >
        Firefighter
      </button>
    </div>
  );
}
