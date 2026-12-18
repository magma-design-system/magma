/*
  The data the rules check against, read from the installed version of Magma, never from a
  list written by hand, so the rules follow the components and the tokens release by
  release:
  - the components, their props and the values each prop takes, and which of their CSS
    custom properties are public: the documentation.json of @maggioli-design-system/magma;
  - which colour classes are a raw palette step: the DTCG base set of
    @maggioli-design-system/design-tokens (which families are primitives) and the
    consumption map of @maggioli-design-system/styles (the Tailwind key of each token and
    the utilities that take a colour);
  - the relations of the rhythm and the step each one takes: the same DTCG base set
    (`magma.rhythm`) and the same consumption map (the spacing multiplier, the utilities that
    take a step, the keys a class names).
  The rules ship inside @maggioli-design-system/magma (dist/lint, built by the stencil
  build), so they read the documentation.json beside them and resolve design-tokens and
  styles, dependencies of magma, from where magma is installed: the data is always the one
  of the same release. A path in the settings replaces a lookup. Each file is read once per
  process.
*/
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Where the data is read from; each path replaces its lookup. */
export interface MagmaSettings {
  /** The directory the paths below are relative to, and the last place the packages are resolved from: the linted project by default. */
  root?: string;
  /** The documentation.json of @maggioli-design-system/magma. */
  documentation?: string;
  /** The dist/dtcg/base.tokens.json of @maggioli-design-system/design-tokens. */
  tokens?: string;
  /** The dist/tailwind/consumption.json of @maggioli-design-system/styles. */
  consumption?: string;
  /** The dist/dtcg/globals.tokens.json of @maggioli-design-system/styles. */
  globals?: string;
}

export interface PropInfo {
  name: string;
  /** The attribute it reflects, when it has one. */
  attr?: string;
  /** A boolean prop: on whenever its attribute is present. */
  boolean: boolean;
  /** Every value it takes, when the type is a closed union of literals; undefined when open. */
  values?: string[];
  /** What to use instead, when the prop is deprecated (its `@deprecated` text). */
  deprecation?: string;
  /**
   * The component changes it itself (Stencil's `mutable`): on a boolean, a state the component
   * moves through (`opened`, `visible`, `await`), not a choice of the markup (#1396).
   */
  mutable?: true;
  /** A number (`duration`), which an attribute gives as text. */
  number?: true;
}

export interface ComponentInfo {
  tag: string;
  /** Every prop, by its name and by its attribute. */
  props: Map<string, PropInfo>;
  /** The component renders a default slot. */
  defaultSlot: boolean;
}

export interface StyleInfo {
  name: string;
  /** The components that document it. */
  tags: string[];
  /** Public: promised to the products. Internal: it may change in any release. */
  visibility: 'public' | 'internal';
  /** A public one that takes a value of its own (an illustration colour), not a token or a role. */
  static: boolean;
}

export interface ThemeNames {
  /** The custom properties of the tokens: their own names and the Tailwind theme names they publish. */
  properties: Set<string>;
  /** The classes the theme makes: `<utility>-<key>` of each token and keyword of a namespace, and the Magma utilities. */
  classes: Set<string>;
}

export interface PaletteInfo {
  /** The Tailwind utilities that take a colour (`bg`, `text`, `border-t`...), longest first. */
  colorUtilities: string[];
  /** The Tailwind keys of the raw palette steps (`tone-neutral-03`, `surface-neutral-default`). */
  rawKeys: Set<string>;
}

export interface RhythmRelation {
  /** The id of the relation (`inline`), the key of its class (`gap-inline`). */
  id: string;
  /** The step of its space at the standard density: the number of the numeric class of the same length (300). */
  step: number;
  /** What it is for, from the description of its token, without its id and its class. */
  means: string;
}

export interface RhythmInfo {
  /**
   * The Tailwind utilities that put a space between elements or inside a container, and take
   * a step of the spacing: `gap`, `gap-x`, `space-y`, `p`, `px`...
   */
  utilities: Set<string>;
  /** The relations of the rhythm a class names, in the order of the tokens. */
  relations: RhythmRelation[];
}

