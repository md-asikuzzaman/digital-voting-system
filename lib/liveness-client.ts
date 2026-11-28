import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

let landmarkerPromise: Promise<FaceLandmarker> | null = null;
let lastTimestamp = -1;

export interface LivenessFrameResult {
  blinked: boolean;
  eyeBlinkLeft: number;
  eyeBlinkRight: number;
}

export function getFaceLandmarker() {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("FaceLandmarker can only be initialized in the browser."),
    );
  }

  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
      );

      try {
        return await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/mediapipe/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      } catch {
        return FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/models/mediapipe/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });
      }
    })().catch((error) => {
      landmarkerPromise = null;
      throw error;
    });
  }

  return landmarkerPromise;
}

export function analyzeLivenessFrame(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  blinkThreshold = 0.55,
): LivenessFrameResult {
  const now = performance.now();
  const timestamp = now > lastTimestamp ? now : lastTimestamp + 1;
  lastTimestamp = timestamp;

  const result = landmarker.detectForVideo(video, timestamp);
  const categories = result.faceBlendshapes?.[0]?.categories;

  if (!categories) {
    return {
      blinked: false,
      eyeBlinkLeft: 0,
      eyeBlinkRight: 0,
    };
  }

  const eyeBlinkLeft =
    categories.find((item) => item.categoryName === "eyeBlinkLeft")?.score ?? 0;
  const eyeBlinkRight =
    categories.find((item) => item.categoryName === "eyeBlinkRight")?.score ??
    0;

  const blinked =
    eyeBlinkLeft > blinkThreshold && eyeBlinkRight > blinkThreshold;

  return {
    blinked,
    eyeBlinkLeft,
    eyeBlinkRight,
  };
}
