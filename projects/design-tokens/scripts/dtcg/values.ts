/*
  Value shapes of the Design Tokens Community Group format, version 2025.10
  (https://www.designtokens.org/TR/2025.10/format/), and the conversions from the CSS
  values Magma publishes. Pure: no file access, so the tests can check each one.
*/

export interface DtcgColor {
  colorSpace: 'srgb';
  components: [number, number, number];
  alpha?: number;
  hex: string;
}

export interface DtcgDimension {
  value: number;
  /** DTCG 2025.10 allows only these two units. */
  unit: 'px' | 'rem';
}

export interface DtcgDuration {
  value: number;
  unit: 'ms' | 's';
}

export interface DtcgShadowLayer {
  color: DtcgColor;
  offsetX: DtcgDimension;
  offsetY: DtcgDimension;
  blur: DtcgDimension;
  spread: DtcgDimension;
  inset?: boolean;
}

/**
 * Four decimals: enough for every value Magma publishes, and stable in diffs. A value
 * the export derives (a product, a ratio) takes six, so it stays exact at the pixel.
 */
export const round = (value: number, digits = 4): number => Number(value.toFixed(digits));

/** `#rrggbb` (any case) as a DTCG sRGB color. */
export const hexColor = (hex: string, alpha?: number): DtcgColor => {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!match) throw new Error(`Not a 6-digit hex color: ${hex}`);
  const channels = match.slice(1).map((pair) => parseInt(pair, 16));
  return rgbColor(channels as [number, number, number], alpha);
};