const PACKAGE = {
  documentation: '@maggioli-design-system/magma/dist/documentation.json',
  tokens: '@maggioli-design-system/design-tokens/dist/dtcg/base.tokens.json',
  consumption: '@maggioli-design-system/styles/dist/tailwind/consumption.json',
  globals: '@maggioli-design-system/styles/dist/dtcg/globals.tokens.json',
};

const resolveFrom = (from: string, id: string): string | undefined => {
  try {
    return createRequire(from).resolve(id);
  } catch {
    return undefined;
  }
};

const HERE = fileURLToPath(import.meta.url);
/** Inside magma this module is dist/lint/core/data.js: the documentation.json of dist is two folders up. */
const BESIDE = path.resolve(path.dirname(HERE), '../../documentation.json');

/**
 * The file of `kind`: the path of the settings; else, for the documentation, the one beside
 * these rules in the magma package; else the package resolved from these rules (magma's
 * dependencies, when they ship inside it); else resolved from the root, the linted project.
 */
export const locate = (kind: keyof typeof PACKAGE, settings: MagmaSettings = {}): string => {
  const root = settings.root ?? process.cwd();
  const own = settings[kind];
  if (own) {
    const file = path.resolve(root, own);
    if (!existsSync(file))
      throw new Error(
        `The "${kind}" setting of the Magma lint names ${file}, which does not exist.`,
      );
    return file;
  }
  if (kind === 'documentation' && existsSync(BESIDE)) return BESIDE;
  const found =
    resolveFrom(HERE, PACKAGE[kind]) ?? resolveFrom(path.join(root, 'package.json'), PACKAGE[kind]);
  if (found) return found;
  throw new Error(
    `The Magma lint reads ${PACKAGE[kind]} from the installed packages and could not find it from ${root}: install @maggioli-design-system/magma, or set its path in the "${kind}" setting.`,
  );
};

/** Inside magma this module is dist/lint/core/data.js: the manifest of magma is three folders up. */
const OWN_MANIFEST = path.resolve(path.dirname(HERE), '../../../package.json');

/** The version of the magma these rules ship in; undefined in the sources of the repository. */
export const shippedVersion = (): string | undefined => {
  if (!existsSync(OWN_MANIFEST)) return undefined;
  const { name, version } = JSON.parse(readFileSync(OWN_MANIFEST, 'utf8')) as {
    name?: string;
    version?: string;
  };
  return name === '@maggioli-design-system/magma' ? version : undefined;
};

/**
 * A section of the lint guide at the release these rules ship in, its tag `magma@<version>`:
 * a project on an older version reads the rule it runs, not the one on main. Main only from
 * the sources, which belong to no release.
 */
export const lintGuideUrl = (anchor: string, version = shippedVersion()): string =>
  `https://github.com/magma-design-system/magma/blob/${version ? `magma@${version}` : 'main'}/docs/agents/lint.md#${anchor}`;

const cache = new Map<string, unknown>();
/** What `build` makes of a JSON file, once per `key` (the file, and what else it depends on). */
const readJson = <T>(file: string, build: (json: never) => T, key = file): T => {
  if (!cache.has(key)) cache.set(key, build(JSON.parse(readFileSync(file, 'utf8')) as never));
  return cache.get(key) as T;
};

/** A data file as it is, parsed once per process: for the tools that need more than the rules. */
export const readData = <T = unknown>(kind: keyof typeof PACKAGE, settings?: MagmaSettings): T =>
  readJson(locate(kind, settings), (json: T) => json, `raw:${locate(kind, settings)}`);

/** The root of the installed magma package: two folders above its dist/documentation.json. */
export const magmaRoot = (settings?: MagmaSettings): string =>
  path.dirname(path.dirname(locate('documentation', settings)));

interface DocsValue {
  value?: string;
  type: string;
}
interface DocsProp {
  name: string;
  attr?: string;
  values?: DocsValue[];
  deprecation?: string;
  mutable?: boolean;
}
interface DocsStyle {
  name: string;
  visibility?: 'public' | 'internal';
  static?: boolean;
}
interface DocsComponent {
  tag: string;
  props: DocsProp[];
  slots: Array<{ name: string }>;
  styles?: DocsStyle[];
}

/** The types a union may hold next to its literals and still be closed. */
const EMPTY = new Set(['undefined', 'null']);

