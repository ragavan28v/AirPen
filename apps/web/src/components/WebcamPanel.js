import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { useGestureStore } from '../store/gestureStore';
import { classifyHandGesture } from '@airpen/gesture-engine';
export const WebcamPanel = () => {
    const { isWebcamActive, setWebcamActive, setGestureState, setTracking, detectedGesture } = useGestureStore();
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const cameraRef = useRef(null);
    const handsRef = useRef(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    useEffect(() => {
        if (!isWebcamActive) {
            stopCamera();
            return;
        }
        startCamera();
        return () => {
            stopCamera();
        };
    }, [isWebcamActive]);
    const loadScripts = async () => {
        if (window.Hands && window.Camera)
            return;
        return new Promise((resolve, reject) => {
            // Load Hands
            const handsScript = document.createElement('script');
            handsScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
            handsScript.crossOrigin = 'anonymous';
            // Load Camera
            const cameraScript = document.createElement('script');
            cameraScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
            cameraScript.crossOrigin = 'anonymous';
            handsScript.onload = () => {
                document.head.appendChild(cameraScript);
            };
            cameraScript.onload = () => {
                resolve();
            };
            handsScript.onerror = reject;
            cameraScript.onerror = reject;
            document.head.appendChild(handsScript);
        });
    };
    const startCamera = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await loadScripts();
            if (!videoRef.current || !canvasRef.current)
                return;
            // Initialize MediaPipe Hands
            const hands = new window.Hands({
                locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
            });
            hands.setOptions({
                maxNumHands: 1,
                modelComplexity: 1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });
            hands.onResults(handleResults);
            handsRef.current = hands;
            // Initialize Camera Utils
            const camera = new window.Camera(videoRef.current, {
                onFrame: async () => {
                    if (videoRef.current) {
                        await hands.send({ image: videoRef.current });
                    }
                },
                width: 320,
                height: 240,
            });
            cameraRef.current = camera;
            await camera.start();
            setTracking(true);
        }
        catch (err) {
            console.error(err);
            setError('Could not access camera or load hand tracking models.');
            setWebcamActive(false);
        }
        finally {
            setIsLoading(false);
        }
    };
    const stopCamera = () => {
        if (cameraRef.current) {
            cameraRef.current.stop();
            cameraRef.current = null;
        }
        if (handsRef.current) {
            handsRef.current.close();
            handsRef.current = null;
        }
        setTracking(false);
        setGestureState('none', 0);
    };
    const handleResults = (results) => {
        if (!canvasRef.current || !videoRef.current)
            return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Draw video frame mirror image
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            // Draw skeleton landmarks
            ctx.fillStyle = '#3b82f6';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            for (const landmark of landmarks) {
                // Map landmarks (normalized) to canvas pixel coordinates
                const x = (1 - landmark.x) * canvas.width; // mirror
                const y = landmark.y * canvas.height;
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.fill();
            }
            // Classify gesture
            const { gesture, confidence } = classifyHandGesture(landmarks);
            const indexTip = landmarks[8];
            // Mirror indexTip x because the webcam is mirrored
            const screenX = (0.5 - indexTip.x) * 2;
            const screenY = (0.5 - indexTip.y) * 2;
            setGestureState(gesture, confidence, { x: screenX, y: screenY });
        }
        else {
            setGestureState('none', 0, null);
        }
    };
    return (_jsxs("div", { className: "absolute bottom-4 right-4 z-10 w-80 glass-panel rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300", children: [_jsxs("div", { className: "p-3 border-b border-stone-800 flex items-center justify-between bg-stone-900/30", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Camera, { className: "w-4 h-4 text-blue-500" }), _jsx("span", { className: "text-sm font-semibold text-stone-200", children: "Spatial Camera" })] }), _jsx("button", { onClick: () => setWebcamActive(!isWebcamActive), className: `px-3 py-1 text-xs rounded-full transition-all ${isWebcamActive
                            ? 'bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/40'
                            : 'bg-blue-600 text-white hover:bg-blue-500'}`, children: isWebcamActive ? 'Stop Engine' : 'Start Engine' })] }), _jsxs("div", { className: "relative aspect-video w-full bg-stone-950 flex items-center justify-center overflow-hidden", children: [isLoading && (_jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center bg-stone-950/80 z-20 space-y-2", children: [_jsx("div", { className: "w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" }), _jsx("span", { className: "text-xs text-stone-400", children: "Loading Handpose Models..." })] })), error && (_jsx("div", { className: "absolute inset-0 p-4 flex flex-col items-center justify-center bg-stone-950 text-center z-20 space-y-2", children: _jsx("span", { className: "text-xs text-red-400", children: error }) })), !isWebcamActive && !isLoading && (_jsxs("div", { className: "flex flex-col items-center justify-center text-stone-600 text-center p-4", children: [_jsx(Camera, { className: "w-10 h-10 mb-2 text-stone-800" }), _jsx("span", { className: "text-xs", children: "Camera Feed Inactive" }), _jsx("span", { className: "text-[10px] text-stone-700 mt-1", children: "Start gesture engine to calibrate hand landmarks" })] })), _jsx("video", { ref: videoRef, className: "hidden", playsInline: true, muted: true, width: "320", height: "240" }), _jsx("canvas", { ref: canvasRef, width: "320", height: "240", className: `w-full h-full object-cover transform -scale-x-100 ${isWebcamActive ? 'block' : 'hidden'}` }), isWebcamActive && !isLoading && (_jsxs("div", { className: "absolute top-2 left-2 px-2.5 py-1 rounded-full bg-stone-900/80 border border-stone-800 text-[10px] font-semibold text-stone-300 flex items-center gap-1.5 uppercase font-mono shadow-md", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" }), "Detected: ", _jsx("span", { className: "text-blue-400", children: detectedGesture })] }))] })] }));
};
export default WebcamPanel;
