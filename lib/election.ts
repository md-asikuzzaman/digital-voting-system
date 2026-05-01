export type ElectionStatus = "upcoming" | "active" | "finished";

export function getElectionStatus(
  startDate: Date | string,
  endDate: Date | string,
  now: Date = new Date(),
): ElectionStatus {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const current = now.getTime();

  if (current < start) {
    return "upcoming";
  }

  if (current > end) {
    return "finished";
  }

  return "active";
}
