import { DrawingPoint } from '@airpen/types';

interface RecognizedShape {
  type: 'box' | 'line' | 'unknown';
  center: { x: number; y: number; z: number };
  size: { x: number; y: number; z: number };
}

export function recognizeStrokeShape(points: DrawingPoint[]): RecognizedShape {
  if (!points || points.length < 5) {
    return { type: 'unknown', center: { x: 0, y: 0, z: 0 }, size: { x: 0, y: 0, z: 0 } };
  }

  // 1. Calculate bounding box
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
    if (pt.z < minZ) minZ = pt.z;
    if (pt.z > maxZ) maxZ = pt.z;
  }

  const dx = maxX - minX;
  const dy = maxY - minY;
  const dz = maxZ - minZ;

  const center = {
    x: (minX + maxX) / 2,
    y: (minY + maxY) / 2,
    z: (minZ + maxZ) / 2,
  };

  const size = {
    x: Math.max(0.1, dx),
    y: Math.max(0.1, dy),
    z: Math.max(0.1, dz),
  };

  // 2. Check if it's a closed shape (loop)
  const start = points[0];
  const end = points[points.length - 1];
  const startEndDist = Math.hypot(start.x - end.x, start.z - end.z); // use XZ plane distance primarily
  
  // Hand scale estimation: diagonal length of bounding box
  const diagonal = Math.hypot(dx, dz);

  // If start and end are close, it is likely a closed loop (like a square/rectangle)
  if (startEndDist < diagonal * 0.3) {
    // Recognize as a 3D box primitive (bounding box)
    return {
      type: 'box',
      center,
      size,
    };
  }

  return { type: 'unknown', center, size };
}
