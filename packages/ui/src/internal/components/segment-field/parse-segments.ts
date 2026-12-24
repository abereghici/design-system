import type { SegmentModel, Segments } from "./segments.ts";

function parseIso<Part extends string, Value>(model: SegmentModel<Part, Value>, text: string) {
  try {
    return model.fromValue(model.parse(text));
  } catch {
    return null;
  }
}

/** The numbers of `text` in the layout's order, and the part typed by a letter by its name. */
function parseLayout<Part extends string, Value>(model: SegmentModel<Part, Value>, text: string) {
  const parts = model.layout.flatMap((item) => ("part" in item ? [item.part] : []));
  const numeric = parts.filter((part) => model.digits(part) > 0);
  const numbers = text.match(/\d+/gv) ?? [];
  const segments: Partial<Record<Part, number>> = {};

  if (numbers.length !== numeric.length) return null;

  for (const [index, part] of numeric.entries()) {
    const digits = numbers[index] ?? "";
    const length = model.digits(part);

    // "26" is no year: only a part of two digits may leave out its zero.
    if (digits.length !== length && !(length === 2 && digits.length === 1)) return null;

    segments[part] = Number(digits);
  }

  for (const part of parts.filter((each) => model.digits(each) === 0)) {
    const { min, max } = model.bounds(part, segments);

    for (let option = min; option <= max; option += 1) {
      if (text.toLocaleLowerCase().includes(model.text(part, option).toLocaleLowerCase())) {
        segments[part] = option;
      }
    }
  }

  return segments;
}

/**
 * The segments of a whole value given as text, such as a pasted date: in ISO format, or in the
 * Locale's order. `null` for anything else, an impossible value included.
 */
export function parseSegments<Part extends string, Value>(
  model: SegmentModel<Part, Value>,
  text: string,
): Segments<Part> | null {
  const segments = parseIso(model, text.trim()) ?? parseLayout(model, text);

  if (segments === null) return null;

  const valid = model.layout.every((item) => {
    if (!("part" in item)) return true;

    const { min, max } = model.bounds(item.part, segments);
    const value = segments[item.part];

    return value !== undefined && value >= min && value <= max;
  });

  return valid ? segments : null;
}
