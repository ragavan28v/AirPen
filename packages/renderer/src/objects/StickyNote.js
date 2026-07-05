import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from 'react';
import { Html } from '@react-three/drei';
export const StickyNote = ({ object, isSelected, onSelect, onUpdate, onMove, activeTool, }) => {
    const meshRef = useRef(null);
    const { x, y, z } = object.position;
    const { text, color } = object.data;
    // Pointer drag implementation for 3D placement
    const pointerDownPos = useRef(null);
    const initialObjectPos = useRef(null);
    const handlePointerDown = (e) => {
        if (activeTool !== 'select')
            return;
        e.stopPropagation();
        onSelect();
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
        initialObjectPos.current = { x, y, z };
        // Set pointer capture to ensure we receive move events even if mouse leaves mesh
        e.target.setPointerCapture(e.pointerId);
    };
    const handlePointerMove = (e) => {
        if (!pointerDownPos.current || !initialObjectPos.current || activeTool !== 'select')
            return;
        e.stopPropagation();
        // Simple drag projection: projects pointer movement onto the horizontal XZ plane
        // We can estimate the delta by using the raycast intersection point on the plane.
        if (e.point) {
            onMove({
                x: e.point.x,
                y: initialObjectPos.current.y, // keep y height lock
                z: e.point.z,
            });
        }
    };
    const handlePointerUp = (e) => {
        if (!pointerDownPos.current)
            return;
        e.stopPropagation();
        pointerDownPos.current = null;
        initialObjectPos.current = null;
        try {
            e.target.releasePointerCapture(e.pointerId);
        }
        catch (err) { }
    };
    return (_jsxs("group", { position: [x, y, z], children: [_jsxs("mesh", { ref: meshRef, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, castShadow: true, receiveShadow: true, children: [_jsx("boxGeometry", { args: [2, 2, 0.05] }), _jsx("meshStandardMaterial", { color: color || '#fef08a', roughness: 0.4, metalness: 0.1 })] }), _jsx(Html, { position: [0, 0, 0.026], center: true, distanceFactor: 6, transform: true, children: _jsx("div", { style: {
                        width: '180px',
                        height: '180px',
                        padding: '16px',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        color: '#1c1917',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-start',
                        backgroundColor: color || '#fef08a',
                        borderRadius: '12px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                        border: isSelected ? '3px solid #3b82f6' : '1px solid rgba(0,0,0,0.1)',
                        backfaceVisibility: 'hidden',
                        pointerEvents: 'none',
                        overflow: 'hidden',
                    }, className: "select-none", children: _jsx("textarea", { value: text, onChange: (e) => onUpdate({ text: e.target.value }), placeholder: "Type something...", className: "w-full h-full bg-transparent border-none outline-none resize-none text-stone-900 placeholder-stone-500 font-medium", style: {
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            resize: 'none',
                            width: '100%',
                            height: '100%',
                            pointerEvents: 'auto',
                        } }) }) })] }));
};
