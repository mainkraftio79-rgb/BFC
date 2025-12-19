import React from 'react';
import { ToolType, GameState } from '../types';
import { Circle, Square, Minus, Trash2, MousePointer2, Play, RefreshCw, StopCircle, ChevronsRight, UploadCloud, LogOut } from 'lucide-react';

interface ToolbarProps {
  currentTool: ToolType;
  setTool: (tool: ToolType) => void;
  gameState: GameState;
  setGameState: (state: GameState) => void;
  hasBall: boolean;
  hasBottle: boolean;
  onClear: () => void;
  onPublish: () => void;
  onExit: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  currentTool, 
  setTool, 
  gameState, 
  setGameState,
  hasBall,
  hasBottle,
  onClear,
  onPublish,
  onExit
}) => {
  const isPlaying = gameState === GameState.PLAYING;

  const ToolButton = ({ 
    tool, 
    icon: Icon, 
    label, 
    disabled = false, 
    special = false
  }: { 
    tool: ToolType; 
    icon: React.ElementType; 
    label: string;
    disabled?: boolean;
    special?: boolean;
  }) => (
    <button
      onClick={() => !disabled && setTool(tool)}
      disabled={disabled}
      className={`
        relative group flex flex-col items-center justify-center p-3 rounded-md transition-all
        ${disabled ? 'opacity-30 grayscale cursor-not-allowed' : 'hover:bg-slate-700/50 cursor-pointer'}
        ${currentTool === tool && !disabled ? 'bg-blue-600/30 ring-2 ring-blue-500' : ''}
        ${special ? 'mx-2' : ''}
      `}
    >
      {/* "Hole" visual effect for ball/bottle tabs */}
      {special && (
         <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-black shadow-inner ring-1 ring-slate-600"></div>
      )}
      
      <Icon 
        size={24} 
        className={currentTool === tool ? 'text-blue-400' : 'text-slate-300'} 
      />
      <span className="text-[10px] uppercase font-bold text-slate-400 mt-1 tracking-wider">
        {label}
      </span>
      
      {/* Tooltip */}
      <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50">
        {label}
      </div>
    </button>
  );

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-end gap-2 p-2 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-slate-700 shadow-2xl z-40">
      
      {/* Navigation / System */}
      <div className="pr-2 border-r border-slate-700 mr-2 flex items-center">
         <button 
           onClick={onExit}
           className="group flex flex-col items-center justify-center p-3 rounded-md hover:bg-red-900/30 transition-all"
           title="Exit to Menu"
         >
           <LogOut size={24} className="text-red-400 group-hover:text-red-300" />
           <span className="text-[10px] uppercase font-bold text-red-400/70 mt-1 tracking-wider group-hover:text-red-300">EXIT</span>
         </button>
      </div>

      {/* Build Controls */}
      <div className={`flex items-end gap-2 px-1 transition-opacity duration-300 ${isPlaying ? 'opacity-50 pointer-events-none grayscale' : 'opacity-100'}`}>
        <ToolButton tool={ToolType.SELECT} icon={MousePointer2} label="Select" />
        <div className="w-px h-10 bg-slate-700 mx-1 self-center" />
        
        {/* Special Limited Items */}
        <div className="bg-slate-800/50 rounded-lg p-1 flex gap-1 border border-slate-700 relative mt-4">
             {/* Visual "Tag" look */}
             <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] text-slate-500 bg-slate-900 px-2 rounded border border-slate-700">OBJECTIVES</div>
            <ToolButton tool={ToolType.BALL} icon={Circle} label="Ball" special disabled={hasBall} />
            <ToolButton tool={ToolType.BOTTLE} icon={StopCircle} label="Bottle" special disabled={hasBottle} />
        </div>

        <div className="w-px h-10 bg-slate-700 mx-1 self-center" />
        
        {/* Shapes */}
        <div className="bg-slate-800/50 rounded-lg p-1 flex gap-1 border border-slate-700">
          <ToolButton tool={ToolType.LINE} icon={Minus} label="Line" />
          <ToolButton tool={ToolType.SQUARE} icon={Square} label="Trampoline" />
          <ToolButton tool={ToolType.CIRCLE} icon={Circle} label="Circle" />
          <ToolButton tool={ToolType.SPEED_UP} icon={ChevronsRight} label="Speed Up" />
        </div>

        <div className="w-px h-10 bg-slate-700 mx-1 self-center" />
        <ToolButton tool={ToolType.ERASER} icon={Trash2} label="Erase" />
      </div>

      {/* Play Controls - Always active but changing function */}
      <div className="ml-4 pl-4 border-l border-slate-600 flex items-center gap-3">
        {gameState === GameState.BUILDING || gameState === GameState.WON ? (
          <button
            onClick={() => setGameState(GameState.PLAYING)}
            disabled={!hasBall || !hasBottle}
            className={`
                h-14 px-6 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all
                ${hasBall && hasBottle 
                    ? 'bg-green-600 hover:bg-green-500 text-white hover:scale-105 active:scale-95' 
                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
            `}
          >
            <Play className="fill-current" />
            <span className="hidden sm:inline">LAUNCH</span>
          </button>
        ) : (
          <button
            onClick={() => setGameState(GameState.BUILDING)}
            className="h-14 px-6 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <RefreshCw />
            <span className="hidden sm:inline">RESET</span>
          </button>
        )}
        
        {!isPlaying && (
           <>
           <button 
             onClick={onClear}
             className="p-3 text-red-400 hover:text-red-300 hover:bg-red-900/30 rounded-lg transition-colors"
             title="Clear All"
           >
             <Trash2 size={20} />
           </button>
           <button 
             onClick={onPublish}
             disabled={!hasBall || !hasBottle}
             className="p-3 text-blue-400 hover:text-blue-300 hover:bg-blue-900/30 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed"
             title="Publish Level"
           >
             <UploadCloud size={20} />
           </button>
           </>
        )}
      </div>
    </div>
  );
};

export default Toolbar;