export const propInfo = ({ name, attr, values = [], deprecation, mutable }: DocsProp): PropInfo => {
  const literals = values.filter((value) => value.value !== undefined);
  // a boolean next to literals (`current`: true, 'page' or 'section') keeps them: bare is true,
  // a value is one of them (#1396); the template rules still read it as a boolean
  const closed =
    literals.length > 0 &&
    values.every(
      (value) => value.value !== undefined || EMPTY.has(value.type) || value.type === 'boolean',
    );
  return {
    name,
    ...(attr ? { attr } : {}),
    boolean: values.some((value) => value.type === 'boolean'),
    ...(closed ? { values: literals.map((value) => String(value.value)) } : {}),
    // the JSDoc wraps it over several lines
    ...(deprecation != null ? { deprecation: deprecation.replace(/\s+/g, ' ').trim() } : {}),
    ...(mutable ? { mutable: true as const } : {}),
    ...(values.some((value) => value.type === 'number') ? { number: true as const } : {}),
  };
};

/** The components of the installed version, by tag. */
export const loadComponents = (settings?: MagmaSettings): Map<string, ComponentInfo> =>
  readJson(locate('documentation', settings), (json: { components: DocsComponent[] }) => {
    const components = new Map<string, ComponentInfo>();
    for (const { tag, props, slots } of json.components) {
      const byKey = new Map<string, PropInfo>();
      for (const prop of props) {
        const info = propInfo(prop);
        byKey.set(info.name, info);
        if (info.attr) byKey.set(info.attr, info);
      }
      components.set(tag, {
        tag,
        props: byKey,
        defaultSlot: slots.some((slot) => slot.name === ''),
      });
    }
    return components;
  });

/**
 * The CSS custom properties the components document, by name. An entry without `visibility`
 * comes from a release before the contract (#1095), when every documented one was promised:
 * it reads as public. One documented by several components is public when any of them
 * promises it.
 */
export const loadStyles = (settings?: MagmaSettings): Map<string, StyleInfo> => {
  const file = locate('documentation', settings);
  return readJson(
    file,
    (json: { components: DocsComponent[] }) => {
      const styles = new Map<string, StyleInfo>();
      for (const { tag, styles: own = [] } of json.components)
        for (const style of own) {
          const isPublic = style.visibility !== 'internal';
          const known = styles.get(style.name);
          if (known) {
            known.tags.push(tag);
            if (isPublic) known.visibility = 'public';
            if (style.static) known.static = true;
          } else
            styles.set(style.name, {
              name: style.name,
              tags: [tag],
              visibility: isPublic ? 'public' : 'internal',
              static: style.static === true,
            });
        }
      return styles;
    },
    `styles:${file}`,
  );
};

type DtcgNode = { [key: string]: DtcgNode | unknown };

/** The palette families a colour encodes data with, legitimate in UI code (agents/color.md). */
const DATA_FAMILIES = new Set(['label', 'brand']);

/** The custom properties of the raw palette steps: every palette group but label and brand. */
const rawPaletteCss = (base: DtcgNode): Set<string> => {
  const found = new Set<string>();
  const walk = (node: DtcgNode) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') && key !== '$root') continue;
      if (!child || typeof child !== 'object') continue;
      const css = (child as { $extensions?: Record<string, { css?: string }> }).$extensions?.[
        'it.maggioli.magma'
      ]?.css;
      if ('$value' in child) {
        // the seed is the pure extreme of the mode, documented as a rare knockout
        if (css && !css.endsWith('-seed')) found.add(css);
      } else walk(child as DtcgNode);
    }
  };
  for (const [group, node] of Object.entries((base.palette ?? {}) as DtcgNode))
    if (!group.startsWith('$') && !DATA_FAMILIES.has(group)) walk(node as DtcgNode);
  return found;
};

/**
 * The names a project writes from the theme of the installed version, from the consumption map
 * of styles: the custom property of every token and the Tailwind theme name it publishes; the
 * classes Tailwind makes from them, a utility of a namespace and the key of a token or a
 * keyword of that namespace (`gap-between-fields` from `--spacing-between-fields`), as
 * explain_class reads a class; and the utilities Magma writes itself (`text-title-h3`). The
 * carriers of a domain are checked against them (#1196).
 */
