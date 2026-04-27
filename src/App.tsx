import { SceneRoot } from './components/canvas/SceneRoot';
import { Toolbar } from './components/ui/Toolbar';
import { AfterActionReport } from './components/ui/AfterActionReport';

function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden font-sans">
      <SceneRoot />
      <Toolbar />
      <AfterActionReport />
      
      {/* UI Overlay placeholder */}
      <div className="absolute top-4 left-4 p-4 bg-slate-900/80 backdrop-blur-md rounded-lg border border-slate-700 text-white shadow-xl pointer-events-none">
        <h1 className="text-xl font-bold mb-1">HCAI Simulator</h1>
        <p className="text-sm text-slate-300">Hospitality Crisis AI</p>
        <div className="mt-4 text-xs text-slate-400">
          <p>Gemini AI Incident Commander Active.</p>
        </div>
      </div>
    </div>
  );
}

export default App;
