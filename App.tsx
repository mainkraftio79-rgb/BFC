import React, { useState, useCallback } from 'react';
import GameCanvas from './components/GameCanvas';
import Menu from './components/Menu';
import Toolbar from './components/Toolbar';
import OnlineBrowser from './components/OnlineBrowser';
import { GameState, ToolType, LevelData, SerializedBody } from './types';
import { saveLevel } from './utils/storage';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentTool, setCurrentTool] = useState<ToolType>(ToolType.NONE);
  const [hasBall, setHasBall] = useState(false);
  const [hasBottle, setHasBottle] = useState(false);
  
  // Triggers for Canvas actions
  const [clearTrigger, setClearTrigger] = useState(0);
  const [publishTrigger, setPublishTrigger] = useState(0);
  
  // Level Management
  const [levelToLoad, setLevelToLoad] = useState<LevelData | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [publishForm, setPublishForm] = useState({ name: '', author: '' });

  const handleStart = () => {
    setGameState(GameState.BUILDING);
    setCurrentTool(ToolType.SELECT);
    setLevelToLoad(null); // Reset level load
  };

  const handleOnline = () => {
    setGameState(GameState.ONLINE_BROWSER);
  };

  const handleExitRequest = () => {
      setShowExitModal(true);
  };

  const handleConfirmExit = () => {
      setShowExitModal(false);
      setGameState(GameState.MENU);
      // Reset State
      setClearTrigger(prev => prev + 1);
      setHasBall(false);
      setHasBottle(false);
      setLevelToLoad(null);
  };

  const handleClear = () => {
    if (confirm("Clear the entire level?")) {
        setClearTrigger(prev => prev + 1);
        setHasBall(false);
        setHasBottle(false);
    }
  };

  const handlePublishClick = () => {
    setShowPublishModal(true);
  };

  const handleConfirmPublish = () => {
      if (!publishForm.name || !publishForm.author) return;
      setShowPublishModal(false);
      setPublishTrigger(prev => prev + 1); // Trigger canvas to export data
  };

  const handlePublishComplete = (objects: SerializedBody[]) => {
      // Create a more unique ID combining timestamp and random string
      const uniqueId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const newLevel: LevelData = {
          id: uniqueId,
          name: publishForm.name,
          author: publishForm.author,
          date: Date.now(),
          objects: objects
      };
      saveLevel(newLevel);
      alert('Level Uploaded Successfully!');
      setPublishForm({ name: '', author: '' });
  };

  const handlePlayLevel = (level: LevelData) => {
      setLevelToLoad(level);
      setGameState(GameState.BUILDING);
      setCurrentTool(ToolType.SELECT);
  };

  const handleObjectCountsChange = useCallback((ball: boolean, bottle: boolean) => {
    setHasBall(ball);
    setHasBottle(bottle);
  }, []);

  return (
    <div className="w-full h-screen overflow-hidden bg-grid-pattern relative select-none">
      {gameState === GameState.MENU ? (
        <Menu onStart={handleStart} onOnline={handleOnline} />
      ) : gameState === GameState.ONLINE_BROWSER ? (
        <OnlineBrowser 
            onBack={() => setGameState(GameState.MENU)} 
            onPlayLevel={handlePlayLevel} 
        />
      ) : (
        <>
          <GameCanvas 
            gameState={gameState} 
            setGameState={setGameState} 
            currentTool={currentTool}
            setHasBall={setHasBall}
            setHasBottle={setHasBottle}
            onObjectCountsChange={handleObjectCountsChange}
            triggerClear={clearTrigger}
            triggerPublish={publishTrigger}
            onPublishComplete={handlePublishComplete}
            levelToLoad={levelToLoad}
          />
          
          <Toolbar 
            currentTool={currentTool} 
            setTool={setCurrentTool} 
            gameState={gameState}
            setGameState={setGameState}
            hasBall={hasBall}
            hasBottle={hasBottle}
            onClear={handleClear}
            onPublish={handlePublishClick}
            onExit={handleExitRequest}
          />
          
          {gameState === GameState.BUILDING && (
              <div className="absolute top-4 left-4 text-white/50 text-xs font-mono pointer-events-none z-10">
                  BUILD MODE ACTIVE <br/>
                  Select a tool and click to place. <br/>
                  Use 'Select' to resize/rotate.
              </div>
          )}

          {/* Publish Modal Overlay */}
          {showPublishModal && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                  <div className="bg-slate-800 p-8 rounded-xl border border-slate-600 shadow-2xl w-96 animate-in fade-in zoom-in-95 duration-200">
                      <h3 className="text-2xl font-bold text-white mb-6">Publish Level</h3>
                      
                      <div className="space-y-4">
                          <div>
                              <label className="block text-slate-400 text-sm mb-1">Level Name</label>
                              <input 
                                type="text" 
                                className="w-full bg-slate-900 border border-slate-700 text-white rounded p-2 focus:border-blue-500 outline-none"
                                value={publishForm.name}
                                onChange={e => setPublishForm({...publishForm, name: e.target.value})}
                                placeholder="My Awesome Level"
                              />
                          </div>
                          <div>
                              <label className="block text-slate-400 text-sm mb-1">Creator Name</label>
                              <input 
                                type="text" 
                                className="w-full bg-slate-900 border border-slate-700 text-white rounded p-2 focus:border-blue-500 outline-none"
                                value={publishForm.author}
                                onChange={e => setPublishForm({...publishForm, author: e.target.value})}
                                placeholder="PlayerOne"
                              />
                          </div>
                      </div>

                      <div className="flex gap-3 mt-8">
                          <button 
                            onClick={() => setShowPublishModal(false)}
                            className="flex-1 py-2 text-slate-300 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={handleConfirmPublish}
                            disabled={!publishForm.name || !publishForm.author}
                            className="flex-1 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-500 disabled:opacity-50"
                          >
                            Upload
                          </button>
                      </div>
                  </div>
              </div>
          )}

          {/* Exit Modal Overlay */}
          {showExitModal && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                  <div className="bg-slate-800 p-8 rounded-xl border border-slate-600 shadow-2xl w-80 animate-in fade-in zoom-in-95 duration-200 text-center">
                      <h3 className="text-2xl font-bold text-white mb-2">Exit Level?</h3>
                      <p className="text-slate-400 mb-8">Unsaved progress will be lost.</p>
                      
                      <div className="flex flex-col gap-3">
                          <button 
                            onClick={handleConfirmExit}
                            className="w-full py-3 bg-red-600 text-white font-bold rounded hover:bg-red-500"
                          >
                            Yes, Exit
                          </button>
                          <button 
                            onClick={() => setShowExitModal(false)}
                            className="w-full py-3 text-slate-400 hover:text-white"
                          >
                            Cancel
                          </button>
                      </div>
                  </div>
              </div>
          )}
        </>
      )}
    </div>
  );
};

export default App;