export const loadThemeNames = (settings?: MagmaSettings): ThemeNames => {
  const consumption = locate('consumption', settings);
  return readJson(
    consumption,
    (json: {
      tokens: Record<string, { theme?: string; namespace?: string; key?: string | null }>;
      keywords: Record<string, { namespace: string; key: string }>;
      namespaces: Record<string, { utilities?: string[] }>;
      utilities: Record<string, unknown>;
    }) => {
      const properties = new Set<string>();
      const classes = new Set(Object.keys(json.utilities));
      const keyed = [...Object.values(json.tokens), ...Object.values(json.keywords)];
      for (const [css, token] of Object.entries(json.tokens)) {
        properties.add(css);
        if (token.theme) properties.add(token.theme);
      }
      for (const { namespace, key } of keyed)
        if (namespace && key)
          for (const root of json.namespaces[namespace]?.utilities ?? [])
            classes.add(`${root}-${key}`);
      return { properties, classes };
    },
    `names:${consumption}`,
  );
};

/** The custom properties of one DTCG file: the `css` of every token that is not internal and of every `cssOnly` entry. */
const tokenNamesOf = (file: string): Set<string> =>
  readJson(
    file,
    (base: DtcgNode) => {
      const found = new Set<string>();
      const walk = (node: DtcgNode) => {
        for (const [key, child] of Object.entries(node)) {
          if (key.startsWith('$') || !child || typeof child !== 'object') continue;
          const magma = (
            child as {
              $extensions?: Record<
                string,
                { css?: string; tier?: string; cssOnly?: { css?: string }[] }
              >;
            }
          ).$extensions?.['it.maggioli.magma'];
          for (const entry of magma?.cssOnly ?? []) if (entry.css) found.add(entry.css);
          if ('$value' in child) {
            if (magma?.css && magma.tier !== 'internal') found.add(magma.css);
          } else walk(child as DtcgNode);
        }
      };
      walk(base);
      return found;
    },
    `token-names:${file}`,
  );

/**
 * The custom properties of the tokens of the installed version, from their DTCG data: the `css`
 * of every token that is not internal, and the `css` of the `cssOnly` entries of a group (a
 * value with no DTCG type, `--magma-width-reading`: the README of design-tokens, "Token data").
 * A role a utility or a component reads with no Tailwind theme variable (`--magma-width-page`)
 * is here and not in the consumption map; the carriers of a domain are checked against both.
 * Beside the base set of design-tokens, the globals of styles (`globals.tokens.json`: the
 * global design decisions, the multipliers of the density among them, #691), the same shape
 * (the README of styles, "Token data").
 */
export const loadTokenNames = (settings?: MagmaSettings): Set<string> =>
  new Set([
    ...tokenNamesOf(locate('tokens', settings)),
    ...tokenNamesOf(locate('globals', settings)),
  ]);

/** The colour utilities and the raw palette keys of the installed version. */
export const loadPalette = (settings?: MagmaSettings): PaletteInfo => {
  const tokens = locate('tokens', settings);
  const consumption = locate('consumption', settings);
  const rawCss = readJson(tokens, rawPaletteCss);
  return readJson(
    consumption,
    (json: {
      tokens: Record<string, { namespace?: string; key?: string }>;
      namespaces: Record<string, { utilities?: string[] }>;
    }) => ({
      colorUtilities: [...(json.namespaces['--color']?.utilities ?? [])].sort(
        (a, b) => b.length - a.length,
      ),
      rawKeys: new Set(
        Object.entries(json.tokens)
          .filter(([css, token]) => token.namespace === '--color' && rawCss.has(css))
          .map(([, token]) => token.key as string),
      ),
    }),
    `${consumption}|${tokens}`,
  );
};

/**
 * The utilities a relation of the rhythm can stand for, among those that take a step of the
 * spacing: a gap (`gap`, `gap-x`, `gap-y`), the space between children (`space-x`,
 * `space-y`) and a padding (`p` and its sides, logical ones included). They are where the
 * rhythm writes its relations (`gap-<id>`, `p-inset`, `py-between-sections` in the previews,
 * agents/patterns/rhythm.md). Left out: the margins, a choice of the maintainer (2026-11-30,
 * #1630); a negative root, which bleeds instead of spacing; `scroll-p*`, where a scroll stops.
 */
