/*
  The checks of the template rules, one per rule, on the element of ./element.ts and the
  data of ./data.ts. Each returns what it finds; the ESLint plugin reports it. The texts
  follow docs/agents (conventions.md, color.md), where each rule is written in prose.
*/
import type { ComponentInfo, PaletteInfo, RhythmInfo, StyleInfo } from './data.js';
import {
  attributeOf,
  customPropertiesOf,
  isSet,
  type Finding,
  type LintCustomProperty,
  type LintElement,
} from './element.js';

/** `<mds-banner tone="outline">`: a value outside the closed union of the prop. */
export const validAttributeValues = (element: LintElement, component: ComponentInfo): Finding[] => {
  const found: Finding[] = [];
  for (const attribute of element.attributes) {
    const prop = component.props.get(attribute.name);
    if (!prop?.values || prop.boolean) continue;
    if (typeof attribute.value !== 'string' && typeof attribute.value !== 'number') continue;
    const value = String(attribute.value);
    if (prop.values.includes(value)) continue;
    found.push({
      node: attribute.node,
      message: `"${value}" is not a value of ${attribute.name} on <${element.tag}>: use ${prop.values.map((one) => `"${one}"`).join(', ')}.`,
    });
  }
  return found;
};

/** `disabled="false"`: the attribute is there, so the boolean is not reliably off. */
export const noFalseBoolean = (element: LintElement, component: ComponentInfo): Finding[] =>
  element.attributes
    .filter((attribute) => {
      if (!component.props.get(attribute.name)?.boolean) return false;
      if (typeof attribute.value === 'string')
        return attribute.value.trim().toLowerCase() === 'false';
      // an attribute binding writes `false` as the attribute "false"
      return attribute.binding === 'attribute' && attribute.value === false;
    })
    .map((attribute) => ({
      node: attribute.node,
      message: `${attribute.name}="false" on <${element.tag}>: remove the attribute to turn ${attribute.name} off. A form-associated component reads any value as on, "false" included, as a native control does; from a framework, bind a real boolean to the property.`,
    }));

/**
 * `<mds-toast deletable>` in Magma 2: a deprecated prop, which goes in the next major. The
 * message is the `@deprecated` text of the prop, which says what to use instead.
 */
export const noDeprecated = (element: LintElement, component: ComponentInfo): Finding[] => {
  const found: Finding[] = [];
  for (const attribute of element.attributes) {
    const deprecation = component.props.get(attribute.name)?.deprecation;
    if (deprecation == null) continue;
    found.push({
      node: attribute.node,
      message: `${attribute.name} on <${element.tag}> is deprecated: ${deprecation}`,
    });
  }
  return found;
};

/** The props, attributes and properties that give an element its accessible name. */
const NAME = ['aria-label', 'aria-labelledby', 'ariaLabel', 'ariaLabelledby', 'title'];

/**
 * An icon-only control without a name, and an image without alt. A component that takes an
 * icon next to a label or a default slot is icon-only when it shows the icon alone; without
 * `label` or `aria-label` it is announced by the icon's slug, or not at all. An image without
 * `alt` is named after its file. An element with an `id` may be named from outside, by an
 * `mds-tooltip relation="label"` or an `aria-labelledby` elsewhere, which a check of one
 * element cannot see: it is left alone.
 */
export const accessibleName = (element: LintElement, component: ComponentInfo): Finding[] => {
  if (element.spread || isSet(attributeOf(element, 'id'))) return [];
  const has = (prop: string) => component.props.has(prop);
  const named = NAME.some((name) => isSet(attributeOf(element, name)));

  if (
    has('icon') &&
    (has('label') || component.defaultSlot) &&
    isSet(attributeOf(element, 'icon')) &&
    !isSet(attributeOf(element, 'label')) &&
    !element.content &&
    !named
  )
    return [
      {
        node: element.node,
        message: `<${element.tag}> shows only its icon and has no accessible name: give it a label${has('label') ? '' : ' in its content'}, or an aria-label that says the action.`,
      },
    ];

  // a component with a name of its own (the title of mds-book) is named without alt
  if (
    has('alt') &&
    has('src') &&
    !has('name') &&
    attributeOf(element, 'src') &&
    !attributeOf(element, 'alt') &&
    !named
  )
    return [
      {
        node: element.node,
        message: `<${element.tag}> has a src and no alt, so it is named after its file: describe the image in alt, or set alt="" when it is decorative.`,
      },
    ];
  return [];
};

/** Tailwind's own palette: `white`, `black` and the steps of its hues. */
const TAILWIND_PALETTE =
  /^(?:black|white|(?:slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950))$/;

/** `dark:hover:!bg-white/50` -> `bg-white`: no variants, no important, no opacity. */
export const utilityOf = (name: string): string => {
  let depth = 0;
  let start = 0;
  for (let index = 0; index < name.length; index++) {
    const char = name[index];
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (char === ':' && depth === 0) start = index + 1;
  }
  return name
    .slice(start)
    .replace(/^!|!$/g, '')
    .replace(/\/[\w.[\]()%-]+$/, '');
};

/**
 * What is wrong with the class `name`, undefined when it does not paint with a raw palette.
 * Shared by the ESLint and the Stylelint rule.
 */
