import { useSimStore } from '../../store/useSimStore';

export function AfterActionReport() {
  const status = useSimStore((state) => state.status);
  const afterActionReport = useSimStore((state) => state.afterActionReport);
  const isGeneratingReport = useSimStore((state) => state.isGeneratingReport);
  const generateAfterActionReport = useSimStore((state) => state.generateAfterActionReport);

  if (status !== 'completed' && !afterActionReport) return null;

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 pointer-events-auto">
      <div className="bg-slate-900 border border-slate-600 rounded-xl shadow-2xl w-[700px] max-h-[85vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">📋 After-Action Report</h2>
          {afterActionReport && (
            <button
              onClick={() => useSimStore.setState({ afterActionReport: null })}
              className="text-slate-400 hover:text-white text-sm"
            >
              ✕ Close
            </button>
          )}
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {!afterActionReport && !isGeneratingReport && (
            <div className="text-center py-8">
              <p className="text-slate-300 mb-4">Simulation Complete. Generate a comprehensive AI analysis?</p>
              <button
                onClick={generateAfterActionReport}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors"
              >
                🧠 Generate AI Report
              </button>
            </div>
          )}

          {isGeneratingReport && (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-300">Gemini is analyzing the simulation data...</p>
            </div>
          )}

          {afterActionReport && (
            <div className="prose prose-invert prose-sm max-w-none text-slate-200 leading-relaxed whitespace-pre-wrap">
              {afterActionReport}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
