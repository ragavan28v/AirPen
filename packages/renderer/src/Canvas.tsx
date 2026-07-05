import React, { useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { SmartObject, ActiveTool } from '@airpen/types';
import { StickyNote } from './objects/StickyNote';
import { DrawingObject } from './objects/DrawingObject';

interface Canvas3DProps {
  objects: SmartObject[];
  activeTool: ActiveTool;
  selectedObjectId: string | null;
  onSelectObject: (id: string | null) => void;
  onAddObject: (type: 'sticky', position: { x: number; y: number; z: number }) => void;
  onUpdateObject: (id: string, data: any) => void;
  onUpdateObjectPosition: (id: string, pos: { x: number; y: number; z: number }) => void;
  currentDrawingPoints: { x: number; y: number; z: number }[];
  onStartDrawing: (point: { x: number; y: number; z: number }) => void;
  onDrawMove: (point: { x: number; y: number; z: number }) => void;
  onEndDrawing: () => void;
  children?: React.ReactNode;
}

// Internal component to handle interactions with the grid plane / background
const InteractionPlane: React.FC<{
  activeTool: ActiveTool;
  onAddObject: (type: 'sticky', position: { x: number; y: number; z: number }) => void;
  onStartDrawing: (point: { x: number; y: number; z: number }) => void;
  onDrawMove: (point: { x: number; y: number; z: number }) => void;
  onEndDrawing: () => void;
  onSelectObject: (id: string | null) => void;
}> = ({
  activeTool,
  onAddObject,
  onStartDrawing,
  onDrawMove,
  onEndDrawing,
  onSelectObject,
}) => {
  const { camera } = useThree();
  const [isDrawing, setIsDrawing] = useState(false);
  const drawingPlaneRef = useRef<THREE.Plane | null>(null);

  const getIntersectionPoint = (e: any) => {
    // Project raycast on y=0 plane
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const target = new THREE.Vector3();
    e.ray.intersectPlane(plane, target);
    return target;
  };

  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    const pt = getIntersectionPoint(e);

    if (activeTool === 'sticky') {
      onAddObject('sticky', { x: pt.x, y: 0.1, z: pt.z });
    } else if (activeTool === 'draw') {
      // Calculate drawing plane perpendicular to camera direction
      const cameraDirection = new THREE.Vector3();
      (camera as any).getWorldDirection(cameraDirection);
      
      const planeNormal = cameraDirection.clone().multiplyScalar(-1).normalize();
      const drawingPlane = new THREE.Plane();
      drawingPlane.setFromNormalAndCoplanarPoint(planeNormal as any, pt as any);
      drawingPlaneRef.current = drawingPlane as any;

      setIsDrawing(true);
      onStartDrawing({ x: pt.x, y: pt.y, z: pt.z });
      e.target.setPointerCapture(e.pointerId);
    } else if (activeTool === 'select') {
      onSelectObject(null);
    }
  };

  const handlePointerMove = (e: any) => {
    if (activeTool === 'draw' && isDrawing && drawingPlaneRef.current) {
      e.stopPropagation();
      const target = new THREE.Vector3();
      e.ray.intersectPlane(drawingPlaneRef.current, target);
      onDrawMove({ x: target.x, y: target.y, z: target.z });
    }
  };

  const handlePointerUp = (e: any) => {
    if (activeTool === 'draw' && isDrawing) {
      e.stopPropagation();
      setIsDrawing(false);
      drawingPlaneRef.current = null;
      onEndDrawing();
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      visible={false}
    >
      <planeGeometry args={[1000, 1000]} />
      <meshBasicMaterial depthWrite={false} />
    </mesh>
  );
};

export const Canvas3D: React.FC<Canvas3DProps> = ({
  objects,
  activeTool,
  selectedObjectId,
  onSelectObject,
  onAddObject,
  onUpdateObject,
  onUpdateObjectPosition,
  currentDrawingPoints,
  onStartDrawing,
  onDrawMove,
  onEndDrawing,
  children,
}) => {
  const currentThreeDrawingPoints = currentDrawingPoints.map(
    (p) => new THREE.Vector3(p.x, p.y, p.z)
  );

  // Disable OrbitControls while drawing
  const enableControls = activeTool !== 'draw';

  return (
    <div className="w-full h-full relative bg-stone-950">
      <Canvas
        camera={{ position: [0, 10, 15], fov: 60 }}
        shadows
        className="w-full h-full"
      >
        <color attach="background" args={['#0c0a09']} />
        
        {/* Lights */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={0.8}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, 15, -10]} intensity={0.5} />

        {/* Room Grid */}
        <Grid
          renderOrder={-1}
          position={[0, 0, 0]}
          args={[50, 50]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#27272a"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#3f3f46"
          fadeDistance={30}
          infiniteGrid
        />

        {/* Orbit Controls */}
        <OrbitControls
          makeDefault
          enabled={enableControls}
          maxPolarAngle={Math.PI / 2 - 0.05} // don't go below floor
          minDistance={2}
          maxDistance={100}
        />

        {/* Objects List */}
        {objects.map((obj) => {
          if (obj.type === 'sticky') {
            return (
              <StickyNote
                key={obj.id}
                object={obj}
                isSelected={selectedObjectId === obj.id}
                onSelect={() => onSelectObject(obj.id)}
                onUpdate={(data) => onUpdateObject(obj.id, data)}
                onMove={(pos) => onUpdateObjectPosition(obj.id, pos)}
                activeTool={activeTool}
              />
            );
          }
          if (obj.type === 'drawing') {
            return (
              <DrawingObject
                key={obj.id}
                object={obj}
                isSelected={selectedObjectId === obj.id}
                onSelect={() => onSelectObject(obj.id)}
                activeTool={activeTool}
              />
            );
          }
          return null;
        })}

        {/* Active Drawing Spline Render */}
        {currentThreeDrawingPoints.length >= 2 && (
          <line>
            <bufferGeometry>
              <float32BufferAttribute
                attach="attributes-position"
                args={[
                  new Float32Array(
                    currentThreeDrawingPoints.flatMap((v) => [v.x, v.y, v.z])
                  ),
                  3,
                ]}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#3b82f6" linewidth={3} />
          </line>
        )}

        {/* Interaction/Drawing Catcher Plane */}
        <InteractionPlane
          activeTool={activeTool}
          onAddObject={onAddObject}
          onStartDrawing={onStartDrawing}
          onDrawMove={onDrawMove}
          onEndDrawing={onEndDrawing}
          onSelectObject={onSelectObject}
        />

        {children}
      </Canvas>
    </div>
  );
};
export default Canvas3D;
