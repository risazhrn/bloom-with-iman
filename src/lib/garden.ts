export function gardenStage(value: number, target: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(target) || target <= 0 || value <= 0) return 0;
  if (value >= target) return 4;
  if (value / target >= .75) return 3;
  if (value / target >= .35) return 2;
  return 1;
}
