import { create } from 'zustand';
import { HandGesture } from '@airpen/types';

interface GestureState {
  isWebcamActive: boolean;
  detectedGesture: HandGesture;
  confidence: number;
  isTracking: boolean;
  screenPosition: { x: number; y: number } | null;

  setWebcamActive: (active: boolean) => void;
  setGestureState: (gesture: HandGesture, confidence: number, screenPosition?: { x: number; y: number } | null) => void;
  setTracking: (tracking: boolean) => void;
}

export const useGestureStore = create<GestureState>((set) => ({
  isWebcamActive: false,
  detectedGesture: 'none',
  confidence: 0,
  isTracking: false,
  screenPosition: null,

  setWebcamActive: (active) => set({ isWebcamActive: active, isTracking: active ? get().isTracking : false }),
  setGestureState: (gesture, confidence, screenPosition = null) => set({ detectedGesture: gesture, confidence, screenPosition }),
  setTracking: (tracking) => set({ isTracking: tracking }),
}));

// Helper getter to avoid circular import issues
const get = () => useGestureStore.getState();
