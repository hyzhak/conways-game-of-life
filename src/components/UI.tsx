import React from 'react';
import { Play, Pause, RotateCcw, Zap, MousePointer2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface UIProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  simulationSpeed: number;
  setSimulationSpeed: (speed: number) => void;
  palette: string;
  setPalette: (p: string) => void;
}

const UI: React.FC<UIProps> = ({
  isPlaying,
  onTogglePlay,
  onReset,
  simulationSpeed,
  setSimulationSpeed,
  palette,
  setPalette
}) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-6 font-mono text-cyan-400">
      {/* Top Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/60 border border-cyan-900 p-4 backdrop-blur-md rounded-lg shadow-[0_0_15px_rgba(0,255,255,0.2)]">
          <h1 className="text-xl font-bold tracking-widest uppercase mb-1 flex items-center gap-2">
            <Zap size={20} className="text-yellow-400" />
            Biological Life Planet
          </h1>
          <div className="text-[10px] text-cyan-700">STATUS: {isPlaying ? 'SIMULATING' : 'PAUSED'}</div>
        </div>

        <div className="bg-black/60 border border-cyan-900 p-4 backdrop-blur-md rounded-lg flex gap-4 items-center shadow-[0_0_15px_rgba(0,255,255,0.2)]">
          <div className="flex flex-col">
            <label className="text-[10px] uppercase text-cyan-700">Palette</label>
            <select
              value={palette}
              onChange={(e) => setPalette(e.target.value)}
              className="bg-transparent border-none outline-none text-cyan-400 cursor-pointer"
            >
              <option value="viridis_r">Viridis_R</option>
              <option value="magma">Magma</option>
              <option value="plasma">Plasma</option>
            </select>
          </div>
        </div>
      </div>

      {/* Side Menu / Tools */}
      <div className="flex flex-col gap-4 pointer-events-auto w-fit">
        <button
          className="bg-black/60 border border-cyan-900 p-3 backdrop-blur-md rounded-full hover:bg-cyan-900/40 transition-colors shadow-[0_0_10px_rgba(0,255,255,0.1)]"
          title="Brush Tool"
        >
          <MousePointer2 size={24} />
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="flex justify-center pointer-events-auto">
        <div className="bg-black/60 border border-cyan-900 p-4 backdrop-blur-md rounded-t-2xl flex items-center gap-8 shadow-[0_-5px_15px_rgba(0,255,255,0.2)]">
          <div className="flex items-center gap-4">
             <button
               onClick={onReset}
               className="hover:text-white transition-colors"
               title="Reset Planet"
             >
               <RotateCcw size={28} />
             </button>

             <button
               onClick={onTogglePlay}
               className="bg-cyan-500 text-black p-3 rounded-full hover:bg-cyan-400 transition-colors shadow-[0_0_15px_rgba(0,255,255,0.5)]"
             >
               {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
             </button>
          </div>

          <div className="h-12 w-[1px] bg-cyan-900"></div>

          <div className="flex flex-col w-48">
            <div className="flex justify-between text-[10px] uppercase mb-1">
              <span>Warp Speed</span>
              <span>{simulationSpeed}x</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={simulationSpeed}
              onChange={(e) => setSimulationSpeed(parseFloat(e.target.value))}
              className="accent-cyan-500 w-full cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UI;
