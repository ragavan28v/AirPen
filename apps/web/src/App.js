import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { Canvas3D } from '@airpen/renderer';
import { useSceneStore } from './store/sceneStore';
import { useGestureStore } from './store/gestureStore';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { WebcamPanel } from './components/WebcamPanel';
import { GestureController } from './components/GestureController';
export const App = () => {
    const { objects, activeTool, selectedObjectId, setSelectedObjectId, addObject, updateObject, updateObjectPosition, currentDrawingPoints, startDrawing, drawMove, endDrawing, loadFromDB, } = useSceneStore();
    const { isTracking, detectedGesture } = useGestureStore();
    // Load local objects from IndexedDB on startup
    useEffect(() => {
        loadFromDB();
    }, [loadFromDB]);
    return (_jsxs("div", { className: "relative w-screen h-screen overflow-hidden select-none bg-stone-950", children: [_jsx(Toolbar, {}), _jsx(Sidebar, {}), _jsx(PropertiesPanel, {}), _jsx(WebcamPanel, {}), _jsx("div", { className: "w-full h-full", children: _jsx(Canvas3D, { objects: objects, activeTool: activeTool, selectedObjectId: selectedObjectId, onSelectObject: setSelectedObjectId, onAddObject: addObject, onUpdateObject: updateObject, onUpdateObjectPosition: updateObjectPosition, currentDrawingPoints: currentDrawingPoints, onStartDrawing: startDrawing, onDrawMove: drawMove, onEndDrawing: () => endDrawing(), children: _jsx(GestureController, {}) }) }), _jsxs("div", { className: "absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 flex items-center gap-4 px-4 py-1.5 rounded-full glass-panel shadow-lg text-[11px] text-stone-500 font-mono tracking-wider", children: [_jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { className: `w-1.5 h-1.5 rounded-full ${isTracking ? 'bg-emerald-500 animate-pulse' : 'bg-stone-700'}` }), "Gesture Engine: ", isTracking ? `Active (${detectedGesture})` : 'Offline'] }), _jsx("span", { className: "text-stone-700", children: "|" }), _jsxs("span", { children: ["Active Tool: ", _jsx("span", { className: "text-stone-300 uppercase", children: activeTool })] }), _jsx("span", { className: "text-stone-700", children: "|" }), _jsx("span", { children: "Workspace: Local (IndexedDB)" })] })] }));
};
export default App;
