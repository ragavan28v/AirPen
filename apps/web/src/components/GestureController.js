import { useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGestureStore } from '../store/gestureStore';
import { useSceneStore } from '../store/sceneStore';
export const GestureController = () => {
    const { camera } = useThree();
    // Zustand store triggers
    const { screenPosition, detectedGesture, isTracking } = useGestureStore();
    const { activeTool, startDrawing, drawMove, endDrawing, selectedObjectId, setSelectedObjectId, updateObjectPosition, objects, } = useSceneStore();
    const wasPinching = useRef(false);
    const drawingPlaneRef = useRef(null);
    // Dragging state for select tool
    const isDraggingRef = useRef(false);
    const dragOffsetRef = useRef(new THREE.Vector3());
    // We run a frame loop to process the high frequency hand coordinates
    useFrame((state) => {
        if (!isTracking || !screenPosition) {
            // Clean up if tracking drops
            if (wasPinching.current) {
                endDrawing();
                wasPinching.current = false;
                drawingPlaneRef.current = null;
            }
            isDraggingRef.current = false;
            return;
        }
        // Set up raycaster from hand coordinates
        const handVector = new THREE.Vector2(screenPosition.x, screenPosition.y);
        state.raycaster.setFromCamera(handVector, camera);
        if (activeTool === 'draw') {
            const isPinchingNow = detectedGesture === 'pinch';
            if (isPinchingNow && !wasPinching.current) {
                // Start drawing: Project ray onto y=0 floor grid for starting depth
                const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
                const startPt = new THREE.Vector3();
                state.raycaster.ray.intersectPlane(floorPlane, startPt);
                // Build camera perpendicular drawing plane at this depth
                const cameraDirection = new THREE.Vector3();
                camera.getWorldDirection(cameraDirection);
                const planeNormal = cameraDirection.clone().multiplyScalar(-1).normalize();
                const drawingPlane = new THREE.Plane();
                drawingPlane.setFromNormalAndCoplanarPoint(planeNormal, startPt);
                drawingPlaneRef.current = drawingPlane;
                startDrawing({ x: startPt.x, y: startPt.y, z: startPt.z });
                wasPinching.current = true;
            }
            else if (isPinchingNow && wasPinching.current && drawingPlaneRef.current) {
                // Move drawing: project on active plane
                const currentPt = new THREE.Vector3();
                state.raycaster.ray.intersectPlane(drawingPlaneRef.current, currentPt);
                drawMove({ x: currentPt.x, y: currentPt.y, z: currentPt.z });
            }
            else if (!isPinchingNow && wasPinching.current) {
                // End drawing
                endDrawing();
                wasPinching.current = false;
                drawingPlaneRef.current = null;
            }
        }
        else if (activeTool === 'select') {
            const isGrabbingNow = detectedGesture === 'pinch' || detectedGesture === 'grab';
            if (isGrabbingNow) {
                if (!isDraggingRef.current) {
                    // Raycast to find if we hit a mesh in the scene
                    // Query objects by casting a ray in WebGL
                    const intersects = state.raycaster.intersectObjects(state.scene.children, true);
                    const hitMesh = intersects.find((hit) => hit.object.type === 'Mesh' && hit.object.parent?.position);
                    if (hitMesh) {
                        // Find which smart object corresponds to this hit mesh
                        // Match based on coordinates or mesh hierarchy names
                        const matchedObj = objects.find((o) => Math.hypot(o.position.x - hitMesh.object.parent.position.x, o.position.z - hitMesh.object.parent.position.z) < 2);
                        if (matchedObj) {
                            setSelectedObjectId(matchedObj.id);
                            isDraggingRef.current = true;
                            // Calculate offset between hit point and object center
                            const hitPoint = hitMesh.point;
                            dragOffsetRef.current.copy(hitPoint).sub(new THREE.Vector3(matchedObj.position.x, matchedObj.position.y, matchedObj.position.z));
                        }
                    }
                }
                else if (selectedObjectId) {
                    // Currently dragging: project hand onto floor plane
                    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
                    const targetPt = new THREE.Vector3();
                    state.raycaster.ray.intersectPlane(floorPlane, targetPt);
                    // Apply offset
                    const newPos = targetPt.sub(dragOffsetRef.current);
                    // Constrain height
                    updateObjectPosition(selectedObjectId, {
                        x: newPos.x,
                        y: 0.1, // Locked height for clean sliding
                        z: newPos.z,
                    });
                }
            }
            else {
                isDraggingRef.current = false;
            }
        }
    });
    return null;
};
export default GestureController;