/** 0-255 channels as a DTCG sRGB color, with the hex fallback the format allows. */
export const rgbColor = (channels: [number, number, number], alpha?: number): DtcgColor => {
  const hex = `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  const color: DtcgColor = {
    colorSpace: 'srgb',
    components: channels.map((c) => round(c / 255)) as [number, number, number],
    hex,
  };
  if (alpha !== undefined && alpha !== 1) color.alpha = alpha;
  return color;
};

/** The 0-255 channels of a DTCG sRGB color: what `--x: r g b` holds in the CSS. */
export const colorChannels = (color: DtcgColor): [number, number, number] =>
  color.components.map((c) => Math.round(c * 255)) as [number, number, number];

/** A CSS length in px or rem (`0` alone counts as px). Throws on any other unit. */
export const dimension = (css: string): DtcgDimension => {
  const value = css.trim();
  if (value === '0') return { value: 0, unit: 'px' };
  const match = /^(-?\d*\.?\d+)(px|rem)$/.exec(value);
  if (!match) throw new Error(`Not a px or rem length: ${css}`);
  return { value: Number(match[1]), unit: match[2] as 'px' | 'rem' };
};

/** `75ms` or `0.2s`. */
export const duration = (css: string): DtcgDuration => {
  const match = /^(\d*\.?\d+)(ms|s)$/.exec(css.trim());
  if (!match) throw new Error(`Not a duration: ${css}`);
  return { value: Number(match[1]), unit: match[2] as 'ms' | 's' };
};

/** `cubic-bezier(a, b, c, d)` as the four control-point numbers. */
export const cubicBezier = (css: string): [number, number, number, number] => {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(css.trim());
  const points = match?.[1].split(',').map((n) => Number(n.trim()));
  if (!points || points.length !== 4 || points.some(Number.isNaN))
    throw new Error(`Not a cubic-bezier(): ${css}`);
  return points as [number, number, number, number];
};

/** A CSS aspect ratio `w/h` as the number it stands for. */
export const ratio = (css: string): number => {
  const [width, height] = css.split('/').map(Number);
  if (!width || !height) throw new Error(`Not a w/h ratio: ${css}`);
  return width / height;
};

/** Split on the commas that are not inside parentheses. */
const splitTopLevel = (value: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += char;
  }
  parts.push(current.trim());
  return parts;
};

/**
 * A color faded to a percentage: `color-mix(in srgb, <color> <alpha>, transparent)`, where
 * the color is a token (`var(--name)`, its fallback a literal `rgb()` or none) or a literal
 * `rgb()`, and the alpha a percentage or a token that holds one (`var(--name, N%)`, the
 * alpha of the inset edge, #1627).
 */
const MIX =
  /color-mix\(in srgb, (?:var\((--[a-z0-9-]+)(?:,\s*rgba?\([\d\s.,/]+\))?\)|rgba?\(([\d\s.,/%]+)\)) (\d*\.?\d+%|var\(--[a-z0-9-]+(?:,\s*\d*\.?\d+%)?\)), transparent\)/;

/** A literal color: `rgb(r g b)`, `rgb(r g b / a)` (a number or a percentage) or `rgb(r, g, b)`. */
const LITERAL_RGB = /rgba?\(([\d\s.,/%]+)\)/;

/** Mixing with `transparent` in srgb keeps the channels and scales the alpha (0 to 1). */
const faded = (color: DtcgColor, alpha: number): DtcgColor =>
  rgbColor(colorChannels(color), round((color.alpha ?? 1) * alpha, 6));

/**
 * A CSS `box-shadow` as DTCG shadow layers. Accepts the forms Magma writes: the color
 * first or last, `inset`, two to four lengths, and colors as a literal `rgb(r g b / a)`
 * or faded with `color-mix(in srgb, <color> <alpha>, transparent)`, which scales only the
 * alpha. `channels` resolves a token there: it receives the custom property name and
 * returns its `r g b` channels in the mode being built. `alpha` resolves an alpha written
 * as a `var()` (the inset edge, #1627): it receives the custom property name and returns
 * the alpha in the mode being built, from 0 to 1. A `var()` keeps its fallback in the CSS;
 * the export takes the value the mode resolves to. Any other color (`rgb(var(--name) / a)`,
 * invalid since the tokens hold full colors) throws.
 */
export const shadow = (
  css: string,
  channels: (name: string) => [number, number, number],
  alpha?: (name: string) => number,
): DtcgShadowLayer[] =>
  splitTopLevel(css).map((layer) => {
    const mix = MIX.exec(layer);
    const literal = mix ? null : LITERAL_RGB.exec(layer);
    const found = mix ?? literal;
    if (!found) throw new Error(`Shadow layer without an rgb() or a color-mix() color: ${layer}`);
    const words = layer.replace(found[0], ' ').trim().split(/\s+/);
    const inset = words[0] === 'inset' || words[words.length - 1] === 'inset';
    const lengths = words.filter((word) => word !== 'inset').map(dimension);
    if (lengths.length < 2 || lengths.length > 4)
      throw new Error(`Shadow layer needs 2 to 4 lengths: ${layer}`);
    const zero: DtcgDimension = { value: 0, unit: 'px' };
    const mixed = mix && (mix[1] ? rgbColor(channels(mix[1])) : literalColor(mix[2]));
    const out: DtcgShadowLayer = {
      color: mixed ? faded(mixed, alphaValue(mix![3], alpha)) : literalColor(literal![1]),
      offsetX: lengths[0],
      offsetY: lengths[1],
      blur: lengths[2] ?? zero,
      spread: lengths[3] ?? zero,
    };
    if (inset) out.inset = true;
    return out;
  });

/** The inside of a literal `rgb(...)`: `r g b / a` or `r, g, b`. */
const literalColor = (inside: string): DtcgColor => {
  const [rgb, alpha] = inside.split('/').map((part) => part.trim());
  const values = rgb.split(/[\s,]+/).map(Number) as [number, number, number];
  return rgbColor(values, alpha === undefined ? undefined : alphaValue(alpha));
};

/** `var(--name)` or `var(--name, fallback)`: the name, or undefined for anything else. */
const varName = (css: string): string | undefined =>
  /^var\((--[a-z0-9-]+)(?:\s*,[^()]*)?\)$/.exec(css)?.[1];

/** An alpha as CSS writes it (a number, a percentage, a `var()` of one), from 0 to 1. */
const alphaValue = (css: string, alphaOf?: (name: string) => number): number => {
  const variable = varName(css);
  if (variable) {
    if (!alphaOf) throw new Error(`Shadow alpha ${css} needs a resolver`);
    return round(alphaOf(variable), 6);
  }
  const percent = /^(-?[\d.]+)%$/.exec(css);
  const value = percent ? round(Number(percent[1]) / 100, 6) : Number(css);
  if (!Number.isFinite(value)) throw new Error(`Shadow alpha is no number: ${css}`);
  return value;
};
