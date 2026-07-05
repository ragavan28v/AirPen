export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Quaternion4D {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface SmartObject<T = any> {
  id: string;
  workspaceId: string;
  type: 'sticky' | 'drawing' | 'primitive3d' | 'connector' | 'text';
  position: Vector3D;
  rotation: Quaternion4D;
  scale: Vector3D;
  data: T;
  tags: string[];
  relationships: Array<{ targetId: string; kind: string }>;
  aiContext?: any;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface StickyNoteData {
  text: string;
  color: string;
}

export interface DrawingPoint {
  x: number;
  y: number;
  z: number;
  pressure?: number;
}

export interface DrawingData {
  points: DrawingPoint[];
  color: string;
  width: number;
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTool = 'select' | 'sticky' | 'draw' | 'delete';

export interface CameraState {
  position: [number, number, number];
  target: [number, number, number];
}

export type HandGesture = 'none' | 'pinch' | 'grab' | 'swipe' | 'point';

export interface HandLandmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureState {
  isEnabled: boolean;
  gesture: HandGesture;
  confidence: number;
  landmarks: HandLandmark[];
  screenPosition: { x: number; y: number } | null;
}

