"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { castVote } from "@/app/actions/vote";
import { toast } from "sonner";
import type { FaceLandmarker } from "@mediapipe/tasks-vision";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { analyzeLivenessFrame, getFaceLandmarker } from "@/lib/liveness-client";
import { getFaceEmbedding, loadFaceModels } from "@/lib/face-client";
import { Camera, Loader2 } from "lucide-react";

interface VoteButtonProps {
  candidateId: string;
  candidateName: string;
  electionId: string;
}

export function VoteButton({
  candidateId,
  candidateName,
  electionId,
}: VoteButtonProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef(0);
  const activeRef = useRef(false);
  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const blinkSeenRef = useRef(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [voteConfirmed, setVoteConfirmed] = useState(false);
  const [cameraRequested, setCameraRequested] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [blinkSeen, setBlinkSeen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    setCameraReady(false);
    setCameraRequested(false);
  }, []);

  useEffect(() => {
    if (!dialogOpen || !cameraRequested) {
      return;
    }

    let active = true;
    let detecting = false;
    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;
    if (!videoElement || !canvasElement) {
      setCameraError("Face verification preview is unavailable.");
      stopCamera();
      return;
    }
    const video = videoElement;
    const canvas = canvasElement;

    async function initializeCamera() {
      try {
        const [api, landmarker] = await Promise.all([
          loadFaceModels(),
          getFaceLandmarker(),
        ]);
        if (!active) return;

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
        setCameraReady(true);

        async function detectFrame() {
          if (!active || !activeRef.current) return;

          if (video.readyState >= 2 && !detecting) {
            detecting = true;
            try {
              const landmarker = landmarkerRef.current;
              if (landmarker && !blinkSeenRef.current) {
                const result = analyzeLivenessFrame(landmarker, video);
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
              context?.clearRect(
                0,
                0,
                canvas.width,
                canvas.height,
              );
              api.draw.drawDetections(canvas, resized);
              api.draw.drawFaceLandmarks(canvas, resized);
            } catch (error) {
              console.error("Vote face detection failed:", error);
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
        console.error("Vote face camera initialization failed:", error);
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
  }, [cameraRequested, dialogOpen, stopCamera]);

  function startCamera() {
    blinkSeenRef.current = false;
    setBlinkSeen(false);
    setCameraError("");
    setCameraRequested(true);
  }

  function handleVote() {
    setVoteConfirmed(false);
    setDialogOpen(true);
  }

  async function handleVerifyAndVote() {
    const video = videoRef.current;
    if (!video || !cameraReady || !blinkSeenRef.current) {
      toast.error("Allow the camera and complete the blink check first.");
      return;
    }

    setIsSubmitting(true);
    try {
      const descriptor = await getFaceEmbedding(video, {
        requireSingleFace: true,
      });
      const result = await castVote(candidateId, electionId, descriptor);
      if (result.success) {
        toast.success("Face verified. Your vote has been cast successfully.");
        stopCamera();
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Vote face verification failed:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not verify your face. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Button onClick={handleVote} className="w-full">
        Vote for this candidate
      </Button>
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!open && isSubmitting) return;
          if (!open) stopCamera();
          setDialogOpen(open);
        }}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
          showCloseButton={!isSubmitting}
        >
          {!voteConfirmed ? (
            <>
              <DialogHeader>
                <DialogTitle>Confirm your vote</DialogTitle>
                <DialogDescription>
                  Cast your vote for {candidateName}? This cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setVoteConfirmed(true)}
                >
                  Continue
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Verify your face to vote</DialogTitle>
                <DialogDescription>
                  We will compare a live face scan with the face profile
                  approved for your account before submitting your vote for{" "}
                  {candidateName}.
                </DialogDescription>
              </DialogHeader>

              {cameraError && (
                <p role="alert" className="text-sm text-destructive">
                  Camera unavailable: {cameraError}
                </p>
              )}

              {!cameraRequested ? (
                <Button onClick={startCamera} className="gap-2">
                  <Camera className="h-4 w-4" />
                  Start face check
                </Button>
              ) : (
                <>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-slate-950">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      aria-label="Live camera preview for voting face verification"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <canvas
                      ref={canvasRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    />
                  </div>
                  <p
                    aria-live="polite"
                    className="text-sm text-muted-foreground"
                  >
                    {!cameraReady
                      ? "Loading face models and camera..."
                      : blinkSeen
                        ? "Liveness check complete. Ensure only your face is visible."
                        : "Look at the camera and blink to continue."}
                  </p>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => {
                        stopCamera();
                        setDialogOpen(false);
                      }}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleVerifyAndVote}
                      disabled={!cameraReady || !blinkSeen || isSubmitting}
                      className="gap-2"
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Camera className="h-4 w-4" />
                      )}
                      {isSubmitting
                        ? "Verifying and voting..."
                        : "Verify and vote"}
                    </Button>
                  </DialogFooter>
                </>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