export const rawPaletteMessage = (name: string, palette: PaletteInfo): string | undefined => {
  const utility = utilityOf(name);
  const root = palette.colorUtilities.find((one) => utility.startsWith(`${one}-`));
  if (!root) return undefined;
  const key = utility.slice(root.length + 1);
  if (palette.rawKeys.has(key))
    return `${name} paints with a raw Magma step, which follows the mode only: use a role (bg-surface-*, text-fg-*, border-border-*), see agents/color.md; label-* and brand-* are for colour that encodes data.`;
  if (TAILWIND_PALETTE.test(key))
    return `${name} paints with Tailwind's palette, which ignores Magma's mode, themes and contrast: use a role (bg-surface-*, text-fg-*, border-border-*), see agents/color.md.`;
  return undefined;
};

/** A colour class that paints the interface with a raw palette instead of a role. */
export const noRawPaletteClasses = (element: LintElement, palette: PaletteInfo): Finding[] =>
  element.classes.flatMap(({ name, node }) => {
    const message = rawPaletteMessage(name, palette);
    return message ? [{ node, message }] : [];
  });

/** `gap-x-300` -> the utility `gap-x` and the step `300`; `p-0.5` a step of 0.5. */
const NUMERIC_STEP = /^([a-z][a-z-]*?)-(\d+(?:\.\d+)?)$/;

/**
 * What is wrong with the class `name`, undefined when it does not space with a numeric step
 * (agents/patterns/rhythm.md, `ladder-only`): a step a relation of the rhythm takes names the
 * relations with that step and what each is for, since the step cannot tell them apart, then
 * the guide for the case none of them is how the two relate (a step chosen by eye that happens
 * to be on the ladder); any other step names the ladder, since no relation has it. The message
 * of a step with relations is the maintainer's choice (2026-11-30, #1630): the candidates with
 * what each is for, over their names alone. `0` is no space and passes, as a key (`gap-px`,
 * `gap-inline`), an arbitrary value (`gap-[12px]`) and a utility the rhythm does not write
 * (`w-300`, `mt-600`). Shared by the ESLint and the Stylelint rule.
 */
export const rhythmMessage = (name: string, rhythm: RhythmInfo): string | undefined => {
  const utility = utilityOf(name);
  const [, root, digits] = NUMERIC_STEP.exec(utility) ?? [];
  if (!root || !digits || !rhythm.utilities.has(root)) return undefined;
  const step = Number(digits);
  if (step === 0 || !rhythm.relations.length) return undefined;
  // the class of a relation, with the variants and the `!` of the one it replaces
  const at = name.lastIndexOf(utility);
  const write = (id: string) =>
    `${name.slice(0, at)}${root}-${id}${name.slice(at + utility.length)}`;
  const candidates = rhythm.relations.filter((relation) => relation.step === step);
  if (candidates.length)
    return `${name} is a numeric step: write the relation the two elements have, not its step (agents/patterns/rhythm.md): ${candidates
      .map(({ id, means }) => (means ? `${write(id)}, ${means}` : write(id)))
      .join(
        '; ',
      )}. If none says how the two relate, the relation that does is in the ladder of rhythm.md, at its own step.`;
  const steps = [...new Set(rhythm.relations.map((relation) => relation.step))].sort(
    (a, b) => a - b,
  );
  return `${name} is no step of the rhythm, where every space is the step of a relation: write the relation the two elements have (agents/patterns/rhythm.md): ${steps
    .map(
      (one) =>
        `${rhythm.relations
          .filter((relation) => relation.step === one)
          .map(({ id }) => write(id))
          .join(', ')} (${one})`,
    )
    .join('; ')}.`;
};

/** A class that spaces two elements, or a container from its content, with a numeric step. */
export const rhythmRelations = (element: LintElement, rhythm: RhythmInfo): Finding[] =>
  element.classes.flatMap(({ name, node }) => {
    const message = rhythmMessage(name, rhythm);
    return message ? [{ node, message }] : [];
  });

/**
 * What is wrong with setting or reading the custom property `name`, undefined when a
 * component promises it. Shared by the ESLint and the Stylelint rule.
 */
export const internalTokenMessage = (
  name: string,
  style: StyleInfo | undefined,
): string | undefined => {
  if (style?.visibility === 'public') return undefined;
  const instead = `set a public one (the component's AGENTS.md lists them), a prop, a part or a role (agents/conventions.md)`;
  return style
    ? `"${name}" is an internal custom property of ${style.tags.map((tag) => `<${tag}>`).join(', ')}: it may change in any release. Instead, ${instead}.`
    : `"${name}" is not a custom property any Magma component promises: ${instead}.`;
};

/**
 * The `--mds-*` names a class sets or reads through Tailwind, read through its variants and
 * `!` as `utilityOf` reads them: an arbitrary property (`dark:[--mds-x:red]`, also on a parent
 * that sets it for its descendants) or an arbitrary value (`bg-[var(--mds-x)]`, `bg-(--mds-x)`).
 */
export const classCustomPropertiesOf = (element: LintElement): LintCustomProperty[] =>
  element.classes.flatMap(({ name, node }) => customPropertiesOf(utilityOf(name), node));

/**
 * `style="--mds-chip-icon-color: ..."`, `class="[--mds-chip-icon-color:red]"`: an `--mds-*`
 * that no component promises, in every form the template writes one.
 */
export const noInternalTokens = (element: LintElement, styles: Map<string, StyleInfo>): Finding[] =>
  [...element.customProperties, ...classCustomPropertiesOf(element)].flatMap(({ name, node }) => {
    const message = internalTokenMessage(name, styles.get(name));
    return message ? [{ node, message }] : [];
  });
