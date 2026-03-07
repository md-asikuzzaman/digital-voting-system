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
        "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    },
    active: {
      label: "Active",
      variant: "default" as const,
      className:
        "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    },
    finished: {
      label: "Finished",
      variant: "outline" as const,
      className:
        "bg-gray-100 text-gray-700 dark:bg-gray-950 dark:text-gray-300",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
