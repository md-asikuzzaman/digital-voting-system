"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type * as FaceAPI from "@vladmandic/face-api";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { submitFaceVerification } from "@/app/actions/face-verification";
import { getFaceEmbedding, loadFaceModels } from "@/lib/face-client";
import { analyzeLivenessFrame, getFaceLandmarker } from "@/lib/liveness-client";
import { BadgeCheck, Camera, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";

type FaceStatus = "pending" | "verified" | "rejected";

export function FaceVerification({
  status,
  hasSubmitted,
}: {
  status: FaceStatus;
  hasSubmitted: boolean;
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef(0);
  const activeRef = useRef(false);
  const faceApiRef = useRef<typeof FaceAPI | null>(null);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const blinkSeenRef = useRef(false);

  const [cameraRequested, setCameraRequested] = useState(false);
  const [ready, setReady] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [blinkSeen, setBlinkSeen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const isSubmitted = hasSubmitted || submitted;

  const stopCamera = useCallback(() => {
    activeRef.current = false;
    cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = 0;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    const video = videoRef.current;
    if (video) {
      video.pause();
      video.srcObject = null;
    }

    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
    }

    setReady(false);
    setCameraRequested(false);
  }, []);

  useEffect(() => {
    if (!cameraRequested || isSubmitted || status === "verified") {
      return;
    }

    let active = true;
    let detecting = false;
    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;

    async function initializeCamera() {
      try {
        const [api, landmarker] = await Promise.all([
          loadFaceModels(),
          getFaceLandmarker(),
        ]);
        if (!active) return;

        faceApiRef.current = api;
        landmarkerRef.current = landmarker;

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (!videoElement || !canvasElement) {
          throw new Error("Face verification preview is unavailable.");
        }
        const video: HTMLVideoElement = videoElement;
        const canvas: HTMLCanvasElement = canvasElement;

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

        const displaySize = {
          width: video.videoWidth,
          height: video.videoHeight,
        };
        api.matchDimensions(canvas, displaySize);
        activeRef.current = true;
        setReady(true);

        async function detectFrame() {
          if (!active || !activeRef.current) return;

          if (video.readyState >= 2 && !detecting) {
            detecting = true;
            try {
              const currentLandmarker = landmarkerRef.current;
              if (currentLandmarker && !blinkSeenRef.current) {
                const result = analyzeLivenessFrame(currentLandmarker, video);
                if (result.blinked) {
                  blinkSeenRef.current = true;
                  setBlinkSeen(true);
                }
              }

              const detections = await api
                .detectAllFaces(
                  video,
                  new api.TinyFaceDetectorOptions({
                    inputSize: 416,
                    scoreThreshold: 0.3,
                  }),
                )
                .withFaceLandmarks();

              if (!active || !activeRef.current) return;

              const resized = api.resizeResults(detections, displaySize);
              const context = canvas.getContext("2d");
              context?.clearRect(0, 0, canvas.width, canvas.height);
              api.draw.drawDetections(canvas, resized);
              api.draw.drawFaceLandmarks(canvas, resized);
            } catch (error) {
              console.error("Face detection frame failed:", error);
              if (active) {
                setCameraError(
                  error instanceof Error
                    ? error.message
                    : "Face detection stopped unexpectedly.",
                );
                stopCamera();
              }
              return;
            } finally {
              detecting = false;
            }
          }

          if (active && activeRef.current) {
            animationFrameRef.current = requestAnimationFrame(() => {
              void detectFrame();
            });
          }
        }

        animationFrameRef.current = requestAnimationFrame(() => {
          void detectFrame();
        });
      } catch (error) {
        console.error("Face verification camera initialization failed:", error);
        if (active) {
          setCameraError(
            error instanceof Error
              ? error.message
              : "Unable to initialize the camera or face models.",
          );
          stopCamera();
        }
      }
    }

    void initializeCamera();

    return () => {
      active = false;
      activeRef.current = false;
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = 0;

      const stream = streamRef.current;
      stream?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (videoElement?.srcObject === stream) {
        videoElement.pause();
        videoElement.srcObject = null;
      }
    };
  }, [cameraRequested, isSubmitted, status, stopCamera]);

  function startCamera() {
    blinkSeenRef.current = false;
    setBlinkSeen(false);
    setCameraError("");
    setCameraRequested(true);
  }

  async function handleSubmit() {
    const video = videoRef.current;
    if (!video || !ready || !blinkSeenRef.current) {
      toast.error("Allow the camera and complete the blink check first.");
      return;
    }

    setScanning(true);
    try {
      const descriptor = await getFaceEmbedding(video);
      const result = await submitFaceVerification(descriptor);


      if (!result.success) {
        toast.error(result.error);
        return;
      }

      setSubmitted(true);
      stopCamera();
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error("Face verification scan failed:", error);
      toast.error(error instanceof Error ? error.message : "Face scan failed.");
    } finally {
      setScanning(false);
    }
  }

  if (status === "verified") {
    return (
      <div className="flex items-center gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-800">
        <BadgeCheck className="h-6 w-6 shrink-0" />
        <div>
          <p className="font-semibold">Face verified</p>
          <p className="text-sm">Your verification has been approved.</p>
        </div>
        <Badge className="ml-auto bg-emerald-600">Verified</Badge>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
        <div className="flex items-center gap-2 font-semibold text-amber-900">
          <ShieldCheck className="h-5 w-5" />
          {status === "rejected" ? "Verification not approved" : "In review"}
        </div>
        <p className="mt-1 text-sm text-amber-800">
          {status === "rejected"
            ? "An administrator reviewed your submission. Contact an administrator for assistance; a new face submission is not available."
            : "Your face scan was submitted. An administrator will review it."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Complete a one-time face scan. Your scan will be sent for administrator
        review before verification is approved.
      </p>

      {cameraError && (
        <p role="alert" className="text-sm text-destructive">
          Camera unavailable: {cameraError}
        </p>
      )}

      {!cameraRequested ? (
        <Button onClick={startCamera} className="gap-2">
          <Camera className="h-4 w-4" />
          Start face verification
        </Button>
      ) : (
        <>
          <div className="relative aspect-[4/3] overflow-hidden rounded-md border bg-slate-950">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview for face verification"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {!ready
                ? "Loading face models and camera..."
                : blinkSeen
                  ? "Liveness check complete. Face markers are active."
                  : "Look at the camera and blink to continue."}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={stopCamera}
                disabled={scanning}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!ready || !blinkSeen || scanning}
                className="gap-2"
              >
                {scanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
                {scanning ? "Verifying..." : "Submit face scan"}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
