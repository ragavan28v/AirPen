import React from 'react';
import { SmartObject, DrawingData } from '@airpen/types';
import { Line as DreiLine } from '@react-three/drei';

interface DrawingObjectProps {
  object: SmartObject<DrawingData>;
  isSelected: boolean;
  onSelect: () => void;
  activeTool: string;
}

export const DrawingObject: React.FC<DrawingObjectProps> = ({
  object,
  isSelected,
  onSelect,
  activeTool,
}) => {
  const { points, color, width } = object.data;

  if (!points || points.length < 2) return null;

  const arrayPoints = points.map((p) => [p.x, p.y, p.z] as [number, number, number]);

  const handlePointerDown = (e: any) => {
    if (activeTool !== 'select') return;
    e.stopPropagation();
    onSelect();
  };

  return (
    <group onPointerDown={handlePointerDown}>
      <DreiLine
        points={arrayPoints}
        color={color || '#000000'}
        lineWidth={width || 3}
      />
      {isSelected && (
        <DreiLine
          points={arrayPoints}
          color="#3b82f6"
          lineWidth={(width || 3) + 2}
          dashed
          dashSize={0.2}

          gapSize={0.1}
        />
      )}
    </group>
  );
};
