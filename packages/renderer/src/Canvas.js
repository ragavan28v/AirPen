import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { StickyNote } from './objects/StickyNote';
import { DrawingObject } from './objects/DrawingObject';
// Internal component to handle interactions with the grid plane / background
const InteractionPlane = ({ activeTool, onAddObject, onStartDrawing, onDrawMove, onEndDrawing, onSelectObject, }) => {
    const { camera } = useThree();
    const [isDrawing, setIsDrawing] = useState(false);
    const drawingPlaneRef = useRef(null);
    const getIntersectionPoint = (e) => {
        // Project raycast on y=0 plane
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
        const target = new THREE.Vector3();
        e.ray.intersectPlane(plane, target);
        return target;
    };
    const handlePointerDown = (e) => {
        e.stopPropagation();
        const pt = getIntersectionPoint(e);
        if (activeTool === 'sticky') {
            onAddObject('sticky', { x: pt.x, y: 0.1, z: pt.z });
        }
        else if (activeTool === 'draw') {
            // Calculate drawing plane perpendicular to camera direction
            const cameraDirection = new THREE.Vector3();
            camera.getWorldDirection(cameraDirection);
            const planeNormal = cameraDirection.clone().multiplyScalar(-1).normalize();
            const drawingPlane = new THREE.Plane();
            drawingPlane.setFromNormalAndCoplanarPoint(planeNormal, pt);
            drawingPlaneRef.current = drawingPlane;
            setIsDrawing(true);
            onStartDrawing({ x: pt.x, y: pt.y, z: pt.z });
            e.target.setPointerCapture(e.pointerId);
        }
        else if (activeTool === 'select') {
            onSelectObject(null);
        }
    };
    const handlePointerMove = (e) => {
        if (activeTool === 'draw' && isDrawing && drawingPlaneRef.current) {
            e.stopPropagation();
            const target = new THREE.Vector3();
            e.ray.intersectPlane(drawingPlaneRef.current, target);
            onDrawMove({ x: target.x, y: target.y, z: target.z });
        }
    };
    const handlePointerUp = (e) => {
        if (activeTool === 'draw' && isDrawing) {
            e.stopPropagation();
            setIsDrawing(false);
            drawingPlaneRef.current = null;
            onEndDrawing();
            try {
                e.target.releasePointerCapture(e.pointerId);
            }
            catch (err) { }
        }
    };
    return (_jsxs("mesh", { rotation: [-Math.PI / 2, 0, 0], position: [0, 0, 0], onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, visible: false, children: [_jsx("planeGeometry", { args: [1000, 1000] }), _jsx("meshBasicMaterial", { depthWrite: false })] }));
};
export const Canvas3D = ({ objects, activeTool, selectedObjectId, onSelectObject, onAddObject, onUpdateObject, onUpdateObjectPosition, currentDrawingPoints, onStartDrawing, onDrawMove, onEndDrawing, children, }) => {
    const currentThreeDrawingPoints = currentDrawingPoints.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    // Disable OrbitControls while drawing
    const enableControls = activeTool !== 'draw';
    return (_jsx("div", { className: "w-full h-full relative bg-stone-950", children: _jsxs(Canvas, { camera: { position: [0, 10, 15], fov: 60 }, shadows: true, className: "w-full h-full", children: [_jsx("color", { attach: "background", args: ['#0c0a09'] }), _jsx("ambientLight", { intensity: 0.4 }), _jsx("directionalLight", { position: [10, 20, 10], intensity: 0.8, castShadow: true, "shadow-mapSize-width": 2048, "shadow-mapSize-height": 2048 }), _jsx("pointLight", { position: [-10, 15, -10], intensity: 0.5 }), _jsx(Grid, { renderOrder: -1, position: [0, 0, 0], args: [50, 50], cellSize: 1, cellThickness: 0.5, cellColor: "#27272a", sectionSize: 5, sectionThickness: 1, sectionColor: "#3f3f46", fadeDistance: 30, infiniteGrid: true }), _jsx(OrbitControls, { makeDefault: true, enabled: enableControls, maxPolarAngle: Math.PI / 2 - 0.05, minDistance: 2, maxDistance: 100 }), objects.map((obj) => {
                    if (obj.type === 'sticky') {
                        return (_jsx(StickyNote, { object: obj, isSelected: selectedObjectId === obj.id, onSelect: () => onSelectObject(obj.id), onUpdate: (data) => onUpdateObject(obj.id, data), onMove: (pos) => onUpdateObjectPosition(obj.id, pos), activeTool: activeTool }, obj.id));
                    }
                    if (obj.type === 'drawing') {
                        return (_jsx(DrawingObject, { object: obj, isSelected: selectedObjectId === obj.id, onSelect: () => onSelectObject(obj.id), activeTool: activeTool }, obj.id));
                    }
                    return null;
                }), currentThreeDrawingPoints.length >= 2 && (_jsxs("line", { children: [_jsx("bufferGeometry", { children: _jsx("float32BufferAttribute", { attach: "attributes-position", args: [
                                    new Float32Array(currentThreeDrawingPoints.flatMap((v) => [v.x, v.y, v.z])),
                                    3,
                                ] }) }), _jsx("lineBasicMaterial", { color: "#3b82f6", linewidth: 3 })] })), _jsx(InteractionPlane, { activeTool: activeTool, onAddObject: onAddObject, onStartDrawing: onStartDrawing, onDrawMove: onDrawMove, onEndDrawing: onEndDrawing, onSelectObject: onSelectObject }), children] }) }));
};
export default Canvas3D;
