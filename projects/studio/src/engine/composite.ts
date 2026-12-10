/*
  A colour the browser computes, laid over its ground as the browser composites it, and measured
  (#1472, out of roles.ts of the page Band and track, which reads the colours in its frames): the
  pure part, with no document, so it runs in Node with the rest of the engine.

  What is measured: the colour the browser computes for a part (a mix with `transparent` comes back
  as `oklab(... / alpha)`), laid over the ground the way the browser composites it (sRGB, channel
  by channel); the distance is OKLab L x 100 (negative = darker), the ratio WCAG 2, as the board of
  the tracks measured them (2026-11-20).
*/

/** A colour in sRGB 0-255 and its alpha 0-1. */
export type Rgba = [number, number, number, number];

const encode = (c: number) =>
  255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
const decode = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const clamp = (c: number) => Math.min(255, Math.max(0, c));
const number = (value: string, whole = 1) =>
  value.endsWith('%') ? (parseFloat(value) / 100) * whole : parseFloat(value);

/** OKLab to sRGB 0-255, Ottosson's reference matrices. */
function oklabToRgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(encode(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
    clamp(encode(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
    clamp(encode(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)),
  ];
}

/**
 * A colour as `getComputedStyle` writes it: `rgb()` / `rgba()`, `oklab()` (a `color-mix()` in
 * oklab comes back so) and `color(srgb ...)`; null for anything else (`transparent` is rgba).
 */
export function parseColor(css: string | null | undefined): Rgba | null {
  if (!css) return null;
  const match = /^(rgba?|oklab|color)\((.*)\)$/i.exec(css.trim());
  if (!match) return null;
  const [kind, inner] = [match[1].toLowerCase(), match[2]];
  const [channels, alphaPart] = inner.includes('/') ? inner.split('/') : [inner, undefined];
  const values = channels.trim().split(/[\s,]+/);
  const alpha = (fallback?: string) => {
    const given = alphaPart ?? fallback;
    return given === undefined ? 1 : number(given.trim());
  };
  if (kind === 'rgb' || kind === 'rgba') {
    const [r, g, b, a] = values;
    return [number(r, 255), number(g, 255), number(b, 255), alpha(a)];
  }
  if (kind === 'oklab') {
    const [L, a, b] = values;
    return [...oklabToRgb(number(L), number(a, 0.4), number(b, 0.4)), alpha()];
  }
  if (values[0] !== 'srgb') return null;
  const [, r, g, b] = values;
  return [number(r) * 255, number(g) * 255, number(b) * 255, alpha()];
}

/** A colour laid over an opaque one, as the browser composites it: gamma-encoded sRGB. */
export const over = (top: Rgba, under: Rgba): Rgba => [
  top[0] * top[3] + under[0] * (1 - top[3]),
  top[1] * top[3] + under[1] * (1 - top[3]),
  top[2] * top[3] + under[2] * (1 - top[3]),
  1,
];

/** OKLab L x 100 of an sRGB colour. */
export function lightness([r, g, b]: Rgba): number {
  const [R, G, B] = [decode(r), decode(g), decode(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return (0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s) * 100;
}

/** The WCAG 2 ratio of two opaque colours. */
export function ratio(a: Rgba, b: Rgba): number {
  const Y = ([r, g, bl]: Rgba) => 0.2126 * decode(r) + 0.7152 * decode(g) + 0.0722 * decode(bl);
  const [x, y] = [Y(a), Y(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** A part measured: its distance (OKLab L x 100, negative = darker) and ratio to what it lies on. */
export interface Measure {
  label: string;
  on?: string;
  distance: number;
  ratio: number;
}

/**
 * Every part of a cell, laid over its ground or over the part it lies on: the band over the
 * ground, the selected option over the band.
 */
export function measureCell(
  ground: Rgba,
  parts: Array<{ label: string; color: Rgba | null; on?: string }>,
): Measure[] {
  const shown = new Map<string, Rgba>();
  return parts.flatMap(({ label, color, on }) => {
    const under = (on && shown.get(on)) || ground;
    if (!color) return [];
    const seen = over(color, under);
    shown.set(label, seen);
    return [
      {
        label,
        ...(on ? { on } : {}),
        distance: lightness(seen) - lightness(under),
        ratio: ratio(seen, under),
      },
    ];
  });
}
