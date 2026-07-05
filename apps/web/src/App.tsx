import React, { useEffect } from 'react';
import { Canvas3D } from '@airpen/renderer';
import { useSceneStore } from './store/sceneStore';
import { useGestureStore } from './store/gestureStore';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { WebcamPanel } from './components/WebcamPanel';
import { GestureController } from './components/GestureController';

export const App: React.FC = () => {
  const {
    objects,
    activeTool,
    selectedObjectId,
    setSelectedObjectId,
    addObject,
    updateObject,
    updateObjectPosition,
    currentDrawingPoints,
    startDrawing,
    drawMove,
    endDrawing,
    loadFromDB,
  } = useSceneStore();

  const { isTracking, detectedGesture } = useGestureStore();

  // Load local objects from IndexedDB on startup
  useEffect(() => {
    loadFromDB();
  }, [loadFromDB]);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none bg-stone-950">
      {/* UI Overlay Elements */}
      <Toolbar />
      <Sidebar />
      <PropertiesPanel />
      <WebcamPanel />

      {/* R3F Canvas Viewport */}
      <div className="w-full h-full">
        <Canvas3D
          objects={objects}
          activeTool={activeTool}
          selectedObjectId={selectedObjectId}
          onSelectObject={setSelectedObjectId}
          onAddObject={addObject}
          onUpdateObject={updateObject}
          onUpdateObjectPosition={updateObjectPosition}
          currentDrawingPoints={currentDrawingPoints}
          onStartDrawing={startDrawing}
          onDrawMove={drawMove}
          onEndDrawing={() => endDrawing()}
        >
          <GestureController />
        </Canvas3D>
      </div>

      {/* Bottom Status bar */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-4 px-4 py-1.5 rounded-full glass-panel shadow-lg text-[11px] text-stone-500 font-mono tracking-wider">
        <span className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isTracking ? 'bg-emerald-500 animate-pulse' : 'bg-stone-700'}`} />
          Gesture Engine: {isTracking ? `Active (${detectedGesture})` : 'Offline'}
        </span>
        <span className="text-stone-700">|</span>
        <span>Active Tool: <span className="text-stone-300 uppercase">{activeTool}</span></span>
        <span className="text-stone-700">|</span>
        <span>Workspace: Local (IndexedDB)</span>
      </div>
    </div>
  );
};

export default App;
