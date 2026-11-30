import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type {
  ColorConfig,
  MagmaConfig,
} from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import {
  resolveFormula,
  resolveRatiosName,
} from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import { hasSaturation } from '@maggioli-design-system/design-tokens/src/lib/saturation.mjs';
import { nearestColorName } from '../../engine/color-names.js';
import { chromaticOrder, groupOf, groupsInOrder } from '../../engine/colour-order.js';
import { colorspaceVerdict, type ColorspaceVerdict } from '../../engine/colorspace-verdict.js';
import {
  badgeOf,
  BUILTIN_ALIAS_NAMES,
  groupNameOf,
  groupNameProblem,
  isAlias,
  resolveBaseColor,
  themesUsing,
  withoutSaturation,
} from '../../engine/families.js';
import { generateScales, singleColorConfig, type ColorScales } from '../../engine/generator.js';
import { paintedBy, paintsAny, type Painted } from '../../engine/paints.js';
import { touchedCells, touchedPairs } from '../../engine/touched.js';
import { Check, ColorInput, Field, Select, TextInput } from '../../shared/magma/magma.js';
import { msg, useT, type T } from '../../shared/i18n/i18n.js';
import { GateBadge } from '../../shared/ui/verdict.js';
import { TouchedPairs } from '../../shared/ui/touched-pairs.js';
import { GROUPS_PAGE, hrefOf, stageOf } from '../../shared/routes/routes.js';
import {
  addFamily,
  autoNameFamily,
  deleteFamily,
  duplicateFamily,
  patchFamily,
  selectFamily,
  showPalette,
} from '../../state/palette.js';
import { builtinScalesOf, scalesOf } from '../../state/scales.js';
import { toggleSurface } from '../../state/surfaces.js';
import { useStudio } from '../../state/studio.js';
import { FamilyFields, ReferenceFields, type ScaleChoice } from './family-fields.js';
import { PaintsLine } from './family-paints.js';
import { PaletteMatrix } from './palette.js';
import { Ramps } from './ramps.js';
import { SceneSide } from './scene-side.js';
import { IT_COLOURS } from './i18n-it.js';
import './colours.css';

/*
  The stage Colours (#1403; the Palette until then): the family at the centre, to adjust a colour
  and see what it paints (studio.object-model.md, section 5, "1. Colori"). Around it: the families
  in a list beside, by group, in chromatic order inside each group (engine/colour-order.ts); in its
  head what it paints, in which themes, and the count of the pairs of the contrast check it
  touches; every field in line, each value it inherits saying from whom; its contrast scale with
  its badge and a link to its page. Chosen on its renders (vittorio, 2026-11-27): the list with New
  group beside Add color and an icon beside each group to its place in Groups; the inherited value
  on a line under its field; the settings of the preset are in Groups (question 13 of the model).

  The layout decided on 2026-11-30 (.claude/research/studio-studio-workspace.md, the five questions,
  all as proposed): from the desktop of Magma (--container-desktop of src/tailwind.css, measured
  on the view) three regions, the list | the controls of the family, a column of a form that
  scrolls | the scene, the widest, fixed while the controls scroll. The ramps stand in the controls,
  horizontal, right under the head; a step opens its pairs and a sample painted with it
  (ramps.tsx). The fields stand in three sections with a title (family-fields.tsx). The whole
  palette is the first state of the stage, at the top of the list: controls and scene give way to
  its matrix (palette.tsx). Under the desktop one region at a time, chosen from an mds-tab-bar at
  the bottom: Colours (the list, or the palette), Edit (the controls), Scene. Until Magma has a
  list and detail (#1262) and the workspace layout (#1488), these are its proposals.
*/

/**
 * The title of the family selected: Edit, in the banner of a reference, opens the source and gives
 * its title the focus (tabindex -1), the next Tab reaching the actions of the family, then its
 * fields.
 */
const FAMILY_TITLE = 'palette-color-title';

/** The region a narrow window shows: the list (or the palette), the controls, the scene. */
type Region = 'list' | 'edit' | 'scene';

/** The items of the tab bar of a narrow window, in its order. */
const REGIONS: ReadonlyArray<{ id: Region; label: string; icon: string }> = [
  { id: 'list', label: msg('Colors'), icon: 'mi/baseline/list' },
  { id: 'edit', label: msg('Edit'), icon: 'mi/baseline/tune' },
  { id: 'scene', label: msg('Scene'), icon: 'mi/baseline/visibility' },
];

