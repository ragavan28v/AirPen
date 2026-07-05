import { HandLandmark, HandGesture } from '@airpen/types';

// Simple Euclidean distance helper in 3D
export function getDistance(p1: HandLandmark, p2: HandLandmark): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
}

export function classifyHandGesture(landmarks: HandLandmark[]): { gesture: HandGesture; confidence: number } {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: 'none', confidence: 0 };
  }

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];
  const middleTip = landmarks[12];
  const ringTip = landmarks[16];
  const pinkyTip = landmarks[20];
  const wrist = landmarks[0];

  // 1. Detect Pinch (Thumb Tip to Index Tip)
  const pinchDist = getDistance(thumbTip, indexTip);
  if (pinchDist < 0.04) {
    return { gesture: 'pinch', confidence: Math.max(0.5, 1 - pinchDist / 0.04) };
  }

  // 2. Detect Grab/Fist (All finger tips close to wrist / palm base relative to hand size)
  // Let's use landmark 9 (middle finger MCP joint) or palm width as reference hand scale
  const handScale = getDistance(wrist, landmarks[9]);
  
  const indexCurl = getDistance(indexTip, wrist);
  const middleCurl = getDistance(middleTip, wrist);
  const ringCurl = getDistance(ringTip, wrist);
  const pinkyCurl = getDistance(pinkyTip, wrist);

  // If all finger tips are curled in close to the palm relative to scale
  const isGrab = indexCurl < handScale * 0.8 &&
                 middleCurl < handScale * 0.8 &&
                 ringCurl < handScale * 0.8 &&
                 pinkyCurl < handScale * 0.8;

  if (isGrab) {
    return { gesture: 'grab', confidence: 0.9 };
  }

  // 3. Detect Pointing (Index finger extended, other fingers curled)
  const indexExtended = landmarks[8].y < landmarks[6].y;
  const middleCurled = landmarks[12].y > landmarks[10].y;
  const ringCurled = landmarks[16].y > landmarks[14].y;
  const pinkyCurled = landmarks[20].y > landmarks[18].y;

  if (indexExtended && middleCurled && ringCurled && pinkyCurled) {
    return { gesture: 'point', confidence: 0.85 };
  }

  return { gesture: 'none', confidence: 1.0 };
}
