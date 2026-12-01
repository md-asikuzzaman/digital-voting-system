import { z } from "zod";

export const faceDescriptorSchema = z.array(z.number().finite()).length(128);

export function compareFaces(
  registered: number[],
  current: number[],
  threshold = 0.5,
) {
  if (
    registered.length !== 128 ||
    current.length !== 128 ||
    !registered.every(Number.isFinite) ||
    !current.every(Number.isFinite)
  ) {
    throw new Error("Invalid face descriptor");
  }

  let sumSq = 0;
  for (let i = 0; i < 128; i++) {
    const diff = registered[i] - current[i];
    sumSq += diff * diff;
  }

  const distance = Math.sqrt(sumSq);

  return {
    matched: distance < threshold,
    distance,
  };
}