/** A family the dialog adds, as the person writes it. */
interface Draft {
  // 'color' creates a family of its own, 'alias' a reference to another family
  kind: 'color' | 'alias';
  color: string;
  /** the family a reference follows (`<group>.<name>`) */
  alias: string;
  name: string;
  /** the group chosen among those there are, or NEW_GROUP to write a new one */
  group: string;
  /** the name of a new group, as typed */
  newGroup: string;
  manual: boolean;
}

/** The choice of the select of the groups that writes a new one. */
const NEW_GROUP = '';

export function ColoursPage() {
  const t = useT(IT_COLOURS);
  const studio = useStudio();
  const config = studio.config.value;
  const selectedName = studio.selectedName.value;
  const palette = studio.paletteShown.value;
  const report = studio.report.value;
  const scene = studio.scene.value;
  const choices = studio.themeChoices.value;
  // the family shown: none while the whole palette stands in its place
  const selected = palette ? undefined : config.colors.find((one) => one.name === selectedName);
  const [region, setRegion] = useState<Region>(palette ? 'list' : 'edit');
  const [draft, setDraft] = useState<Draft | null>(null);

  // the families a reference may follow: those with a colour of their own
  const targets = chromaticOrder(config.colors.filter((one) => !isAlias(one))).map(
    (one) => one.name,
  );

  // the ramps of the family selected, solved by the real generator on the preset given
  const scalesOfFamily = (
    from: MagmaConfig,
    family: ColorConfig,
  ): [ColorScales | null, string | null] => {
    try {
      if (isAlias(family)) {
        const source = from.colors.find((one) => one.name === family.alias);
        if (!source)
          return [
            null,
            t('alias target "{name}" is not defined in this config', { name: family.alias ?? '' }),
          ];
        if (isAlias(source))
          return [
            null,
            t('alias target "{name}" is itself a reference; point it at a base-color family', {
              name: family.alias ?? '',
            }),
          ];
        // resolved through the real generator with the source present, so the alias re-export
        // finds it: the ramp of a reference is the one of its source
        const scales = generateScales({ ...from, colors: [source, family] });
        return [scales.get(family.name) ?? null, null];
      }
      return [generateScales(singleColorConfig(from, family)).get(family.name) ?? null, null];
    } catch (error) {
      return [null, String(error)];
    }
  };

  // what the ramps of the family selected depend on
  const deps = [
    JSON.stringify(selected),
    selected && isAlias(selected)
      ? JSON.stringify(config.colors.find((one) => one.name === selected.alias))
      : '',
    JSON.stringify(config.hueShift),
    JSON.stringify(config.saturation),
    JSON.stringify(config.ratios),
    config.colorspace,
    config.smooth,
    config.formula,
    t,
  ];
  const [ramps, rampsError] = useMemo(
    (): [ColorScales | null, string | null] =>
      selected ? scalesOfFamily(config, selected) : [null, null],
    deps,
  );
  // the same ramps with no saturation curve anywhere: the "before" of the saturation of the
  // family, drawn by its group and by the global one (saturation-editor.tsx)
  const flatRamps = useMemo((): ColorScales | null => {
    if (!selected) return null;
    const flat = withoutSaturation(config);
    const family = flat.colors.find((one) => one.name === selected.name);
    return family ? scalesOfFamily(flat, family)[0] : null;
  }, deps);

  // how the colorspace of the family selected holds its seed (colorspace-verdict.ts), graded after
  // the render that changed it: eight ramps of the family (some 30 ms in a browser, more in jsdom)
  // would hold every edit back. The verdict names its family: until the one selected is graded,
  // the field shows none, never the marks of the family before
  const [graded, setGraded] = useState<{
    family: string;
    verdict: ColorspaceVerdict | null;
  } | null>(null);
  useEffect(() => {
    if (!selected || isAlias(selected)) return;
    const timer = setTimeout(
      () => setGraded({ family: selected.name, verdict: colorspaceVerdict(t, config, selected) }),
      0,
    );
    return () => clearTimeout(timer);
  }, deps);
  const verdict = selected && graded?.family === selected.name ? graded.verdict : null;

  // what the family paints, and the themes that use it (paints.ts, families.ts)
  const painted: Painted | undefined = useMemo(
    () =>
      selected && scene
        ? paintedBy(selected.name, { config, themes: scene.themes, choices })
        : undefined,
    [selected?.name, scene, choices],
  );
  const uses = useMemo(
    () => (selected && scene ? themesUsing(config, selected.name, scene.themes, choices) : []),
    [selected?.name, scene, choices],
  );

  // the pairs of the contrast check the family touches, measured after the render that changed it
  // (touched.ts, some 75 ms): the count follows the report at once, the set the family. Not
  // measured while the palette stands in place of the family
  const [touched, setTouched] = useState<{ family: string; json: string; cells: Set<string> }>();
  const json = studio.json.value;
  useEffect(() => {
    if (!selected) return;
    const timer = setTimeout(
      () =>
        setTouched({
          family: selected.name,
          json,
          cells: touchedCells(config, selected.name, choices),
        }),
      0,
    );
    return () => clearTimeout(timer);
  }, [selected?.name, json, choices]);
  const cells = selected && touched?.family === selected.name ? touched.cells : undefined;
  const pairs = useMemo(() => (cells ? touchedPairs(report, cells) : undefined), [cells, report]);

  // the family a reference points at, opened from the banner of the reference: once that family
  // renders, its title comes into view and takes the focus. The request names the family: the
  // effects of the render before it, still pending when the person clicks, run at the start of the
  // next render, before the family is drawn, and must leave the request to the render of the
  // family (seen in CI on #1326)
  const openSource = useRef<string | null>(null);
  useEffect(() => {
    if (openSource.current !== selectedName) return;
    const title = document.getElementById(FAMILY_TITLE);
    if (!title) return;
    openSource.current = null;
    title.scrollIntoView({ block: 'start' });
    title.focus({ preventScroll: true });
  }, [selectedName]);

  // the scales a family of this formula chooses from, each with its number of steps and its origin
  const formula = selected ? resolveFormula(selected, config) : 'wcag3';
  const scales: ScaleChoice[] = useMemo(() => {
    const ratios = scalesOf(config.ratios, formula);
    const builtin = builtinScalesOf(formula);
    return Object.entries(ratios).map(([name, steps]) => {
      const original = builtin[name];
      const overridden =
        Array.isArray(original) &&
        (original.length !== steps.length || original.some((value, i) => value !== steps[i]));
      return {
        name,
        steps: steps.length,
        label: !Array.isArray(original)
          ? name
          : overridden
            ? t('{name} (built-in, overridden)', { name })
            : t('{name} (built-in)', { name }),
      };
    });
  }, [JSON.stringify(config.ratios), formula, t]);

  const colorMenu = useRef<HTMLMdsDropdownElement>(null);
  const closeMenu = () => {
    if (colorMenu.current) colorMenu.current.visible = false;
  };

  const openDialog = (newGroup: boolean) =>
    setDraft({
      kind: 'color',
      color: '#4f8fd9',
      alias: targets[0] ?? '',
      name: nearestColorName('#4f8fd9'),
      group: newGroup ? NEW_GROUP : 'label',
      newGroup: '',
      manual: false,
    });

  /** Opens a family in place of the palette: on a narrow window, its controls. */
  const openFamily = (name: string) => {
    selectFamily(studio, name);
    setRegion('edit');
  };

  /** An item of the tab bar: Edit and Scene, chosen over the palette, open the family selected. */
  const chooseRegion = (next: Region) => {
    if (next !== 'list' && palette) selectFamily(studio, selectedName);
    setRegion(next);
  };

  // where a narrow window shows each region (one at a time); from the desktop all of them
  const shows = (one: Region) => (palette ? one === 'list' : one === region);

  // the container of the layout, apart from its grid: a container cannot query itself
  return (
    <div class="@container/workspace h-full">
      <div
        class="studio-workspace grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]"
        data-region={palette ? 'palette' : region}
      >
        <FamilyList
          t={t}
          config={config}
          selectedName={palette ? undefined : selectedName}
          narrow={!palette && region === 'list'}
          onPalette={() => {
            showPalette(studio);
            setRegion('list');
          }}
          onSelect={openFamily}
          onAdd={() => openDialog(false)}
          onNewGroup={() => openDialog(true)}
        />
        {palette ? (
          <main
            class="min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:col-span-2"
            aria-labelledby="colours-palette-title"
            data-colours-region="palette"
          >
            {/* the head of the view: its title with the verdict of the contrast check beside it */}
            <header class="mb-between-groups grid gap-title-content">
              <div class="flex flex-wrap items-center gap-inline">
                <mds-text id="colours-palette-title" typography="page" tag="h1">
                  {t(stageOf('colours').label)}
                </mds-text>
                <GateBadge verdict={report.verdict} />
              </div>
              <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
                {t(
                  'The whole palette of the preset: every family by group, its ramp step by step. Choose a family to adjust it.',
                )}
              </mds-text>
            </header>
            <PaletteMatrix
              config={config}
              scales={studio.generation.value.scales}
              error={studio.generation.value.error}
              themes={scene?.themes}
              choices={choices}
              onOpen={openFamily}
            />
          </main>
        ) : (
          selected && (
            <>
              <main
                class={
                  shows('edit')
                    ? 'relative grid min-h-0 content-start gap-between-sections overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:pe-300'
                    : 'relative grid min-h-0 content-start gap-between-sections overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:pe-300 @max-desktop/workspace:hidden'
                }
                aria-labelledby={FAMILY_TITLE}
                data-colours-region="edit"
              >
                {/* the head of the family: its name, its actions and the verdict of the check,
                    then what it paints and the count of the pairs it touches */}
                <header class="grid gap-title-content">
                  <div class="flex flex-wrap items-center gap-inline">
                    <mds-text
                      id={FAMILY_TITLE}
                      typography="page"
                      tag="h1"
                      tabIndex={-1}
                      class="min-w-0 wrap-anywhere focus-visible:outline-(--magma-outline-focus) focus-visible:outline-offset-(--magma-outline-focus-offset)"
                    >
                      {selected.name}
                    </mds-text>
                    {/* the actions of the family in its menu, Delete last after a separator
                        (docs/agents/patterns/actions.md, destructive-in-menu) */}
                    <mds-button
                      id="palette-color-actions"
                      type="button"
                      icon="mi/baseline/more-vert"
                      variant="dark"
                      tone="text"
                      aria-label={t('Actions of {name}', { name: selected.name })}
                    ></mds-button>
                    <GateBadge verdict={report.verdict} />
                  </div>
                  <PaintsLine t={t} painted={painted} uses={uses} />
                  <TouchedPairs pairs={pairs} summary />
                </header>
                <Ramps scales={ramps} error={rampsError} report={report} cells={cells} />
                <section class="grid" aria-labelledby={FAMILY_TITLE}>
                  {isAlias(selected) ? (
                    <ReferenceFields
                      config={config}
                      family={selected}
                      builtin={BUILTIN_ALIAS_NAMES.has(selected.name)}
                      targets={targets}
                      resolved={resolveBaseColor(config, selected)}
                      onChange={(patch) => patchFamily(studio, selected.name, patch)}
                      onOpenSource={() => {
                        if (!selected.alias) return;
                        openSource.current = selected.alias;
                        selectFamily(studio, selected.alias);
                      }}
                    />
                  ) : (
                    <FamilyFields
                      config={config}
                      family={selected}
                      colorspaceVerdict={verdict}
                      saturationBefore={flatRamps?.light ?? null}
                      saturationAfter={ramps?.light ?? null}
                      formula={formula}
                      scales={scales}
                      paints={!painted || paintsAny(painted)}
                      inheritedColorspace={config.colorspace ?? 'HSL'}
                      inheritedRatios={resolveRatiosName(
                        { ...selected, ratios: undefined },
                        config,
                      )}
                      inheritedFormula={resolveFormula({ ...selected, formula: undefined }, config)}
                      inheritedExport={config.groups?.[groupOf(selected.name)]?.export ?? []}
                      hasGlobalShift={config.hueShift !== undefined}
                      hasGlobalSaturation={hasSaturation(config.saturation)}
                      onChange={(patch) => patchFamily(studio, selected.name, patch)}
                      onSurface={(on) => toggleSurface(studio, selected.name, on)}
                      onColorCommit={(hex) => autoNameFamily(studio, selected.name, hex)}
                    />
                  )}
                </section>
                <mds-dropdown
                  ref={colorMenu}
                  target="#palette-color-actions"
                  placement="bottom-start"
                  strategy="fixed"
                >
                  <div class="studio-dropdown">
                    <mds-button
                      type="button"
                      icon="mi/baseline/content-copy"
                      variant="dark"
                      tone="text"
                      class="studio-menu-link"
                      label={t('Duplicate')}
                      onClick={() => {
                        closeMenu();
                        duplicateFamily(studio, selected.name);
                      }}
                    ></mds-button>
                    <mds-separator></mds-separator>
                    <mds-button
                      type="button"
                      icon="mi/baseline/delete"
                      variant="error"
                      tone="text"
                      class="studio-menu-link"
                      label={t('Delete color')}
                      disabled={BUILTIN_ALIAS_NAMES.has(selected.name)}
                      title={
                        BUILTIN_ALIAS_NAMES.has(selected.name)
                          ? t('built-in variant: cannot be deleted')
                          : undefined
                      }
                      onClick={() => {
                        closeMenu();
                        deleteFamily(studio, selected.name);
                      }}
                    ></mds-button>
                  </div>
                </mds-dropdown>
              </main>
              {/* the scene: the rest of the width, fixed while the controls scroll */}
              <aside
                class={
                  shows('scene')
                    ? 'min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:ps-300'
                    : 'min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:ps-300 @max-desktop/workspace:hidden'
                }
                aria-labelledby="colours-scene-title"
                data-colours-region="scene"
              >
                <SceneSide
                  family={selected.name}
                  painted={painted}
                  config={config}
                  themes={scene?.themes ?? []}
                  choices={choices}
                  scene={scene?.css}
                />
              </aside>
            </>
          )
        )}
      </div>
      {/* the regions of a narrow window, one at a time: the bar stands fixed at the bottom of the
          window (mds-tab-bar), the layout keeps its height free (colours.css) */}
      <div class="@min-desktop/workspace:hidden">
        <mds-tab-bar>
          {REGIONS.map((one) => (
            <mds-tab-bar-item
              icon={one.icon}
              label={t(one.label)}
              data-region={one.id}
              selected={palette ? one.id === 'list' : one.id === region}
              onmdsTabBarItemSelect={() => chooseRegion(one.id)}
            ></mds-tab-bar-item>
          ))}
        </mds-tab-bar>
      </div>
      {draft && (
        <NewColourDialog
          t={t}
          config={config}
          draft={draft}
          targets={targets}
          onDraft={setDraft}
          onAdd={(family) => {
            addFamily(studio, family);
            setDraft(null);
            setRegion('edit');
          }}
          onClose={() => setDraft(null)}
        />
      )}
    </div>
  );
}

