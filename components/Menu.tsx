import React from 'react';
import { Play, Globe } from 'lucide-react';

interface MenuProps {
  onStart: () => void;
  onOnline: () => void;
}

const Menu: React.FC<MenuProps> = ({ onStart, onOnline }) => {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 overflow-hidden">
      
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-blue-600/20 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 w-full flex flex-col items-center justify-center mb-12">
        {/* Massive Title */}
        <div className="relative">
             <h1 className="text-[15vw] leading-none font-black tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-600 drop-shadow-2xl select-none text-center">
              BFC
            </h1>
            <div className="absolute -inset-4 bg-blue-500/10 blur-3xl rounded-full -z-10"></div>
        </div>
        
        <div className="mt-4 flex items-center gap-6 opacity-80">
            <div className="h-[2px] w-8 md:w-24 bg-blue-500 rounded-full"></div>
            <p className="text-center text-blue-200 text-xl md:text-3xl font-mono font-bold tracking-[0.3em] uppercase whitespace-nowrap">
            Build. Launch. Score.
            </p>
            <div className="h-[2px] w-8 md:w-24 bg-blue-500 rounded-full"></div>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-72 md:w-96 relative z-10">
        <button
          onClick={onStart}
          className="group relative px-8 py-6 bg-blue-600 text-white font-bold text-2xl md:text-3xl rounded-xl hover:bg-blue-500 transition-all active:scale-95 shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:shadow-[0_0_60px_rgba(37,99,235,0.6)] w-full overflow-hidden border border-blue-400/20"
        >
          <span className="relative z-10 flex items-center justify-center gap-4">
            <Play className="fill-current w-8 h-8" />
            PLAY LOCAL
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-400 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        </button>

        <button
          onClick={onOnline}
          className="group relative px-8 py-5 bg-slate-800 text-white font-bold text-xl md:text-2xl rounded-xl hover:bg-slate-700 transition-all active:scale-95 border border-slate-700 hover:border-blue-500/50 w-full"
        >
          <span className="flex items-center justify-center gap-3">
            <Globe className="w-6 h-6" />
            ONLINE LEVELS
          </span>
        </button>
      </div>

      <div className="absolute bottom-8 text-slate-500 text-sm font-mono tracking-widest uppercase">
        Physics Puzzle Game v1.0
      </div>
    </div>
  );
};

export default Menu;