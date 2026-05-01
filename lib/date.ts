const ISO_DATE_TIME_WITH_TIMEZONE = /(?:Z|[+-]\d{2}:\d{2})$/;

export function parseElectionDateTime(value: string, fieldName: string): Date {
  if (!ISO_DATE_TIME_WITH_TIMEZONE.test(value)) {
    throw new Error(`${fieldName} must include a timezone`);
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid ${fieldName.toLowerCase()}`);
  }

  return parsed;
}