/** The list of the families, by group, in chromatic order inside each group. */
function FamilyList({
  t,
  config,
  selectedName,
  narrow,
  onPalette,
  onSelect,
  onAdd,
  onNewGroup,
}: {
  t: T;
  config: MagmaConfig;
  /** The family shown; none while the whole palette is. */
  selectedName: string | undefined;
  /** A narrow window shows the list: its region is the one chosen in the tab bar. */
  narrow: boolean;
  onPalette: () => void;
  onSelect: (name: string) => void;
  onAdd: () => void;
  onNewGroup: () => void;
}) {
  const families = chromaticOrder(config.colors);
  const whole = selectedName === undefined;
  // the list starts in the gutter of the page, on the edge the bar starts on (widths, workspace
  // and start-edge: one edge for the bar and what stands under it, vittorio 2026-11-27)
  return (
    <aside
      id="colours-list"
      class={
        narrow
          ? 'grid min-h-0 content-start gap-between-fields overflow-y-auto px-(--magma-width-page-gutter) py-inset @min-desktop/workspace:border-e @min-desktop/workspace:border-border-muted'
          : 'grid min-h-0 content-start gap-between-fields overflow-y-auto px-(--magma-width-page-gutter) py-inset @min-desktop/workspace:border-e @min-desktop/workspace:border-border-muted @max-desktop/workspace:hidden'
      }
      aria-label={t('The families of the preset')}
      data-colours-region="list"
    >
      {/* the main action of the list, a part of the page: primary outline (actions.md,
          part-primary); a group is born with its first family, from the same dialog */}
      <div class="grid gap-inline">
        <mds-button
          type="button"
          icon="mi/baseline/add"
          variant="primary"
          tone="outline"
          class="w-full"
          label={t('Add color')}
          onClick={onAdd}
        ></mds-button>
        <mds-button
          type="button"
          icon="mi/baseline/create-new-folder"
          variant="dark"
          tone="text"
          class="w-full"
          label={t('New group')}
          onClick={onNewGroup}
        ></mds-button>
      </div>
      {/* the first state of the stage, at the top of the list, marked as the family shown is */}
      <div class="[--mds-button-label-transform:none]">
        <mds-button
          type="button"
          icon="mi/baseline/grid-view"
          variant="dark"
          tone={whole ? 'weak' : 'text'}
          aria-current={whole ? 'true' : undefined}
          class="w-full justify-start"
          label={t('The whole palette')}
          onClick={onPalette}
        ></mds-button>
      </div>
      {groupsInOrder(families).map((group) => (
        <div class="grid gap-inline">
          <div class="flex items-center justify-between gap-inline">
            <mds-text typography="part" tag="h2">
              {group}
            </mds-text>
            <mds-button
              href={hrefOf(GROUPS_PAGE)}
              icon="mi/outline/tune"
              variant="dark"
              tone="text"
              size="sm"
              aria-label={t('The group {group}, in Groups', { group })}
            ></mds-button>
          </div>
          <ul class="m-0 grid list-none p-0 [--mds-button-label-transform:none]">
            {families
              .filter((family) => groupOf(family.name) === group)
              .map((family) => {
                const badge = badgeOf(t, config, family);
                const current = family.name === selectedName;
                return (
                  <li
                    class={
                      family.disabled ? 'relative opacity-(--magma-disabled-opacity)' : 'relative'
                    }
                  >
                    {/* until Magma has a list and detail (#1262): a button of Magma per family,
                        the one shown in the detail marked by aria-current and the weak tone; its
                        swatch the icon, painted with --colours-swatch (colours.css) */}
                    <mds-button
                      type="button"
                      icon="mdi/circle"
                      variant="dark"
                      tone={current ? 'weak' : 'text'}
                      aria-current={current ? 'true' : undefined}
                      class="colours-swatch w-full justify-start"
                      style={{ '--colours-swatch': resolveBaseColor(config, family) }}
                      label={family.name.split('.')[1]}
                      title={badge?.title}
                      onClick={() => onSelect(family.name)}
                    ></mds-button>
                    {/* the slot of mds-button takes text only: the badge sits on the end of the
                        row, the button under it takes the click and says the badge in its title */}
                    {badge && (
                      <mds-badge
                        variant="dark"
                        tone="weak"
                        label={badge.label}
                        class="pointer-events-none absolute end-inline top-1/2 -translate-y-1/2"
                      ></mds-badge>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </aside>
  );
}

/**
 * The dialog of a new family: a colour of its own or a reference, its group (one there is, or a
 * new one: a group is born with its first family, studio.object-model.md, section 4, Group), its
 * name. No dismissal by a click outside nor by Esc (interaction strict): an accidental click must
 * not lose the input; the X of the window and Cancel close it.
 */
function NewColourDialog({
  t,
  config,
  draft,
  targets,
  onDraft,
  onAdd,
  onClose,
}: {
  t: T;
  config: MagmaConfig;
  draft: Draft;
  targets: string[];
  onDraft: (next: Draft | ((was: Draft | null) => Draft | null)) => void;
  onAdd: (family: Parameters<typeof addFamily>[1]) => void;
  onClose: () => void;
}) {
  const update = (patch: Partial<Draft>) => onDraft((was) => was && { ...was, ...patch });
  const groups = groupsInOrder(config.colors);
  // a reference lives in the group of the references alone; a colour of its own never there
  const choices = [...new Set([...groups, 'label'])].filter((group) => group !== 'variant');
  const group = draft.kind === 'alias' ? 'variant' : draft.group;
  const written = group === NEW_GROUP ? groupNameOf(draft.newGroup) : group;
  const problem = group === NEW_GROUP ? groupNameProblem(written, draft.kind) : undefined;
  const title = draft.kind === 'alias' ? t('New reference') : t('New color');
  return (
    <mds-modal opened interaction="strict" aria-label={title} onmdsModalClose={onClose}>
      <mds-banner
        slot="window"
        variant="light"
        tone="box"
        dismissible
        headline={title}
        onmdsBannerClose={onClose}
      >
        <div class="studio-dialog">
          <fieldset class="m-0 grid min-w-0 gap-label-control border-0 p-0">
            <legend class="pb-label-control">
              <mds-text typography="label" tag="span">
                {t('Kind')}
              </mds-text>
            </legend>
            <div class="studio-row">
              <Check
                type="radio"
                name="palette-new-kind"
                value="color"
                checked={draft.kind === 'color'}
                onChecked={(checked) => checked && update({ kind: 'color' })}
              >
                {t('Own color')}
              </Check>
              <Check
                type="radio"
                name="palette-new-kind"
                value="alias"
                checked={draft.kind === 'alias'}
                disabled={targets.length === 0}
                onChecked={(checked) => {
                  if (!checked) return;
                  const target = draft.alias || targets[0] || '';
                  update({
                    kind: 'alias',
                    alias: target,
                    name: draft.manual ? draft.name : (target.split('.')[1] ?? draft.name),
                  });
                }}
              >
                {t('Reference')}
              </Check>
            </div>
            <mds-text typography="caption" tag="p" class="text-fg-muted">
              {targets.length === 0
                ? t('No base-color family to reference yet.')
                : t('A reference follows another family instead of solving a palette.')}
            </mds-text>
          </fieldset>
          {draft.kind === 'color' ? (
            // keyed apart: a colour field and a select are two controls, not one changing type
            <Field key="color" label={t('Color')}>
              <ColorInput
                value={draft.color}
                onValue={(hex) =>
                  update({ color: hex, name: draft.manual ? draft.name : nearestColorName(hex) })
                }
              />
            </Field>
          ) : (
            <Field key="references" label={t('References')}>
              <Select
                value={draft.alias}
                options={targets.map((name) => ({ value: name, label: name }))}
                onValue={(target) =>
                  update({
                    alias: target,
                    name: draft.manual ? draft.name : (target.split('.')[1] ?? draft.name),
                  })
                }
              />
            </Field>
          )}
          <Field label={t('Group')}>
            <Select
              value={group}
              disabled={draft.kind === 'alias'}
              options={
                draft.kind === 'alias'
                  ? [{ value: 'variant', label: 'variant' }]
                  : [
                      ...choices.map((one) => ({ value: one, label: one })),
                      { value: NEW_GROUP, label: t('New group') },
                    ]
              }
              onValue={(next) => update({ group: next })}
            />
          </Field>
          {group === NEW_GROUP && (
            <Field
              key="new-group"
              label={t('Name of the group')}
              variant={draft.newGroup && problem ? 'error' : undefined}
              message={problem ? t(problem) : undefined}
            >
              <TextInput value={draft.newGroup} onValue={(newGroup) => update({ newGroup })} />
            </Field>
          )}
          <Field label={t('Name')}>
            <TextInput
              value={draft.name}
              // a name the person types stops following the picker; the echo of a name the studio
              // sets never reaches here (magma.tsx)
              onValue={(name) => update({ name, manual: true })}
            />
          </Field>
          <div class="studio-row">
            <span
              class="studio-swatch"
              style={{
                background:
                  draft.kind === 'alias'
                    ? (config.colors.find((one) => one.name === draft.alias)?.color ??
                      'transparent')
                    : draft.color,
              }}
            />
            <mds-text typography="snippet" tag="code">
              {`${written}.${draft.name}`}
            </mds-text>
            <mds-text typography="snippet" tag="code" class="text-fg-muted">
              {draft.kind === 'alias' ? `-> ${draft.alias}` : draft.color}
            </mds-text>
          </div>
        </div>
        <mds-button
          slot="action"
          type="button"
          variant="dark"
          tone="outline"
          label={t('Cancel')}
          onClick={onClose}
        ></mds-button>
        <mds-button
          slot="action"
          type="button"
          disabled={!draft.name.trim() || !!problem || (draft.kind === 'alias' && !draft.alias)}
          label={draft.kind === 'alias' ? t('Add reference') : t('Add color')}
          onClick={() =>
            onAdd({
              kind: draft.kind,
              color: draft.color,
              alias: draft.alias,
              name: draft.name,
              group: written,
              manual: draft.manual,
            })
          }
        ></mds-button>
      </mds-banner>
    </mds-modal>
  );
}
