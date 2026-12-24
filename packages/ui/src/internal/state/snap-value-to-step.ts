/** The decimals of a number, such as 2 for 0.05 and 7 for 1e-7. */
function decimals(value: number) {
  const [mantissa = "", exponent = "0"] = String(value).split("e");

  return Math.max(0, (mantissa.split(".")[1] ?? "").length - Number(exponent));
}

/**
 * The nearest value on the grid of steps counted from `min` (or 0), kept within the bounds: past a
 * `max` between two steps it is the last step before it, as in the browser's own inputs
 * (https://html.spec.whatwg.org/multipage/input.html#dom-input-stepup). It rounds to the decimals
 * of `step` and `min`, so `0.05 + 0.1` reads 0.15, not 0.15000000000000002.
 */
export function snapValueToStep(
  value: number,
  min: number | undefined,
  max: number | undefined,
  step: number,
) {
  const base = min ?? 0;
  const limit = max ?? Infinity;
  const digits = Math.max(decimals(step), decimals(base));
  const at = (steps: number) => Number((base + steps * step).toFixed(digits));
  const steps = Math.round((Math.min(value, limit) - base) / step);
  const snapped = at(steps) > limit ? at(steps - 1) : at(steps);

  return Math.max(min ?? -Infinity, snapped);
}
