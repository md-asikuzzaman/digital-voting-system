"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  targetDate: Date | string;
  type: "start" | "end";
  status: "upcoming" | "active" | "finished";
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export function CountdownTimer({
  targetDate,
  type,
  status,
}: CountdownTimerProps) {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(
    calculateTimeLeft(targetDate),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft(targetDate);
      setTimeLeft(newTimeLeft);

      // If countdown is finished, clear interval
      if (newTimeLeft.total <= 0) {
        clearInterval(timer);
        router.refresh();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [router, targetDate]);

  if (timeLeft.total <= 0) {
    return null; // Don't show if time has passed
  }

  // Don't show countdown for finished elections
  if (status === "finished") {
    return null;
  }

  const isUrgent = timeLeft.total < 24 * 60 * 60 * 1000; // Less than 24 hours
  const isCritical = timeLeft.total < 60 * 60 * 1000; // Less than 1 hour
  const tone = isCritical
    ? "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/20 dark:text-red-300"
    : isUrgent
      ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/20 dark:text-amber-300"
      : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300";

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2 ${tone}`}
    >
      <p className="flex items-center gap-2 text-xs font-medium">
        <Clock className="size-4" />
        {type === "start" ? "Starts in" : "Ends in"}
      </p>
      <div className="flex shrink-0 items-center gap-2 text-xs font-semibold tabular-nums">
        {timeLeft.days > 0 && <span>{timeLeft.days}d</span>}
        <span>{timeLeft.hours}h</span>
        <span>{timeLeft.minutes}m</span>
        <span>{timeLeft.seconds}s</span>
      </div>
    </div>
  );
}

function calculateTimeLeft(targetDate: Date | string): TimeLeft {
  // Handle both Date objects and ISO string dates
  const target =
    typeof targetDate === "string"
      ? new Date(targetDate).getTime()
      : new Date(targetDate).getTime();

  const now = new Date().getTime();
  const difference = target - now;

  if (difference <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      total: 0,
    };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    total: difference,
  };
}
