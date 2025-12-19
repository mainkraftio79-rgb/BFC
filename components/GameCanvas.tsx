import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { GameState, ToolType, LevelData, SerializedBody } from '../types';
import { CATEGORY_BALL, CATEGORY_BOTTLE, CATEGORY_SENSOR, COLORS, TRAMPOLINE_RESTITUTION, BALL_RESTITUTION, SPRITES } from '../constants';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  currentTool: ToolType;
  setHasBall: (has: boolean) => void;
  setHasBottle: (has: boolean) => void;
  onObjectCountsChange: (hasBall: boolean, hasBottle: boolean) => void;
  triggerClear: number;
  triggerPublish: number;
  onPublishComplete: (objects: SerializedBody[]) => void;
  levelToLoad: LevelData | null;
}

const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  currentTool,
  onObjectCountsChange,
  triggerClear,
  triggerPublish,
  onPublishComplete,
  levelToLoad
}) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  
  const selectedBodyRef = useRef<Matter.Body | null>(null);
  
  const [selectedBodyId, setSelectedBodyId] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Properties state for the UI
  const [selectionProps, setSelectionProps] = useState({ 
      scale: 1, 
      angle: 0, 
      opacity: 1,
      boost: 0, // Maps to restitution for Trampoline, or force for SpeedUp
      label: ''
  });

  // Helper to sync counts
  const updateCounts = () => {
    if (!engineRef.current) return;
    const bodies = Matter.Composite.allBodies(engineRef.current.world);
    const hasBall = bodies.some(b => b.label === 'Ball');
    const hasBottle = bodies.some(b => b.label === 'Bottle');
    onObjectCountsChange(hasBall, hasBottle);
  };

  // Helper to create objects (Reused for Tool creation and Level Loading)
  const createObject = (type: string, x: number, y: number, angle: number, opacity: number, boost: number, isStatic: boolean, scaleX = 1, scaleY = 1): Matter.Body | null => {
      let newBody: Matter.Body | null = null;
      const commonRender = { opacity: opacity };

      if (type === 'Ball') {
         newBody = Matter.Bodies.circle(x, y, 20, {
             label: 'Ball',
             restitution: BALL_RESTITUTION,
             friction: 0.005,
             frictionAir: 0.01,
             density: 0.004,
             render: { 
                 sprite: { texture: SPRITES.BALL, xScale: scaleX, yScale: scaleY },
                 ...commonRender
             },
             collisionFilter: { category: CATEGORY_BALL }
         });
         (newBody as any).spawnPos = { x, y };
      } else if (type === 'Bottle') {
          const width = 60;
          const height = 80;
          const thickness = 10;
          
          const bottleRender = { fillStyle: COLORS.BOTTLE, opacity: 0.6 }; // Keep consistent opacity for bottle parts

          const left = Matter.Bodies.rectangle(x - width/2 + thickness/2, y, thickness, height, { render: bottleRender });
          const right = Matter.Bodies.rectangle(x + width/2 - thickness/2, y, thickness, height, { render: bottleRender });
          const bottom = Matter.Bodies.rectangle(x, y + height/2 - thickness/2, width, thickness, { render: bottleRender });
          
          const sensor = Matter.Bodies.rectangle(x, y + 10, width - 20, height - 20, {
              isSensor: true,
              label: 'Sensor',
              render: { visible: false, fillStyle: 'transparent' },
              collisionFilter: { category: CATEGORY_SENSOR }
          });

          newBody = Matter.Body.create({
              parts: [left, right, bottom, sensor],
              label: 'Bottle',
              isStatic: true,
              collisionFilter: { category: CATEGORY_BOTTLE }
          });
      } else if (type === 'Line') {
          newBody = Matter.Bodies.rectangle(x, y, 150, 20, {
              label: 'Line',
              isStatic: true,
              render: { sprite: { texture: SPRITES.LINE, xScale: scaleX, yScale: scaleY }, ...commonRender },
              angle: 0
          });
      } else if (type === 'Square') {
          newBody = Matter.Bodies.rectangle(x, y, 60, 60, {
              label: 'Square',
              isStatic: true,
              restitution: boost || TRAMPOLINE_RESTITUTION, // Use boost if provided
              render: { sprite: { texture: SPRITES.SQUARE, xScale: scaleX, yScale: scaleY }, ...commonRender }
          });
      } else if (type === 'Circle') {
          newBody = Matter.Bodies.circle(x, y, 30, {
              label: 'Circle',
              isStatic: true,
              render: { sprite: { texture: SPRITES.CIRCLE, xScale: scaleX, yScale: scaleY }, ...commonRender }
          });
      } else if (type === 'SpeedUp') {
          newBody = Matter.Bodies.rectangle(x, y, 60, 60, {
              label: 'SpeedUp',
              isStatic: true,
              isSensor: true,
              render: { sprite: { texture: SPRITES.SPEED_UP, xScale: scaleX, yScale: scaleY }, ...commonRender },
              angle: 0
          });
          (newBody as any).plugin = { boostAmount: boost || 25 };
      }

      if (newBody) {
          // Apply transforms that aren't set in constructor
          Matter.Body.setAngle(newBody, angle);
          if (type !== 'Ball') { // Ball calculates its own static state
              Matter.Body.setStatic(newBody, true);
          } else {
             Matter.Body.setStatic(newBody, true); // Initially static in build mode
          }

          // Apply scaling to body (Sprite scaling is handled in render options above or needs update)
          // Note: createObject assumes scale 1 for physics, then we scale body
          if (scaleX !== 1 || scaleY !== 1) {
             // For simplicity, we assume uniform scaling for now as our UI only supports uniform
             Matter.Body.scale(newBody, scaleX, scaleY);
          }
      }

      return newBody;
  };

  // Initialize Engine
  useEffect(() => {
    if (!boxRef.current || !canvasRef.current) return;

    const Engine = Matter.Engine,
          Render = Matter.Render,
          Runner = Matter.Runner,
          MouseConstraint = Matter.MouseConstraint,
          Mouse = Matter.Mouse,
          Composite = Matter.Composite;

    const engine = Engine.create();
    engine.gravity.y = 1; 
    engineRef.current = engine;

    const render = Render.create({
      element: boxRef.current,
      canvas: canvasRef.current,
      engine: engine,
      options: {
        width: window.innerWidth,
        height: window.innerHeight,
        background: 'transparent',
        wireframes: false,
        showAngleIndicator: false,
      }
    });
    renderRef.current = render;

    const walls = [
      Matter.Bodies.rectangle(window.innerWidth / 2, -500, window.innerWidth * 2, 1000, { isStatic: true, render: { visible: false } }),
      Matter.Bodies.rectangle(window.innerWidth / 2, window.innerHeight + 50, window.innerWidth, 100, { isStatic: true, render: { fillStyle: '#000' } }),
      Matter.Bodies.rectangle(-50, window.innerHeight / 2, 100, window.innerHeight, { isStatic: true, render: { visible: false } }),
      Matter.Bodies.rectangle(window.innerWidth + 50, window.innerHeight / 2, 100, window.innerHeight, { isStatic: true, render: { visible: false } })
    ];
    Composite.add(engine.world, walls);

    // Mouse control (keep it for underlying interactions, but we handle drag manually for better control in this specific UX)
    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false }
      }
    });
    Composite.add(engine.world, mouseConstraint);
    render.mouse = mouse;

    Matter.Events.on(engine, 'collisionStart', (event) => {
      const pairs = event.pairs;
      for (let i = 0; i < pairs.length; i++) {
        const { bodyA, bodyB } = pairs[i];
        
        // --- Win Condition Check ---
        const isBallA = bodyA.collisionFilter.category === CATEGORY_BALL;
        const isSensorA = bodyA.collisionFilter.category === CATEGORY_SENSOR;
        const isBallB = bodyB.collisionFilter.category === CATEGORY_BALL;
        const isSensorB = bodyB.collisionFilter.category === CATEGORY_SENSOR;

        if ((isBallA && isSensorB) || (isBallB && isSensorA)) {
          setGameState(GameState.WON);
          return;
        }

        // --- SpeedUp Element Logic ---
        let ball = null;
        let speedUp = null;

        if (bodyA.label === 'Ball') ball = bodyA;
        if (bodyB.label === 'Ball') ball = bodyB;
        if (bodyA.label === 'SpeedUp') speedUp = bodyA;
        if (bodyB.label === 'SpeedUp') speedUp = bodyB;

        if (ball && speedUp) {
            // Apply speed boost in the direction of the SpeedUp rotation
            const boostAmount = (speedUp as any).plugin?.boostAmount || 20;
            const angle = speedUp.angle;
            
            // Calculate velocity vector
            const vx = Math.cos(angle) * boostAmount;
            const vy = Math.sin(angle) * boostAmount;
            
            Matter.Body.setVelocity(ball, { x: vx, y: vy });
        }
      }
    });

    // Velocity Clamping to prevent instability with high restitution (Boosters)
    Matter.Events.on(engine, 'beforeUpdate', () => {
        const bodies = Matter.Composite.allBodies(engine.world);
        bodies.forEach(body => {
            if (body.label === 'Ball') {
                const MAX_SPEED = 50; // Cap speed to prevent tunneling/glitches
                if (body.speed > MAX_SPEED) {
                    Matter.Body.setSpeed(body, MAX_SPEED);
                }
            }
        });
    });

    Render.run(render);
    const runner = Runner.create();
    runnerRef.current = runner;

    return () => {
      if (render) Render.stop(render);
      if (runner) Runner.stop(runner);
      if (engine) {
          Composite.clear(engine.world, false);
          Engine.clear(engine);
      }
    };
  }, []); 

  useEffect(() => {
    const handleResize = () => {
      if (renderRef.current && canvasRef.current) {
         renderRef.current.canvas.width = window.innerWidth;
         renderRef.current.canvas.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle Game State
  useEffect(() => {
    if (!runnerRef.current || !engineRef.current) return;

    if (gameState === GameState.PLAYING) {
      Matter.Runner.run(runnerRef.current, engineRef.current);
      
      const ball = Matter.Composite.allBodies(engineRef.current.world).find(b => b.label === 'Ball');
      if (ball) {
        Matter.Body.setStatic(ball, false);
      }
      
      // Turn off selection when playing
      setSelectedBodyId(null);
      selectedBodyRef.current = null;
      setIsDragging(false);

    } else if (gameState === GameState.BUILDING) {
      Matter.Runner.stop(runnerRef.current);
      
      const bodies = Matter.Composite.allBodies(engineRef.current.world);
      bodies.forEach(body => {
         if (body.label === 'Ball') {
            Matter.Body.setStatic(body, true);
            Matter.Body.setVelocity(body, { x: 0, y: 0 });
            Matter.Body.setAngularVelocity(body, 0);
            
            // Reset to spawn position if available
            if ((body as any).spawnPos) {
                Matter.Body.setPosition(body, (body as any).spawnPos);
                Matter.Body.setAngle(body, 0);
            }
         }
      });
    }
  }, [gameState]);

  // Handle Level Loading
  useEffect(() => {
    if (!engineRef.current || !levelToLoad) return;
    
    // Clear existing
    const world = engineRef.current.world;
    const existingBodies = Matter.Composite.allBodies(world).filter(b => !b.isStatic || !['Rectangle Body'].includes(b.label));
    const gameBodies = existingBodies.filter(b => ['Ball', 'Bottle', 'Line', 'Square', 'Circle', 'SpeedUp'].includes(b.label));
    Matter.Composite.remove(world, gameBodies);
    
    // Load new
    levelToLoad.objects.forEach(obj => {
        const newBody = createObject(
            obj.type,
            obj.x,
            obj.y,
            obj.angle,
            obj.opacity,
            obj.restitution || ((obj.pluginData && obj.pluginData.boostAmount) ? obj.pluginData.boostAmount : 0),
            true, // Always load as static initially
            obj.scaleX || 1,
            obj.scaleY || 1
        );
        if (newBody) Matter.Composite.add(world, newBody);
    });

    updateCounts();
    setGameState(GameState.BUILDING);
    setSelectedBodyId(null);
  }, [levelToLoad]);

  // Handle Publish Trigger
  useEffect(() => {
    if (!engineRef.current || triggerPublish === 0) return;

    const world = engineRef.current.world;
    const bodies = Matter.Composite.allBodies(world).filter(b => ['Ball', 'Bottle', 'Line', 'Square', 'Circle', 'SpeedUp'].includes(b.label));
    
    const serializedObjects: SerializedBody[] = bodies.map(body => {
        // Calculate approximate scale from area or stored sprite scale if we had it. 
        // For now, we'll try to deduce simple scale from the first sprite part if available
        let sX = 1; 
        let sY = 1;
        
        // Try to get scale from sprite data if we updated it in updateSelectedBody
        // If it's a composite (Bottle), we check the first part
        const renderBody = body.parts.length > 1 ? body.parts[0] : body;
        if (renderBody.render.sprite) {
             sX = renderBody.render.sprite.xScale || 1;
             sY = renderBody.render.sprite.yScale || 1;
        }

        return {
            type: body.label,
            x: body.position.x,
            y: body.position.y,
            angle: body.angle,
            scaleX: sX,
            scaleY: sY,
            opacity: body.render.opacity || 1,
            restitution: body.restitution,
            isStatic: true, // Saved objects start static
            pluginData: (body as any).plugin
        };
    });

    onPublishComplete(serializedObjects);

  }, [triggerPublish]);

  // Handle Clear
  useEffect(() => {
    if (!engineRef.current || triggerClear === 0) return;
    
    const world = engineRef.current.world;
    const bodies = Matter.Composite.allBodies(world).filter(b => !b.isStatic || !['Rectangle Body'].includes(b.label));
    const gameBodies = bodies.filter(b => ['Ball', 'Bottle', 'Line', 'Square', 'Circle', 'SpeedUp'].includes(b.label));
    
    Matter.Composite.remove(world, gameBodies);
    
    setGameState(GameState.BUILDING);
    updateCounts(); // Sync 0,0
    setSelectedBodyId(null);
    setIsDragging(false);
  }, [triggerClear]);

  // Handle Interactions (Click, Drag, Tools)
  useEffect(() => {
    if (!renderRef.current || !engineRef.current) return;

    const canvas = renderRef.current.canvas;
    
    const handleMouseDown = (e: MouseEvent) => {
      if (gameState !== GameState.BUILDING) return;
      
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // If we are dragging, a click drops the item
      if (isDragging && selectedBodyRef.current) {
          setIsDragging(false);
          // Update spawn pos if it's the ball
          if (selectedBodyRef.current.label === 'Ball') {
              (selectedBodyRef.current as any).spawnPos = { x: selectedBodyRef.current.position.x, y: selectedBodyRef.current.position.y };
          }
          return;
      }

      const world = engineRef.current!.world;
      const bodies = Matter.Composite.allBodies(world);
      
      const clickedBodies = Matter.Query.point(bodies, { x, y });
      const clickedBody = clickedBodies.find(b => !b.isSensor || b.label === 'SpeedUp'); // Allow selecting SpeedUp sensors

      // Tool Logic
      if (currentTool === ToolType.SELECT) {
        if (clickedBody && clickedBody.label !== 'Rectangle Body') {
             // Handle composite bodies (like bottle)
             const rootBody = clickedBody.parent || clickedBody;
             
             selectedBodyRef.current = rootBody;
             setSelectedBodyId(rootBody.id);
             
             // Extract props
             const restitution = rootBody.restitution;
             const opacity = rootBody.render.opacity ?? 1;
             const boost = (rootBody as any).plugin?.boostAmount || restitution;

             setSelectionProps({ 
                 scale: 1, 
                 angle: rootBody.angle,
                 opacity: opacity,
                 boost: boost,
                 label: rootBody.label
             });
        } else {
            selectedBodyRef.current = null;
            setSelectedBodyId(null);
        }
        return;
      }

      if (currentTool === ToolType.ERASER) {
        if (clickedBody && clickedBody.label !== 'Rectangle Body') {
           const rootBody = clickedBody.parent || clickedBody;
           Matter.Composite.remove(world, rootBody);
           updateCounts();
           setSelectedBodyId(null);
           setIsDragging(false);
        }
        return;
      }

      // Creation Logic
      // Only if not dragging and not erasing
      setSelectedBodyId(null);
      selectedBodyRef.current = null;
      setIsDragging(false);

      let newBody: Matter.Body | null = null;
      
      // Use the helper, but since we are creating fresh, use default params
      // Map tool type to object label string
      let typeLabel = '';
      if (currentTool === ToolType.BALL && !bodies.find(b => b.label === 'Ball')) typeLabel = 'Ball';
      else if (currentTool === ToolType.BOTTLE && !bodies.find(b => b.label === 'Bottle')) typeLabel = 'Bottle';
      else if (currentTool === ToolType.LINE) typeLabel = 'Line';
      else if (currentTool === ToolType.SQUARE) typeLabel = 'Square';
      else if (currentTool === ToolType.CIRCLE) typeLabel = 'Circle';
      else if (currentTool === ToolType.SPEED_UP) typeLabel = 'SpeedUp';

      if (typeLabel) {
          newBody = createObject(typeLabel, x, y, 0, 1, 0, true);
      }

      if (newBody) {
          Matter.Composite.add(world, newBody);
          updateCounts();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (isDragging && selectedBodyRef.current && gameState === GameState.BUILDING) {
             const rect = canvas.getBoundingClientRect();
             const x = e.clientX - rect.left;
             const y = e.clientY - rect.top;
             
             // Update position
             Matter.Body.setPosition(selectedBodyRef.current, { x, y });
        }
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
        canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [currentTool, gameState, onObjectCountsChange, isDragging]);

  // Update selected body properties
  const updateSelectedBody = (updates: Partial<{scale: number, angle: number, opacity: number, boost: number}>) => {
      if (!selectedBodyRef.current || !engineRef.current) return;
      
      const body = selectedBodyRef.current.parent || selectedBodyRef.current;
      
      if (updates.scale !== undefined && updates.scale !== 1) {
          Matter.Body.scale(body, updates.scale, updates.scale);
          
          // Fix visual scaling for sprites by updating xScale/yScale
          if (body.parts) {
              body.parts.forEach(part => {
                  if (part.render.sprite && part.render.sprite.texture) {
                      part.render.sprite.xScale = (part.render.sprite.xScale || 1) * updates.scale!;
                      part.render.sprite.yScale = (part.render.sprite.yScale || 1) * updates.scale!;
                  }
              });
          }
      }
      if (updates.angle !== undefined && updates.angle !== 0) {
          Matter.Body.setAngle(body, body.angle + updates.angle);
      }
      if (updates.opacity !== undefined) {
          body.render.opacity = updates.opacity;
          // Also update parts if it's composite
          if (body.parts && body.parts.length > 1) {
              body.parts.forEach(p => { p.render.opacity = updates.opacity!; });
          }
      }
      if (updates.boost !== undefined) {
          if (body.label === 'Square') {
              body.restitution = updates.boost;
              if (body.parts && body.parts.length > 1) {
                  body.parts.forEach(p => { p.restitution = updates.boost!; });
              }
          } else if (body.label === 'SpeedUp') {
              (body as any).plugin = { ...((body as any).plugin || {}), boostAmount: updates.boost };
          }
      }
      
      // Get current boost value
      let currentBoost = 0;
      if (body.label === 'Square') currentBoost = body.restitution;
      else if (body.label === 'SpeedUp') currentBoost = (body as any).plugin?.boostAmount || 25;

      setSelectionProps(prev => ({
          ...prev,
          scale: 1, // Reset relative scale
          angle: body.angle, // Update absolute angle
          opacity: body.render.opacity ?? 1,
          boost: currentBoost,
          label: body.label
      }));
  };
  
  return (
    <div className="relative w-full h-full" ref={boxRef}>
      <canvas ref={canvasRef} className="block w-full h-full" />

      {selectedBodyId && gameState === GameState.BUILDING && (
          <div className="absolute top-4 right-4 bg-slate-800/95 p-4 rounded-lg border border-slate-600 text-white w-72 shadow-xl backdrop-blur max-h-[90vh] overflow-y-auto">
              <h3 className="text-sm font-bold uppercase mb-4 border-b border-slate-600 pb-2 flex justify-between">
                  Properties
                  <button onClick={() => { setSelectedBodyId(null); selectedBodyRef.current = null; setIsDragging(false); }} className="text-slate-400 hover:text-white">✕</button>
              </h3>
              
              <div className="space-y-5">
                  <button 
                    onClick={() => setIsDragging(!isDragging)}
                    className={`w-full py-2 rounded font-bold text-sm transition-colors ${isDragging ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-700 hover:bg-slate-600'}`}
                  >
                    {isDragging ? 'CLICK TO DROP' : 'MOVE OBJECT'}
                  </button>

                  <div>
                      <label className="text-xs text-slate-400 block mb-1">Rotate</label>
                      <input 
                        type="range" 
                        min="0" max="6.28" step="0.1" 
                        value={selectionProps.angle} 
                        onChange={(e) => {
                             const newAngle = parseFloat(e.target.value);
                             const diff = newAngle - selectionProps.angle;
                             updateSelectedBody({ angle: diff });
                        }}
                        className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                      />
                  </div>
                  
                  <div>
                      <label className="text-xs text-slate-400 block mb-1">Scale</label>
                      <div className="flex gap-2">
                        <button onClick={() => updateSelectedBody({ scale: 1.1 })} className="flex-1 bg-slate-700 hover:bg-slate-600 py-1 rounded text-xs font-bold">+</button>
                        <button onClick={() => updateSelectedBody({ scale: 0.9 })} className="flex-1 bg-slate-700 hover:bg-slate-600 py-1 rounded text-xs font-bold">-</button>
                      </div>
                  </div>

                  <div>
                      <div className="flex justify-between mb-1">
                          <label className="text-xs text-slate-400">Opacity</label>
                          <span className="text-xs text-slate-500">{Math.round(selectionProps.opacity * 100)}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0.1" max="1" step="0.1" 
                        value={selectionProps.opacity} 
                        onChange={(e) => updateSelectedBody({ opacity: parseFloat(e.target.value) })}
                        className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                      />
                  </div>

                  {selectionProps.label === 'Square' && (
                      <div>
                          <div className="flex justify-between mb-1">
                              <label className="text-xs text-slate-400">Trampoline Bounciness</label>
                              <span className="text-xs text-slate-500">{selectionProps.boost.toFixed(1)}x</span>
                          </div>
                          <input 
                            type="range" 
                            min="0" max="3.0" step="0.1" 
                            value={selectionProps.boost} 
                            onChange={(e) => updateSelectedBody({ boost: parseFloat(e.target.value) })}
                            className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-rose-500"
                          />
                      </div>
                  )}

                  {selectionProps.label === 'SpeedUp' && (
                      <div>
                          <div className="flex justify-between mb-1">
                              <label className="text-xs text-slate-400">Boost Power</label>
                              <span className="text-xs text-slate-500">{selectionProps.boost.toFixed(0)}</span>
                          </div>
                          <input 
                            type="range" 
                            min="5" max="50" step="1" 
                            value={selectionProps.boost} 
                            onChange={(e) => updateSelectedBody({ boost: parseFloat(e.target.value) })}
                            className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                          />
                          <p className="text-[10px] text-slate-500 mt-1">
                             Rotates the arrow to change launch direction.
                          </p>
                      </div>
                  )}
              </div>
          </div>
      )}

      {gameState === GameState.WON && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-500">
              <div className="bg-white p-8 rounded-2xl text-center shadow-[0_0_50px_rgba(34,197,94,0.6)] transform animate-bounce">
                  <h2 className="text-5xl font-black text-green-600 mb-2">GOAL!</h2>
                  <p className="text-slate-600 mb-6">Excellent shot!</p>
                  <button 
                    onClick={() => setGameState(GameState.BUILDING)}
                    className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700"
                  >
                      CONTINUE BUILDING
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default GameCanvas;