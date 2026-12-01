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

export async function getFaceEmbedding(
  video: HTMLVideoElement,
  options: { requireSingleFace?: boolean } = {},
) {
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

  if (options.requireSingleFace && results.length !== 1) {
    throw new Error(
      results.length === 0
        ? "No face detected. Center your face in the camera and try again."
        : "Only one face can be visible during verification.",
    );
  }

  const result = results.sort(
    (left, right) => right.detection.score - left.detection.score,
  )[0];

  if (!result) {
    throw new Error(
      "No face detected. Center your face in the camera and try again.",
    );
  }

  return Array.from(result.descriptor);
}
