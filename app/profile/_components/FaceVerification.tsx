"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  submitFaceVerification,
} from "@/app/actions/face-verification";
import { getFaceEmbedding } from "@/lib/face-client";
import { analyzeLivenessFrame, getFaceLandmarker } from "@/lib/liveness-client";
import { BadgeCheck, Camera, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";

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
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const blinkSeenRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [blinkSeen, setBlinkSeen] = useState(false);

  useEffect(() => {
    let active = true;
    let stream: MediaStream | null = null;
    let frameId = 0;

    async function initializeCamera() {
      try {
        const [landmarker] = await Promise.all([
          getFaceLandmarker(),
          import("@/lib/face-client").then(({ loadFaceModels }) =>
            loadFaceModels(),
          ),
        ]);
        if (!active) return;
        landmarkerRef.current = landmarker;
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 640, height: 480 },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        if (!active) return;
        setReady(true);

        const detectBlink = () => {
          if (!active) return;
          if (
            video.readyState >= 2 &&
            landmarkerRef.current &&
            !blinkSeenRef.current
          ) {
            const result = analyzeLivenessFrame(landmarkerRef.current, video);
            if (result.blinked) {
              blinkSeenRef.current = true;
              setBlinkSeen(true);
            }
          }
          frameId = requestAnimationFrame(detectBlink);
        };
        frameId = requestAnimationFrame(detectBlink);
      } catch (error) {
        console.error("Face verification camera initialization failed:", error);
        if (active) {
          setCameraError(
            error instanceof Error
              ? error.message
              : "Unable to initialize the camera or face models.",
          );
        }
      }
    }

    void initializeCamera();
    return () => {
      active = false;
      cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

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
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error("Face verification scan failed:", error);
      toast.error(
        error instanceof Error ? error.message : "Face scan failed.",
      );
    } finally {
      setScanning(false);
    }
  }

  if (status === "verified") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
        <BadgeCheck className="h-6 w-6 shrink-0" />
        <div>
          <p className="font-semibold">Face verified</p>
          <p className="text-sm">Your verification has been approved.</p>
        </div>
        <Badge className="ml-auto bg-emerald-600">Verified</Badge>
      </div>
    );
  }

  if (hasSubmitted) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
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
      <div className="overflow-hidden rounded-xl border bg-slate-950">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          aria-label="Live camera preview for face verification"
          className="aspect-video w-full object-cover"
        />
      </div>
      {cameraError && (
        <p role="alert" className="text-sm text-destructive">
          Camera unavailable: {cameraError}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {!ready
            ? "Loading face models and camera..."
            : blinkSeen
              ? "Liveness check complete."
              : "Look at the camera and blink to continue."}
        </p>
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
          {scanning ? "Submitting..." : "Submit face scan"}
        </Button>
      </div>
    </div>
  );
}
