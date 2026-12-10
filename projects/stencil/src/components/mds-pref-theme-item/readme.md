# mds-pref-theme-item



<!-- Auto Generated Below -->


## Usage

### 1. Description

The `<mds-pref-theme-item>` web component is a single selectable theme entry inside the [`<mds-pref-theme>`](../../mds-pref-theme) preference picker. It renders as a borderless button that pairs its label with a preview of the theme: a row of five [`<mds-swatch>`](../../mds-swatch), the colours of the theme.

#### Semantic Behavior

- **Compound child only**: Must be placed as a direct default-slot child of `<mds-pref-theme>`; it is not used standalone or mixed with other child component types.
- **Selection is parent-driven**: On click each item emits `mdsPrefThemeItemSelect` (carrying `{ name, scheme }`), and the parent responds by clearing the siblings and selecting the clicked one. Setting `selected` directly on a single item does not coordinate the others.
- **Click bubbles up**: The emitted event is what the parent listens to in order to apply the theme to the document and persist the choice.
- **Auto-derived label**: If `label` is omitted, it is generated from `name` by capitalizing the first letter and replacing hyphens with spaces (e.g. `maggioli-editore` becomes `Maggioli editore`).
- **Preview of the theme it names**: The preview is a row of five small swatches at the rhythm between markers: the first two show the wash and the accent of the theme named by `name`, which the styles of that theme publish as `--magma-preview-<name>-wash` and `--magma-preview-<name>-accent` (`themes.css` does for every theme Magma ships), so each item of the picker shows its own theme whatever the active one. The success, warning and error swatches that follow are the page's status emphases, which no theme retints. The preview is hidden from assistive technologies: the label names the theme. A theme that publishes no preview shows the active theme. The `--mds-pref-theme-item-*` CSS custom properties paint all of it and still override it.

#### Properties & Visual Configurations

- **`name`**: The theme identifier reported to the parent and matched against the parent's active `name` to compute initial selection. Use a simple or kebab-case string; the named themes are `business`, the base theme, and `editorial` ([`docs/agents/theming.md`](../../../../../../docs/agents/theming.md)). With `name` left out the item stands for `business`. Magma 3 removed `default`, `cool` and `warm`. The parent validates the lowercase/kebab format and ignores an invalid name with a console warning.
- **`scheme`**: Declares which color schemes the theme supports - `all` (default, both light and dark), or `light` / `dark` to force a single mode. This value travels with the selection event and is applied by the parent when the item is chosen, unless the theme declares its own mode in its stylesheet (`color.modes` of its file), which wins.
- **`selected`**: Reflects whether this item is the active theme. The parent sets it on every item when it loads and on each pick, so a value set by hand is overwritten.


### 2. Examples

Correct and idiomatic ways to use the `<mds-pref-theme-item>` component, ordered from most common to most specialized. The examples assume a working knowledge of the shared component rules in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md).

#### Basic Usage Inside the Parent

`<mds-pref-theme-item>` must always be a direct child of [`<mds-pref-theme>`](../../mds-pref-theme). Each item represents one selectable colour theme; the parent manages selection state so all siblings stay in sync.

```html
<mds-pref-theme name="business" scheme="all">
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>
```

#### Auto-Derived Label

Omit `label` and let the component generate it from `name`: the first letter is capitalised and hyphens are replaced with spaces. Use this shorthand when the theme name is already human-readable.

```html
<mds-pref-theme name="business" scheme="all">
  <!-- renders "Business" and "Editorial" without explicit label props -->
  <mds-pref-theme-item name="business" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>
```

#### Scheme-Specific Themes

Set `scheme` to `"light"` or `"dark"` when a theme must be offered in a single colour mode only. The parent applies the forced mode when the item is selected.

```html
<mds-pref-theme name="business" scheme="all">
  <!-- this theme works in both modes -->
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>

  <!-- offered light-only; selecting it locks the UI in light mode -->
  <mds-pref-theme-item name="editorial" label="Editoriale chiaro" scheme="light"></mds-pref-theme-item>
</mds-pref-theme>
```

#### Listening to the Selection Event

Attach a listener for `mdsPrefThemeItemSelect` when you need to react to a selection at the item level - for example to log analytics. The detail carries `{ name, scheme }`. Normally the parent handles theme application automatically; only listen at this level for side-effects.

```html
<mds-pref-theme name="business" scheme="all">
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>

<script>
  document.querySelectorAll('mds-pref-theme-item').forEach((item) => {
    item.addEventListener('mdsPrefThemeItemSelect', (e) => {
      console.log('Tema selezionato:', e.detail.name, 'schema:', e.detail.scheme);
    });
  });
</script>
```

#### Setting the Initially Selected Item

Declare it on the parent, not with `selected`: when it loads, `<mds-pref-theme>` marks the item whose `name` matches the active theme (the stored choice, or its own `name` on a first visit) and overwrites any `selected` written in the markup.

```html
<mds-pref-theme name="editorial" scheme="all">
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>
```

#### CSS Customization via Documented Properties

Override the preview only through the public `--mds-pref-theme-item-color-background` CSS custom property, the wash of the theme, the first swatch of the preview; the other swatches are painted by the component. Set it on the host element or a parent selector and name a semantic role for the colour value, `var(--magma-<role>)` ([`docs/agents/color.md`](../../../../../../docs/agents/color.md)), so mode, theme and contrast keep working. It replaces the preview of the theme the item names.

```css
/* override the wash in the preview of one theme item */
mds-pref-theme-item[name="editorial"] {
  --mds-pref-theme-item-color-background: var(--magma-wash-strong);
}
```


### 3. Mistakes

