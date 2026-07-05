import { create } from 'zustand';
export const useGestureStore = create((set) => ({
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
