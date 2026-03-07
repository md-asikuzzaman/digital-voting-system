"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  targetDate: Date;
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
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (timeLeft.total <= 0) {
    return null; // Don't show if time has passed
  }

  // Don't show countdown for finished elections
  if (status === "finished") {
    return null;
  }

  const isUrgent = timeLeft.total < 24 * 60 * 60 * 1000; // Less than 24 hours
  const isCritical = timeLeft.total < 60 * 60 * 1000; // Less than 1 hour

  return (
    <div
      className={`rounded-lg p-3 border ${
        isCritical
          ? "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800"
          : isUrgent
            ? "bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800"
            : "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800"
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Clock
          className={`h-4 w-4 ${
            isCritical
              ? "text-red-600 dark:text-red-400"
              : isUrgent
                ? "text-orange-600 dark:text-orange-400"
                : "text-blue-600 dark:text-blue-400"
          }`}
        />
        <p
          className={`text-xs font-medium ${
            isCritical
              ? "text-red-700 dark:text-red-300"
              : isUrgent
                ? "text-orange-700 dark:text-orange-300"
                : "text-blue-700 dark:text-blue-300"
          }`}
        >
          {type === "start" ? "Starts in" : "Ends in"}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {timeLeft.days > 0 && (
          <div className="text-center">
            <div
              className={`text-lg font-bold ${
                isCritical
                  ? "text-red-700 dark:text-red-300"
                  : isUrgent
                    ? "text-orange-700 dark:text-orange-300"
                    : "text-blue-700 dark:text-blue-300"
              }`}
            >
              {timeLeft.days}
            </div>
            <div className="text-xs text-muted-foreground">
              {timeLeft.days === 1 ? "day" : "days"}
            </div>
          </div>
        )}
        <div className="text-center">
          <div
            className={`text-lg font-bold ${
              isCritical
                ? "text-red-700 dark:text-red-300"
                : isUrgent
                  ? "text-orange-700 dark:text-orange-300"
                  : "text-blue-700 dark:text-blue-300"
            }`}
          >
            {timeLeft.hours}
          </div>
          <div className="text-xs text-muted-foreground">
            {timeLeft.hours === 1 ? "hr" : "hrs"}
          </div>
        </div>
        <div className="text-center">
          <div
            className={`text-lg font-bold ${
              isCritical
                ? "text-red-700 dark:text-red-300"
                : isUrgent
                  ? "text-orange-700 dark:text-orange-300"
                  : "text-blue-700 dark:text-blue-300"
            }`}
          >
            {timeLeft.minutes}
          </div>
          <div className="text-xs text-muted-foreground">min</div>
        </div>
        <div className="text-center">
          <div
            className={`text-lg font-bold ${
              isCritical
                ? "text-red-700 dark:text-red-300"
                : isUrgent
                  ? "text-orange-700 dark:text-orange-300"
                  : "text-blue-700 dark:text-blue-300"
            }`}
          >
            {timeLeft.seconds}
          </div>
          <div className="text-xs text-muted-foreground">sec</div>
        </div>
      </div>
    </div>
  );
}

function calculateTimeLeft(targetDate: Date): TimeLeft {
  const difference = new Date(targetDate).getTime() - new Date().getTime();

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
