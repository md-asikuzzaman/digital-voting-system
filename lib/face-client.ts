import type * as FaceAPI from "@vladmandic/face-api";

let faceApi: typeof FaceAPI | null = null;
let loading: Promise<void> | null = null;

async function ensureTextCoders() {
  if (typeof globalThis.TextEncoder === "undefined") {
    const { TextEncoder } = await import("util");
    globalThis.TextEncoder = TextEncoder as typeof globalThis.TextEncoder;
  }

  if (typeof globalThis.TextDecoder === "undefined") {
    const { TextDecoder } = await import("util");
    globalThis.TextDecoder = TextDecoder as typeof globalThis.TextDecoder;
  }
}

export async function loadFaceModels() {
  if (typeof window === "undefined") {
    throw new Error("Face models can only be loaded in the browser.");
  }

  await ensureTextCoders();

  if (!faceApi) {
    faceApi = await import("@vladmandic/face-api");
  }

  if (!loading) {
    loading = Promise.all([
      faceApi.nets.tinyFaceDetector.loadFromUri("/models/face-api"),
      faceApi.nets.faceLandmark68Net.loadFromUri("/models/face-api"),
      faceApi.nets.faceRecognitionNet.loadFromUri("/models/face-api"),
      faceApi.nets.ageGenderNet.loadFromUri("/models/face-api"),
    ])
      .then(() => undefined)
      .catch((error) => {
        loading = null;
        throw error;
      });
  }

  await loading;

  return faceApi;
}

export async function getFaceEmbedding(video: HTMLVideoElement) {
  const api = await loadFaceModels();

  const results = await api
    .detectAllFaces(
      video,
      new api.TinyFaceDetectorOptions({
        inputSize: 416,
        scoreThreshold: 0.3,
      }),
    )
    .withFaceLandmarks()
    .withFaceDescriptors();

  const result = results.sort(
    (left, right) => right.detection.score - left.detection.score,
  )[0];

  if (!result) {
    throw new Error(
      "No face detected. Center your face in the camera and try again.",
    );
  }

  console.log(result.descriptor);

  return Array.from(result.descriptor);
}

export function compareFaces(
  registered: number[],
  current: number[],
  threshold = 0.5,
) {
  if (registered.length !== 128 || current.length !== 128) {
    throw new Error("Invalid face descriptor");
  }

  let sumSq = 0;
  for (let i = 0; i < 128; i++) {
    const diff = registered[i] - current[i];
    sumSq += diff * diff;
  }

  const distance = Math.sqrt(sumSq);

  return {
    matched: distance < threshold,
    distance,
  };
}
