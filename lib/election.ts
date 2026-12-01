export type ElectionStatus = "upcoming" | "active" | "finished";

export function getEffectiveElectionStatus(
  status: ElectionStatus,
  endDate: Date | string,
  now: Date = new Date(),
): ElectionStatus {
  const end = new Date(endDate).getTime();
  const current = now.getTime();

  if (current >= end) {
    return "finished";
  }

  return status;
}
