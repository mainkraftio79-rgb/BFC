import React, { useEffect, useState } from 'react';
import { LevelData } from '../types';
import { getLevels, deleteLevel } from '../utils/storage';
import { Play, User, Calendar, ArrowLeft, Trash2 } from 'lucide-react';

interface OnlineBrowserProps {
  onBack: () => void;
  onPlayLevel: (level: LevelData) => void;
}

const OnlineBrowser: React.FC<OnlineBrowserProps> = ({ onBack, onPlayLevel }) => {
  const [levels, setLevels] = useState<LevelData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLevels = () => {
      setLoading(true);
      // Simulate network delay for realism
      setTimeout(() => {
          setLevels(getLevels());
          setLoading(false);
      }, 300);
  };

  useEffect(() => {
    loadLevels();
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      // Use window.confirm to ensure browser API is accessed correctly
      if (window.confirm('Delete this level permanently?')) {
          deleteLevel(id);
          // Update local state immediately to reflect change in UI
          setLevels(prev => prev.filter(level => level.id !== id));
      }
  };

  return (
    <div className="absolute inset-0 z-50 bg-slate-900 overflow-y-auto">
      <div className="max-w-4xl mx-auto p-8">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-white"
          >
            <ArrowLeft size={32} />
          </button>
          <h2 className="text-4xl font-black text-white uppercase">Online Levels</h2>
        </div>

        {loading ? (
             <div className="flex flex-col items-center justify-center py-20 text-slate-500 font-mono gap-4">
                 <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                 Loading levels...
             </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {levels.length === 0 ? (
                <div className="col-span-2 text-center py-20 text-slate-500 font-mono border-2 border-dashed border-slate-800 rounded-xl">
                No levels found. Be the first to publish one!
                </div>
            ) : (
                levels.map((level) => (
                <div 
                    key={level.id}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-6 hover:border-blue-500 transition-all group relative overflow-hidden flex flex-col justify-between"
                >
                    <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors line-clamp-1" title={level.name}>
                        {level.name}
                        </h3>
                        <div className="flex items-center gap-4 text-slate-400 text-sm font-mono">
                        <span className="flex items-center gap-1">
                            <User size={14} /> {level.author}
                        </span>
                        <span className="flex items-center gap-1">
                            <Calendar size={14} /> {new Date(level.date).toLocaleDateString()}
                        </span>
                        </div>
                    </div>
                    <div className="bg-slate-900 px-3 py-1 rounded text-xs text-slate-500 font-mono border border-slate-700 whitespace-nowrap">
                        {level.objects.length} Objects
                    </div>
                    </div>

                    <div className="mt-6 flex justify-between items-center">
                    <button
                        onClick={(e) => handleDelete(e, level.id)}
                        className="group/delete p-2 text-slate-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors z-20 relative"
                        title="Delete Level"
                    >
                        <Trash2 size={18} />
                        <span className="sr-only">Delete</span>
                    </button>

                    <button
                        onClick={() => onPlayLevel(level)}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg flex items-center gap-2 shadow-lg transition-transform active:scale-95"
                    >
                        <Play size={18} fill="currentColor" />
                        PLAY
                    </button>
                    </div>
                </div>
                ))
            )}
            </div>
        )}
      </div>
    </div>
  );
};

export default OnlineBrowser;