Common incorrect uses of `<mds-pref-theme-item>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules (boolean-as-string, shadow piercing, Tailwind color utilities, raw native event listening) live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md) - they apply here too but are not repeated.

#### Do Not Use the Item Outside Its Parent

`<mds-pref-theme-item>` is a compound child that must be a direct slot child of [`<mds-pref-theme>`](../../mds-pref-theme). Used standalone it emits selection events that are never handled, and it never receives coordinated deselection of siblings.

```html
<!-- INCORRECT -->
<mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>

<!-- CORRECT -->
<mds-pref-theme name="business" scheme="all">
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>
```

#### Do Not Set `selected` Manually to Coordinate Multi-Item State

Setting `selected` on one item does not deselect the others - the parent is the only actor that can coordinate the whole group. When it loads it marks only the item matching the active theme, overwriting the `selected` in the markup; a value set later from script leaves several items marked. Drive initial selection through the parent's `name` prop or by letting the user click.

```html
<!-- INCORRECT - the parent overwrites both on load and marks "business" -->
<mds-pref-theme name="business" scheme="all">
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all" selected></mds-pref-theme-item>
</mds-pref-theme>

<!-- CORRECT - set the active theme on the parent; it marks the matching child -->
<mds-pref-theme name="editorial" scheme="all">
  <mds-pref-theme-item name="business" label="Gestionale" scheme="all"></mds-pref-theme-item>
  <mds-pref-theme-item name="editorial" label="Editoriale" scheme="all"></mds-pref-theme-item>
</mds-pref-theme>
```

#### Do Not Listen for Native `click` Instead of the Component Event

A raw `click` carries no `detail`: you have to read `name` back from the element, and you lose the `scheme`. Listen for the documented `mdsPrefThemeItemSelect` event instead, whose detail carries `{ name, scheme }`.

```html
<!-- INCORRECT -->
<script>
  document.querySelector('mds-pref-theme-item').addEventListener('click', (e) => {
    applyTheme(e.target.getAttribute('name'));
  });
</script>

<!-- CORRECT -->
<script>
  document.querySelector('mds-pref-theme-item').addEventListener('mdsPrefThemeItemSelect', (e) => {
    applyTheme(e.detail.name);
  });
</script>
```

#### Do Not Pierce Shadow DOM to Style the Inner Button

The supported customization surface is the public `--mds-pref-theme-item-color-background` CSS custom property. Targeting internal selectors or `::part()` names not present in this component's public API couples your code to the implementation and will break on minor releases.

```css
/* INCORRECT */
mds-pref-theme-item >>> mds-button {
  font-weight: bold;
}
mds-pref-theme-item .theme-preview {
  border: 2px solid red;
}

/* CORRECT */
mds-pref-theme-item[name="editorial"] {
  --mds-pref-theme-item-color-background: var(--magma-wash-strong);
}
```

#### Do Not Use an Invalid `scheme` Value

`scheme` only accepts `"all"`, `"light"`, or `"dark"`. Other strings are ignored by the parent with a console warning: picking the item applies and stores nothing, so the theme does not change at all.

```html
<!-- INCORRECT -->
<mds-pref-theme-item name="editorial" scheme="light-only"></mds-pref-theme-item>
<mds-pref-theme-item name="business" scheme="night"></mds-pref-theme-item>

<!-- CORRECT -->
<mds-pref-theme-item name="editorial" scheme="light"></mds-pref-theme-item>
<mds-pref-theme-item name="business" scheme="dark"></mds-pref-theme-item>
```



## Properties

| Property   | Attribute  | Description                                                                                                                                    | Type                                      | Default      |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------ |
| `label`    | `label`    | Specifies the theme name                                                                                                                       | `string \| undefined`                     | `undefined`  |
| `name`     | `name`     | Specifies the theme name; the swatch shows the preview that theme publishes, `--magma-preview-<name>-wash` and `--magma-preview-<name>-accent` | `string`                                  | `'business'` |
| `scheme`   | `scheme`   | Specifies the theme scheme which can be 'light', 'dark' or 'all'                                                                               | `"all" \| "dark" \| "light" \| undefined` | `'all'`      |
| `selected` | `selected` | Specifies if the element is selected                                                                                                           | `boolean \| undefined`                    | `false`      |


## Events

| Event                    | Description                                   | Type                                   |
| ------------------------ | --------------------------------------------- | -------------------------------------- |
| `mdsPrefThemeItemSelect` | Emits when the component trigger the language | `CustomEvent<MdsPrefThemeEventDetail>` |


## CSS Custom Properties

| Name                                          | Description                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| `--mds-pref-theme-item-color-background`      | Public. The wash of the theme the item names, the first swatch of its preview. |
| `--mds-pref-theme-item-color-status-error`    | The error emphasis of the page, the fifth swatch of the preview.               |
| `--mds-pref-theme-item-color-status-success`  | The success emphasis of the page, the third swatch of the preview.             |
| `--mds-pref-theme-item-color-status-warning`  | The warning emphasis of the page, the fourth swatch of the preview.            |
| `--mds-pref-theme-item-color-variant-primary` | The accent of the theme the item names, the second swatch of the preview.      |


## Dependencies

### Depends on

- [mds-button](../mds-button)
- [mds-swatch](../mds-swatch)

### Graph
```mermaid
graph TD;
  mds-pref-theme-item --> mds-button
  mds-pref-theme-item --> mds-swatch
  mds-button --> mds-icon
  mds-button --> mds-spinner
  mds-button --> mds-text
  mds-swatch --> mds-tooltip
  mds-tooltip --> mds-text
  style mds-pref-theme-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
