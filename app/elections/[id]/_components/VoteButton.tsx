"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { castVote } from "@/app/actions/vote";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Mail } from "lucide-react";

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
  const [isLoading, setIsLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);

  async function sendVerificationCode() {
    setIsSendingCode(true);
    try {
      const response = await fetch("/api/vote/send-verification-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ electionId }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to send verification code");
        return;
      }

      setCodeSent(true);
      toast.success("Verification code sent to your email!");
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsSendingCode(false);
    }
  }

  async function verifyAndVote() {
    if (!verificationCode.trim()) {
      toast.error("Please enter the verification code");
      return;
    }

    setIsVerifying(true);

    try {
      // Verify the code first
      const verifyResponse = await fetch("/api/vote/verify-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: verificationCode, electionId }),
      });

      const verifyData = await verifyResponse.json();

      if (!verifyResponse.ok) {
        toast.error(verifyData.error || "Invalid verification code");
        return;
      }

      // Code verified, now cast the vote
      const result = await castVote(candidateId, electionId);

      if (result.success) {
        toast.success("Vote cast successfully!");
        setShowVerification(false);
        setVerificationCode("");
        setCodeSent(false);
        router.refresh();
      } else if (result.error === "verification_required") {
        toast.error("Verification code expired. Please request a new one.");
        setCodeSent(false);
        setVerificationCode("");
      } else {
        toast.error(result.error || "Failed to cast vote");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsVerifying(false);
    }
  }

  async function handleVote() {
    if (!confirm(`Are you sure you want to vote for ${candidateName}?`)) {
      return;
    }

    setIsLoading(true);

    try {
      // First try to cast vote - will return verification_required if needed
      const result = await castVote(candidateId, electionId);

      if (result.success) {
        toast.success(result.message || "Vote cast successfully!");
        router.refresh();
      } else if (
        result.error === "verification_required" ||
        result.requiresVerification
      ) {
        // Show verification dialog
        setShowVerification(true);
      } else {
        toast.error(result.error || "Failed to cast vote");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <Button onClick={handleVote} disabled={isLoading} className="w-full">
        {isLoading ? "Voting..." : "Vote for this Candidate"}
      </Button>

      {/* Verification Code Dialog */}
      <Dialog open={showVerification} onOpenChange={setShowVerification}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Email Verification Required</DialogTitle>
            <DialogDescription>
              For security, we need to verify your email address before you can
              vote.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!codeSent ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  A verification code will be sent to your registered email
                  address.
                </p>
                <Button
                  onClick={sendVerificationCode}
                  disabled={isSendingCode}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isSendingCode ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Send Verification Code
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-green-800">
                    ✓ Verification code sent to your email!
                  </p>
                  <p className="text-xs text-green-700 mt-1">
                    Code will expire in 10 minutes
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="code" className="text-sm font-medium">
                    Enter Verification Code
                  </label>
                  <Input
                    id="code"
                    placeholder="Enter 6-digit code"
                    value={verificationCode}
                    onChange={(e) =>
                      setVerificationCode(e.target.value.toUpperCase())
                    }
                    maxLength={6}
                    disabled={isVerifying}
                    className="text-center text-2xl tracking-widest font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    For testing, you can use 010101 or the code sent to your
                    email.
                  </p>
                </div>

                <Button
                  onClick={verifyAndVote}
                  disabled={isVerifying || !verificationCode.trim()}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Vote"
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setCodeSent(false);
                    setVerificationCode("");
                  }}
                  disabled={isVerifying}
                  className="w-full"
                >
                  Send Another Code
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
