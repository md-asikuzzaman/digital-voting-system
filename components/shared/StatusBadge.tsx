import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ElectionStatus = "upcoming" | "active" | "finished";

interface StatusBadgeProps {
  status: ElectionStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig = {
    upcoming: {
      label: "Upcoming",
      variant: "secondary" as const,
      className:
        "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900",
    },
    active: {
      label: "Active",
      variant: "default" as const,
      className:
        "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900",
    },
    finished: {
      label: "Finished",
      variant: "outline" as const,
      className:
        "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
