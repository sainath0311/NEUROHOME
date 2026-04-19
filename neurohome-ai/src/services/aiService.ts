import { Hands, Results } from '@mediapipe/hands';
import { FaceMesh, Results as FaceResults } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

export class AIService {
  private hands: Hands;
  private faceMesh: FaceMesh;
  private camera: Camera | null = null;
  private videoElement: HTMLVideoElement | null = null;

  constructor() {
    this.hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    this.hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    this.faceMesh = new FaceMesh({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
    });

    this.faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
  }

  async start(video: HTMLVideoElement, onHands: (results: Results) => void, onFace: (results: FaceResults) => void) {
    this.videoElement = video;
    this.hands.onResults(onHands);
    this.faceMesh.onResults(onFace);

    this.camera = new Camera(video, {
      onFrame: async () => {
        await this.hands.send({ image: video });
        await this.faceMesh.send({ image: video });
      },
      width: 1280,
      height: 720
    });

    try {
      await this.camera.start();
    } catch (error) {
      console.error("Failed to acquire camera feed:", error);
      throw error;
    }
  }

  stop() {
    this.camera?.stop();
  }

  static countFingers(results: Results): number {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return 0;
    
    const landmarks = results.multiHandLandmarks[0];
    const fingerTips = [8, 12, 16, 20]; // Index, Middle, Ring, Pinky
    const fingerPips = [6, 10, 14, 18];
    
    let count = 0;
    
    // Index, Middle, Ring, Pinky
    for (let i = 0; i < 4; i++) {
      if (landmarks[fingerTips[i]].y < landmarks[fingerPips[i]].y) {
        count++;
      }
    }
    
    // Thumb (Special case)
    // Checking if thumb tip is further from palm than thumb base
    const thumbTip = landmarks[4];
    const thumbBase = landmarks[2];
    const isHandRight = results.multiHandedness[0].label === 'Right';
    
    if (isHandRight) {
      if (thumbTip.x < thumbBase.x) count++;
    } else {
      if (thumbTip.x > thumbBase.x) count++;
    }
    
    return count;
  }

  static detectFaceOrientation(results: FaceResults): 'center' | 'left' | 'right' | null {
    if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) return null;
    const landmarks = results.multiFaceLandmarks[0];
    
    const noseTip = landmarks[1];
    const leftEdge = landmarks[234];
    const rightEdge = landmarks[454];
    
    const faceWidth = Math.abs(rightEdge.x - leftEdge.x);
    const nosePosition = (noseTip.x - leftEdge.x) / faceWidth;
    
    if (nosePosition < 0.4) return 'left';
    if (nosePosition > 0.6) return 'right';
    return 'center';
  }
}

export const aiService = new AIService();