const RHYTHM_ROOTS = /^(?:gap(?:-[xy])?|space-[xy]|p[xytrblse]?|pb[se])$/;

/**
 * The CSS initial root font size, which Magma never overrides: a rem of the spacing multiplier
 * against a px of the tokens, as projects/styles/scripts/properties.ts folds them.
 */
const ROOT_FONT_SIZE = 16;

/** A length in px, from a DTCG dimension or a CSS length; undefined in any other unit. */
const pxOf = (value: unknown): number | undefined => {
  const { value: amount, unit } =
    typeof value === 'string'
      ? (/^(?<value>-?\d*\.?\d+)(?<unit>px|rem)$/.exec(value.trim())?.groups ?? {})
      : ((value ?? {}) as { value?: unknown; unit?: unknown });
  const number = Number(amount);
  if (amount === undefined || Number.isNaN(number)) return undefined;
  if (unit === 'px') return number;
  if (unit === 'rem') return number * ROOT_FONT_SIZE;
  return undefined;
};

/** The value of a DTCG token, following its aliases (`{size.300}`) in the same set. */
const resolveDtcg = (base: DtcgNode, value: unknown, seen = new Set<string>()): unknown => {
  const alias = typeof value === 'string' ? /^\{([^{}]+)\}$/.exec(value)?.[1] : undefined;
  if (!alias) return value;
  if (seen.has(alias)) return undefined;
  seen.add(alias);
  let node: unknown = base;
  for (const key of alias.split('.')) node = (node as DtcgNode | undefined)?.[key];
  return node && typeof node === 'object' && '$value' in node
    ? resolveDtcg(base, (node as { $value: unknown }).$value, seen)
    : undefined;
};

/**
 * What a relation is for, from the description of its token: role.json of design-tokens writes
 * `rhythm/<id>: <what it is for> (<its class>).`, and the id and the class are named apart by
 * the message. A description in another form is kept whole.
 */
const meansOf = (id: string, description: unknown): string => {
  if (typeof description !== 'string') return '';
  const text = description.trim();
  const own = new RegExp(`^rhythm/${id}:\\s*(.+?)\\s*\\([^()]*\\)\\.?$`).exec(text)?.[1];
  return (own ?? text).replace(/\.$/, '');
};

/**
 * The relations of the rhythm of the installed version and the utilities they stand for: each
 * token of `magma.rhythm` in the DTCG base set whose id is a key of the spacing namespace of the
 * consumption map (so `gap-<id>` is a class), with its step, the length of its value over the
 * spacing multiplier of the map. A token whose value is no length in px or rem has no step, and
 * is left out rather than guessed.
 */
export const loadRhythm = (settings?: MagmaSettings): RhythmInfo => {
  const tokens = locate('tokens', settings);
  const consumption = locate('consumption', settings);
  const base = readJson(tokens, (json: DtcgNode) => json, `rhythm-base:${tokens}`);
  return readJson(
    consumption,
    (json: { spacing?: { value?: string; utilities?: string[]; keys?: string[] } }) => {
      const multiplier = pxOf(json.spacing?.value);
      const keys = new Set(json.spacing?.keys ?? []);
      const relations: RhythmRelation[] = [];
      const group = ((base.magma as DtcgNode | undefined)?.rhythm ?? {}) as DtcgNode;
      for (const [id, token] of Object.entries(group)) {
        if (id.startsWith('$') || !token || typeof token !== 'object' || !('$value' in token))
          continue;
        const px = pxOf(resolveDtcg(base, (token as { $value: unknown }).$value));
        if (px === undefined || !multiplier || !keys.has(id)) continue;
        relations.push({
          id,
          step: Math.round((px / multiplier) * 100) / 100,
          means: meansOf(id, (token as { $description?: unknown }).$description),
        });
      }
      return {
        utilities: new Set(
          (json.spacing?.utilities ?? []).filter((root) => RHYTHM_ROOTS.test(root)),
        ),
        relations,
      };
    },
    `rhythm:${consumption}|${tokens}`,
  );
};
