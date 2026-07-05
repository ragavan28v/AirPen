import { create } from 'zustand';
import { SmartObject, ActiveTool, Vector3D } from '@airpen/types';
import { db } from '../services/db';
import { recognizeStrokeShape } from '@airpen/recognition';

interface SceneState {
  objects: SmartObject[];
  activeTool: ActiveTool;
  selectedObjectId: string | null;
  currentDrawingPoints: { x: number; y: number; z: number }[];
  undoStack: SmartObject[][];
  redoStack: SmartObject[][];

  // Actions
  loadFromDB: () => Promise<void>;
  setActiveTool: (tool: ActiveTool) => void;
  setSelectedObjectId: (id: string | null) => void;
  addObject: (type: 'sticky' | 'drawing', position: Vector3D, extraData?: any) => Promise<void>;
  updateObject: (id: string, data: any) => Promise<void>;
  updateObjectPosition: (id: string, pos: Vector3D) => Promise<void>;
  deleteObject: (id: string) => Promise<void>;
  
  // Drawing actions
  startDrawing: (point: { x: number; y: number; z: number }) => void;
  drawMove: (point: { x: number; y: number; z: number }) => void;
  endDrawing: (color?: string, width?: number) => Promise<void>;

  // History actions
  pushToHistory: (currentObjects: SmartObject[]) => void;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
}

const DEFAULT_WORKSPACE_ID = 'local-workspace';

export const useSceneStore = create<SceneState>((set, get) => ({
  objects: [],
  activeTool: 'select',
  selectedObjectId: null,
  currentDrawingPoints: [],
  undoStack: [],
  redoStack: [],

  loadFromDB: async () => {
    const objs = await db.objects.toArray();
    set({ objects: objs });
  },

  setActiveTool: (tool) => {
    set({ activeTool: tool, selectedObjectId: null });
  },

  setSelectedObjectId: (id) => {
    set({ selectedObjectId: id });
  },

  pushToHistory: (currentObjects) => {
    const { undoStack } = get();
    // Keep max 50 items in undo stack
    const newStack = [...undoStack, JSON.parse(JSON.stringify(currentObjects))];
    if (newStack.length > 50) newStack.shift();
    set({ undoStack: newStack, redoStack: [] });
  },

  addObject: async (type, position, extraData = {}) => {
    const { objects, pushToHistory } = get();
    pushToHistory(objects);

    const id = crypto.randomUUID();
    const newObj: SmartObject = {
      id,
      workspaceId: DEFAULT_WORKSPACE_ID,
      type,
      position,
      rotation: { x: 0, y: 0, z: 0, w: 1 },
      scale: { x: 1, y: 1, z: 1 },
      data: type === 'sticky' 
        ? { text: '', color: extraData.color || '#fef08a' }
        : extraData,
      tags: [],
      relationships: [],
      createdBy: 'local-user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newObjects = [...objects, newObj];
    set({ objects: newObjects, selectedObjectId: id });
    await db.objects.put(newObj);
  },

  updateObject: async (id, updatedData) => {
    const { objects, pushToHistory } = get();
    pushToHistory(objects);

    const updatedObjects = objects.map((obj) => {
      if (obj.id === id) {
        const newObj = {
          ...obj,
          data: { ...obj.data, ...updatedData },
          updatedAt: new Date().toISOString(),
        };
        db.objects.put(newObj); // Async save
        return newObj;
      }
      return obj;
    });

    set({ objects: updatedObjects });
  },

  updateObjectPosition: async (id, pos) => {
    const { objects } = get();
    // For position updates during dragging, don't flood undo stack.
    // Undo stack is saved onPointerDown / gesture start.
    const updatedObjects = objects.map((obj) => {
      if (obj.id === id) {
        const newObj = {
          ...obj,
          position: pos,
          updatedAt: new Date().toISOString(),
        };
        db.objects.put(newObj); // Async save
        return newObj;
      }
      return obj;
    });

    set({ objects: updatedObjects });
  },

  deleteObject: async (id) => {
    const { objects, selectedObjectId, pushToHistory } = get();
    pushToHistory(objects);

    const newObjects = objects.filter((o) => o.id !== id);
    set({
      objects: newObjects,
      selectedObjectId: selectedObjectId === id ? null : selectedObjectId,
    });
    await db.objects.delete(id);
  },

  startDrawing: (point) => {
    set({ currentDrawingPoints: [point] });
  },

  drawMove: (point) => {
    const { currentDrawingPoints } = get();
    // Debounce/limit points collection spacing (minimum 0.05 units)
    if (currentDrawingPoints.length > 0) {
      const last = currentDrawingPoints[currentDrawingPoints.length - 1];
      const dist = Math.hypot(point.x - last.x, point.z - last.z);
      if (dist < 0.05) return;
    }
    set({ currentDrawingPoints: [...currentDrawingPoints, point] });
  },

  endDrawing: async (color = '#3b82f6', width = 3) => {
    const { currentDrawingPoints, addObject } = get();
    if (currentDrawingPoints.length < 2) {
      set({ currentDrawingPoints: [] });
      return;
    }

    const recognized = recognizeStrokeShape(currentDrawingPoints);
    set({ currentDrawingPoints: [] });

    if (recognized.type === 'box') {
      // Create a sticky note at the center of the recognized box
      await addObject('sticky', recognized.center, {
        text: 'Recognized Shape',
        color: '#bbf7d0', // Use light green for recognized shapes
      });
    } else {
      // Create a standard drawing spline
      await addObject('drawing', { x: 0, y: 0, z: 0 }, {
        points: currentDrawingPoints,
        color,
        width,
      });
    }
  },

  undo: async () => {
    const { undoStack, objects, redoStack } = get();
    if (undoStack.length === 0) return;

    const previous = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);

    set({
      objects: previous,
      undoStack: newUndoStack,
      redoStack: [...redoStack, JSON.parse(JSON.stringify(objects))],
      selectedObjectId: null,
    });

    // Sync state back to DB
    await db.objects.clear();
    await db.objects.bulkPut(previous);
  },

  redo: async () => {
    const { redoStack, objects, undoStack } = get();
    if (redoStack.length === 0) return;

    const next = redoStack[redoStack.length - 1];
    const newRedoStack = redoStack.slice(0, -1);

    set({
      objects: next,
      redoStack: newRedoStack,
      undoStack: [...undoStack, JSON.parse(JSON.stringify(objects))],
      selectedObjectId: null,
    });

    // Sync state back to DB
    await db.objects.clear();
    await db.objects.bulkPut(next);
  },
}));
