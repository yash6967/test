import { useSimStore } from '../../store/useSimStore';

export function GuestView() {
  const markInjured = useSimStore((state) => state.markInjured);

  return (
    <div className="bg-emerald-900/30 border border-emerald-800 p-4 rounded mt-4">
      <h3 className="font-bold text-emerald-400 mb-2">Guest View</h3>
      <p className="text-xs text-emerald-200 mb-4">
        You are trapped or injured. Send a distress signal to the Incident Commander.
      </p>
      <button
        onClick={markInjured}
        className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors animate-pulse"
      >
        🚨 I'm Injured! Send Help! 🚨
      </button>
    </div>
  );
}
