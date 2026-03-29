function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function mixChannel(start: number, end: number, t: number): number {
  return Math.round(start + (end - start) * t);
}

export function getCorrelationCellStyle(
  value: number | null,
): { backgroundColor: string } {
  if (value === null || Number.isNaN(value)) {
    return { backgroundColor: "rgba(15, 23, 42, 0.55)" };
  }

  const normalized = clamp(value, -1, 1);
  const intensity = Math.abs(normalized);

  const neutral = { r: 255, g: 255, b: 255 };
  const bullish = { r: 12, g: 120, b: 67 };
  const bearish = { r: 153, g: 27, b: 27 };
  const target = normalized >= 0 ? bullish : bearish;

  const r = mixChannel(neutral.r, target.r, intensity);
  const g = mixChannel(neutral.g, target.g, intensity);
  const b = mixChannel(neutral.b, target.b, intensity);
  const alpha = 0.35 + intensity * 0.55;

  return {
    backgroundColor: `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`,
  };
}

export function getCorrelationTextColor(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "text-slate-500";
  }

  if (Math.abs(value) >= 0.75) {
    return "text-white";
  }

  return "text-slate-900";
}
