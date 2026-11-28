"use client";

import { useEffect, useRef, useState } from "react";
import type * as FaceAPI from "@vladmandic/face-api";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { loadFaceModels } from "@/lib/face-client";
import { analyzeLivenessFrame, getFaceLandmarker } from "@/lib/liveness-client";

export default function Screen() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const faceApiRef = useRef<typeof FaceAPI | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const blinkSeenRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [blinkVerified, setBlinkVerified] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationId = 0;
    let active = true;

    async function initialize() {
      const [api, landmarker] = await Promise.all([
        loadFaceModels(),
        getFaceLandmarker(),
      ]);

      faceApiRef.current = api;
      landmarkerRef.current = landmarker;

      if (!active) return;

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: 640,
          height: 480,
        },
        audio: false,
      });

      if (!active) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      stream = mediaStream;

      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      await video.play();

      await new Promise<void>((resolve) => {
        if (video.readyState >= 2) {
          resolve();
        } else {
          video.onloadeddata = () => resolve();
        }
      });

      if (!active) return;

      setReady(true);

      const canvas = canvasRef.current;
      if (!canvas) return;

      const displaySize = {
        width: video.videoWidth,
        height: video.videoHeight,
      };

      api.matchDimensions(canvas, displaySize);

      async function detect() {
        if (!active) return;

        const currentApi = faceApiRef.current;
        const videoEl = videoRef.current;
        const canvasEl = canvasRef.current;

        if (!currentApi || !videoEl || !canvasEl) return;

        try {
          if (landmarkerRef.current && videoEl.readyState >= 2) {
            const { blinked } = analyzeLivenessFrame(
              landmarkerRef.current,
              videoEl,
            );
            if (blinked && !blinkSeenRef.current) {
              blinkSeenRef.current = true;
              setBlinkVerified(true);
            }
          }

          const result = await currentApi
            .detectAllFaces(
              videoEl,
              new currentApi.TinyFaceDetectorOptions({
                inputSize: 416,
                scoreThreshold: 0.3,
              }),
            )
            .withFaceLandmarks()
            .withAgeAndGender();

          if (!active) return;

          const resized = currentApi.resizeResults(result, displaySize);
          const ctx = canvasEl.getContext("2d");

          ctx?.clearRect(0, 0, canvasEl.width, canvasEl.height);
          currentApi.draw.drawDetections(canvasEl, resized);
          currentApi.draw.drawFaceLandmarks(canvasEl, resized);

          resized.forEach((item) => {
            const label = `${item.gender} (${Math.round(item.genderProbability * 100)}%) - ${Math.round(item.age)} yrs`;
            new currentApi.draw.DrawTextField(
              [label],
              item.detection.box.bottomLeft,
            ).draw(canvasEl);
          });
        } catch (error) {
          console.error("Detection frame error:", error);
        }

        if (active) {
          animationId = requestAnimationFrame(() => {
            void detect();
          });
        }
      }

      void detect();
    }

    initialize().catch(console.error);

    return () => {
      active = false;
      cancelAnimationFrame(animationId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function handlePrintValue() {
    const video = videoRef.current;
    if (!video || !ready) {
      console.log("Camera or models not ready yet");
      return;
    }

    setCapturing(true);
    try {
      const api = faceApiRef.current ?? (await loadFaceModels());
      faceApiRef.current = api;

      const livenessFrame = landmarkerRef.current
        ? analyzeLivenessFrame(landmarkerRef.current, video)
        : { blinked: false, eyeBlinkLeft: 0, eyeBlinkRight: 0 };

      const detection = await api
        .detectSingleFace(
          video,
          new api.TinyFaceDetectorOptions({
            inputSize: 416,
            scoreThreshold: 0.3,
          }),
        )
        .withFaceLandmarks()
        .withAgeAndGender()
        .withFaceDescriptor();

      if (!detection) {
        console.log("No face detected on button click", {
          liveness: {
            blinkVerified: blinkSeenRef.current,
            instantBlink: livenessFrame.blinked,
            eyeBlinkLeft: Number(livenessFrame.eyeBlinkLeft.toFixed(3)),
            eyeBlinkRight: Number(livenessFrame.eyeBlinkRight.toFixed(3)),
          },
        });
        return;
      }

      const embedding = Array.from(detection.descriptor);

      console.log("Face + liveness value on click:", {
        liveness: {
          blinkVerified: blinkSeenRef.current,
          instantBlink: livenessFrame.blinked,
          eyeBlinkLeft: Number(livenessFrame.eyeBlinkLeft.toFixed(3)),
          eyeBlinkRight: Number(livenessFrame.eyeBlinkRight.toFixed(3)),
        },
        demographics: {
          age: Math.round(detection.age),
          gender: detection.gender,
          genderProbability: Number(detection.genderProbability.toFixed(3)),
        },
        score: Number(detection.detection.score.toFixed(3)),
        box: detection.detection.box,
        landmarksCount: detection.landmarks.positions.length,
        embeddingLength: embedding.length,
        embedding,
      });
    } catch (error) {
      console.error("Failed to print face/liveness value:", error);
    } finally {
      setCapturing(false);
    }
  }

  return (
    <main className="flex flex-col items-center gap-4 p-8">
      <h1 className="text-2xl font-bold">Voter Registration</h1>

      <div className="relative w-[640px] max-w-full">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full rounded-lg"
        />

        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      </div>

      <button
        type="button"
        onClick={() => void handlePrintValue()}
        disabled={!ready || capturing}
        className="rounded-md bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {capturing ? "Reading face..." : "Print Face Value"}
      </button>

      <p>
        {ready
          ? `Face detection active | Liveness blink: ${blinkVerified ? "Verified" : "Pending"}`
          : "Loading camera and models..."}
      </p>
    </main>
  );
}
