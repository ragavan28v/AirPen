import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { SmartObject, StickyNoteData } from '@airpen/types';

interface StickyNoteProps {
  object: SmartObject<StickyNoteData>;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (data: Partial<StickyNoteData>) => void;
  onMove: (position: { x: number; y: number; z: number }) => void;
  activeTool: string;
}

export const StickyNote: React.FC<StickyNoteProps> = ({
  object,
  isSelected,
  onSelect,
  onUpdate,
  onMove,
  activeTool,
}) => {
  const meshRef = useRef<any>(null);
  const { x, y, z } = object.position;
  const { text, color } = object.data;

  // Pointer drag implementation for 3D placement
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const initialObjectPos = useRef<{ x: number; y: number; z: number } | null>(null);

  const handlePointerDown = (e: any) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    onSelect();
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
    initialObjectPos.current = { x, y, z };
    
    // Set pointer capture to ensure we receive move events even if mouse leaves mesh
    e.target.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: any) => {
    if (!pointerDownPos.current || !initialObjectPos.current || activeTool !== 'select') return;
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

  const handlePointerUp = (e: any) => {
    if (!pointerDownPos.current) return;
    e.stopPropagation();
    pointerDownPos.current = null;
    initialObjectPos.current = null;
    try {
      e.target.releasePointerCapture(e.pointerId);
    } catch (err) {}
  };

  return (
    <group position={[x, y, z]}>
      {/* 3D Board Backing */}
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2, 2, 0.05]} />
        <meshStandardMaterial
          color={color || '#fef08a'}
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>


      {/* HTML Content Overlay */}
      <Html
        position={[0, 0, 0.026]}
        center
        distanceFactor={6}
        transform
      >
        <div
          style={{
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
          }}
          className="select-none"
        >
          <textarea
            value={text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            placeholder="Type something..."
            className="w-full h-full bg-transparent border-none outline-none resize-none text-stone-900 placeholder-stone-500 font-medium"
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              resize: 'none',
              width: '100%',
              height: '100%',
              pointerEvents: 'auto',
            }}
          />
        </div>
      </Html>
    </group>
  );
};
