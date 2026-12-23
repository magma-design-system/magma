# mds-header-bar



This is a web-component from Maggioli Design System [Magma](https://magma.maggiolicloud.it), built with StencilJS, TypeScript, Storybook. It's based on the web-component standard and it's designed to be agnostic from the JavaScript framework you are using.

<!-- Auto Generated Below -->


## Usage

### 1. Description

The `<mds-header-bar>` web component is the top bar of a Magma application layout: it holds the product branding on the left and the primary navigation actions on the right, collapsing those actions into a hamburger menu on smaller viewports. It is a structural compound element, typically nested inside an `<mds-header>`, with no native HTML primitive equivalent.

#### Semantic Behavior

- **Branding region**: The default (unnamed) slot is the logo/branding area on the left; place text, HTML, or components such as a logo with a short description here.
- **Navigation region**: The `nav` named slot holds the horizontal desktop actions, wrapped in a real `<nav>` element; `mds-button` elements are the recommended children.
- **One row, centred**: Every item of the row keeps its own height and stands in its middle, as the branding does: an `mds-button` `md` (36px) beside an `mds-input` `lg` (48px), or controls `sm` (28px) beside the hamburger (36px, always `md`), are centred, never stretched to the row or set at its top. An `align-self` that your page writes on one of its controls still wins.
- **Conditional nav rendering**: The `<nav>` is shown only when `nav` is not `'none'` and a `slot="nav"` child is present, also when it is added after the first render, so an empty header collapses cleanly.
- **Hamburger trigger**: When `menu` is not `'none'` the component renders a menu button that opens the menu on click, icon-only and named in the page language (the `lang` of `<html>`) ("Open menu").
- **Open event**: Clicking the hamburger emits the bubbling `mdsHeaderBarOpen` event and opens the drawer on the surrounding `mds-header`.
- **Imperative open control**: The public `setOpened(isOpened = true)` method opens or closes the drawer of the surrounding `mds-header`, as the hamburger does; outside an `mds-header` it does nothing.
- **The frame of the page**: The content of the bar stops at the width of the page, `--magma-width-page` (1280px), centred, with the gutter of the page, `--magma-width-page-gutter` (`600`), outside it: it starts where the content of an element with the `page-frame` utility starts, at every width (`widths/page` of the design language). A theme that moves the two tokens moves the bar and the page together.

#### Properties & Visual Configurations

`menu` and `nav` are both responsive visibility switches sharing the value set `'all' | 'desktop' | 'mobile' | 'none'`, where the value names the breakpoint(s) at which the region is shown (`'none'` hides it entirely, `'all'` always shows it).

- **`menu`** controls when the hamburger button appears. It defaults to `'mobile'`, so the collapsed menu surfaces only on small screens; set it to `'all'` to always expose the menu trigger or `'none'` to suppress it.
- **`nav`** controls when the inline horizontal navigation is shown. It defaults to `'desktop'`, the typical complement to `menu`: links sit inline on wide viewports and fold into the hamburger on narrow ones.

Inside `mds-header` both are written by the header from its own `menu` and `nav` when it loads, replacing the values set on the bar: set them on `mds-header` there.

- **`size`** sets the room above and under the row of the bar, and so its height: the bar is that room twice plus its tallest item. `md`, the default, is 16px (`400`): 68px with controls of size `md` (36px). `sm` is the compact application bar, 12px (`300`): 60px with controls `md`, the hamburger included, at every width. The bar leaves the size of the controls it holds to you: an `mds-input`, `lg` by default (48px), makes a bar `sm` 72px high, so give it `size="md"`. The `scroll-padding-top` that the styles of Magma give the page under an `mds-header` counts the room of both sizes. Unlike `menu` and `nav`, `size` is set on the bar, inside `mds-header` too.


### 2. Examples

Correct and idiomatic ways to use the `<mds-header-bar>` component, ordered from most common to most specialized. The examples assume a working knowledge of the shared component rules in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md).

#### Standard Header Bar with Logo and Navigation

The canonical form. Place branding content in the default slot (left side) and `<mds-button>` elements in the `nav` slot (right side). With the defaults (`menu="mobile"` and `nav="desktop"`) the nav is visible on desktop and the hamburger appears only on mobile.

```html
<mds-header-bar>
  <div class="flex gap-200 items-center">
    <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
    <mds-text typography="h6">Portale Enti</mds-text>
  </div>
  <mds-button slot="nav" variant="dark" tone="outline">Accedi</mds-button>
  <mds-button slot="nav" variant="primary" tone="strong">Registrati</mds-button>
</mds-header-bar>
```

#### Nested Inside `mds-header`

`<mds-header-bar>` is a structural sub-component of [`mds-header`](../../mds-header). Place it inside `<mds-header>` so that the hamburger click is wired to the drawer automatically; the component calls `mds-header.setOpened(true)` on its nearest `mds-header` ancestor.

```html
<mds-header>
  <mds-header-bar>
    <mds-text typography="h6">Gestione Pratiche</mds-text>
    <mds-button slot="nav" variant="dark" tone="text" icon="mi/baseline/person">Account</mds-button>
    <mds-button slot="nav" variant="primary" tone="strong">Nuovo documento</mds-button>
  </mds-header-bar>
  <!-- drawer and other header regions go here -->
</mds-header>
```

#### On the Frame of the Page

The content of the bar stands on the frame of the page. Put the `page-frame` utility on the content of the page, one element, and its edges meet the edges of the content of the bar at every width; write no width or gutter of your own.

```html
<mds-header>
  <mds-header-bar>
    <mds-text typography="h6">Gestione Pratiche</mds-text>
  </mds-header-bar>
</mds-header>
<main class="page-frame">
  <h1 class="text-title-page">Pratiche</h1>
</main>
```

#### A Compact Application Bar

`size="sm"` brings the room above and under the row from 16px to 12px: with controls of size `md` in the row the bar is 60px high at every width, the hamburger included. Give the field of a search `size="md"`, since an `mds-input` is `lg` by default, and a width, since it takes none of its own in the row.

```html
<mds-header>
  <mds-header-bar size="sm">
    <mds-text typography="h6" tag="p">Servizi demografici</mds-text>
    <mds-input
      slot="nav"
      size="md"
      type="search"
      class="w-2xs"
      placeholder="Cerca una pratica"
      aria-label="Cerca una pratica"
    ></mds-input>
    <mds-button slot="nav" variant="primary" tone="strong">Nuova pratica</mds-button>
  </mds-header-bar>
</mds-header>
```

#### Controlling Hamburger Visibility

Use the `menu` prop to decide when the hamburger button is shown (inside `mds-header`, set `menu` and `nav` on `mds-header`: it overwrites the bar's values when it loads). The default `mobile` is correct for most apps. Use `all` when you always want a drawer-style menu regardless of viewport, or `none` to remove the hamburger entirely (e.g. a public marketing bar with no drawer).

```html
<!-- Always show the hamburger (single-column layout, any viewport) -->
<mds-header-bar menu="all">
  <mds-text typography="h6">Area Personale</mds-text>
</mds-header-bar>

<!-- No hamburger at all (branding-only bar) -->
<mds-header-bar menu="none">
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
</mds-header-bar>
```

#### Controlling Inline Navigation Visibility

Use the `nav` prop symmetrically with `menu`. The default `desktop` shows the nav slot only on wide viewports. Set `nav="all"` to always show inline links, `nav="mobile"` to show them only on small screens, or `nav="none"` to suppress the nav region entirely.

```html
<!-- Always show inline nav (no responsive collapsing) -->
<mds-header-bar menu="none" nav="all">
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
  <mds-button slot="nav" variant="dark" tone="text">Chi siamo</mds-button>
  <mds-button slot="nav" variant="dark" tone="text">Servizi</mds-button>
  <mds-button slot="nav" variant="primary" tone="strong">Contatti</mds-button>
</mds-header-bar>
```

#### Listening for the Hamburger Open Event

Listen to `mdsHeaderBarOpen` (bubbles) to react when the user taps the hamburger - for example to track analytics or to open a custom side panel not managed by `mds-header`.

```html
<mds-header-bar id="main-bar">
  <mds-text typography="h6">Applicazione</mds-text>
</mds-header-bar>

<script>
  document.getElementById('main-bar').addEventListener('mdsHeaderBarOpen', () => {
    console.log('menu aperto');
  });
</script>
```

#### Programmatic Open via `setOpened`

To open or close the drawer from external code - for instance after route navigation in a single-page app - call `setOpened` on the surrounding `mds-header`, or on the bar, which hands it to its `mds-header`.

```html
<mds-header id="main-header">
  <mds-header-bar>
    <mds-text typography="h6">Dashboard</mds-text>
  </mds-header-bar>
  <div slot="menu">
    <mds-button label="Pratiche" variant="dark" tone="text"></mds-button>
  </div>
</mds-header>

<script>
  // Close the drawer after the user selects a menu item
  const header = document.getElementById('main-header');
  header.setOpened(false);
</script>
```

#### Styling the Hamburger Icon Color

`mds-header-bar` has no public CSS custom property. Inside an `mds-header`, the hamburger takes the header's public `--mds-header-color`: set it on the header. To color the hamburger of a bar used on its own, set `fill` on its documented `hamburger` part. Use a semantic color role wrapped with `rgb(var(--magma-<role>))` so dark-mode works automatically.

```css
mds-header {
  --mds-header-color: rgb(var(--magma-accent-fg));
}

mds-header-bar::part(hamburger) {
  fill: rgb(var(--magma-accent-fg));
}
```

#### Styling via Shadow Parts

The four documented shadow parts (`content`, `actions`, `nav`, `hamburger`) let you adjust layout without piercing the shadow DOM. Target only these documented parts.

```css
/* Increase the gap between the nav buttons and the hamburger */
mds-header-bar::part(actions) {
  gap: calc(var(--spacing) * 600);
}

/* Visually highlight the hamburger button in a branded theme */
mds-header-bar::part(hamburger) {
  border-radius: var(--magma-radius-md);
  background-color: rgb(var(--magma-accent-surface));
}
```


### 3. Mistakes

Common incorrect uses of `<mds-header-bar>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules (boolean-as-string, shadow piercing, Tailwind color utilities, raw native event listening) live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md) - they apply here too but are not repeated.

#### Do Not Use `mds-header-bar` Standalone Outside `mds-header`

`<mds-header-bar>` is a structural sub-component of [`mds-header`](../../mds-header). Used alone, the hamburger click has no `mds-header` ancestor to call `setOpened` on, so the drawer never opens. Always place it inside `<mds-header>` unless you have fully replaced drawer management with `mdsHeaderBarOpen` listeners.

```html
<!-- INCORRECT -->
<mds-header-bar>
  <mds-text typography="h6">Portale</mds-text>
</mds-header-bar>

<!-- CORRECT -->
<mds-header>
  <mds-header-bar>
    <mds-text typography="h6">Portale</mds-text>
  </mds-header-bar>
</mds-header>
```

#### Do Not Put Navigation Links in the Default Slot

The default slot is the branding region (left side). Navigation actions must go in the `nav` named slot so the component can apply responsive visibility rules and wrap them in the `<nav>` element for landmark semantics.

```html
<!-- INCORRECT -->
<mds-header-bar>
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
  <mds-button variant="dark" tone="text">Servizi</mds-button>
  <mds-button variant="primary" tone="strong">Accedi</mds-button>
</mds-header-bar>

<!-- CORRECT -->
<mds-header-bar>
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
  <mds-button slot="nav" variant="dark" tone="text">Servizi</mds-button>
  <mds-button slot="nav" variant="primary" tone="strong">Accedi</mds-button>
</mds-header-bar>
```

#### Do Not Set Both `menu` and `nav` to `none` Without a Replacement

Setting both to `none` hides all interactive regions and leaves a branding-only bar with no way to navigate, which is rarely the intended result. If the design truly needs a pure branding strip, be explicit about it and confirm it is intentional; otherwise keep at least one region visible.

```html
<!-- INCORRECT (navigation is invisible and unreachable) -->
<mds-header-bar menu="none" nav="none">
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
  <mds-button slot="nav" variant="dark" tone="text">Servizi</mds-button>
</mds-header-bar>

<!-- CORRECT (at least one region stays visible) -->
<mds-header-bar menu="none" nav="all">
  <mds-img src="./logo.svg" alt="Maggioli"></mds-img>
  <mds-button slot="nav" variant="dark" tone="text">Servizi</mds-button>
</mds-header-bar>
```

#### Do Not Shrink the Bar with a Padding of Your Own

The room above and under the row of the bar is its `size`. A padding written on the host or on its `content` part makes a bar the `scroll-padding-top` of the page does not know, so a field reached with Shift+Tab stops at the wrong distance under it; and a compact bar keeps controls of size `md`, while a field `lg` (the default of `mds-input`) makes it 72px high.

```html
<!-- INCORRECT -->
<mds-header-bar style="padding-block: 12px">
  <mds-text typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-input slot="nav" type="search" class="w-2xs" aria-label="Cerca"></mds-input>
</mds-header-bar>

<!-- CORRECT -->
<mds-header-bar size="sm">
  <mds-text typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-input slot="nav" size="md" type="search" class="w-2xs" aria-label="Cerca"></mds-input>
</mds-header-bar>
```

#### Do Not Pierce Shadow DOM to Style the Hamburger or Nav

`mds-header-bar` has no public CSS custom property: the documented customization hooks are the shadow parts `content`, `actions`, `nav`, `hamburger`, and, inside an `mds-header`, the header's public `--mds-header-color`, which colors the hamburger too. Targeting undocumented internal classes couples your code to implementation details that can change at any minor release.

```css
/* INCORRECT */
mds-header-bar >>> .menu {
  fill: red;
}
mds-header-bar::part(icon) {
  fill: blue;
}

/* CORRECT */
mds-header-bar::part(hamburger) {
  background-color: rgb(var(--magma-wash-base));
  fill: rgb(var(--magma-accent-fg));
}
```

#### Do Not Listen to `click` on the Hamburger Instead of `mdsHeaderBarOpen`

A `click` listener on the host fires for every click inside the bar (logo, nav buttons), not only on the hamburger. Use the documented `mdsHeaderBarOpen` event, which bubbles and fires only when the hamburger is pressed.

```html
<!-- INCORRECT -->
<mds-header-bar id="bar">...</mds-header-bar>
<script>
  document.getElementById('bar').addEventListener('click', handleMenu);
</script>

<!-- CORRECT -->
<mds-header-bar id="bar">...</mds-header-bar>
<script>
  document.getElementById('bar').addEventListener('mdsHeaderBarOpen', handleMenu);
</script>
```

#### Do Not Set `menu` or `nav` to an Undocumented String Value

The accepted values for both props are `'all' | 'desktop' | 'mobile' | 'none'`. Strings outside that set are not validated: any value other than `none` shows the region on every viewport, as `all` does, producing unexpected layout.

```html
<!-- INCORRECT -->
<mds-header-bar menu="always" nav="never">...</mds-header-bar>
<mds-header-bar menu="true" nav="false">...</mds-header-bar>

<!-- CORRECT -->
<mds-header-bar menu="all" nav="none">...</mds-header-bar>
```



## Properties

| Property | Attribute | Description                                                                                                                                                                                                                                                                | Type                                       | Default     |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------- |
| `menu`   | `menu`    | Sets the visibility type of the hamburger menu                                                                                                                                                                                                                             | `"all" \| "desktop" \| "mobile" \| "none"` | `'mobile'`  |
| `nav`    | `nav`     | Sets the visibility type of the navigation menu                                                                                                                                                                                                                            | `"all" \| "desktop" \| "mobile" \| "none"` | `'desktop'` |
| `size`   | `size`    | Sets the room above and under the row of the bar: `md` (16px) by default, `sm` (12px) for a compact application bar, 60px high with controls of size `md` in it, the hamburger included. The bar does not change the size of the controls it holds: give them `size="md"`. | `"md" \| "sm"`                             | `'md'`      |


## Events

| Event              | Description                        | Type                |
| ------------------ | ---------------------------------- | ------------------- |
| `mdsHeaderBarOpen` | Emits when the component is opened | `CustomEvent<void>` |


## Methods

### `setOpened(isOpened?: boolean) => Promise<void>`

Opens or closes the menu of the surrounding `mds-header`, as the hamburger does.

#### Parameters

| Name       | Type      | Description                       |
| ---------- | --------- | --------------------------------- |
| `isOpened` | `boolean` | whether the menu should be opened |

#### Returns

Type: `Promise<void>`




## Slots

| Slot    | Description                                                                                                                                          |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
|         | Put contents, like logo and a small description shown on the left of the component. Add `text string`, `HTML elements` or `components` to this slot. |
| `"nav"` | Put the actions shown when the component is on desktop mode. Add `HTML elements` or `components`, it is **recommended** to use `mds-button` element. |


## Shadow Parts

| Part          | Description                                                         |
| ------------- | ------------------------------------------------------------------- |
| `"actions"`   | Selects the element which wraps `nav` and `hamburger` parts         |
| `"content"`   | The row that holds the default slot, on the left, and the `actions` |
| `"hamburger"` | Selects the `hamburger` menu action element                         |
| `"nav"`       | Selects the `nav` element that contains the horizontal menu         |


## CSS Custom Properties

| Name                               | Description                                                                                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--mds-header-bar-hamburger-color` | The color of the hamburger icon used in the header bar; inside an `mds-header` it defaults to the `--mds-header-icon-color` or `--mds-header-color` set on it. |


## Dependencies

### Depends on

- [mds-button](../mds-button)

### Graph
```mermaid
graph TD;
  mds-header-bar --> mds-button
  mds-button --> mds-icon
  mds-button --> mds-spinner
  mds-button --> mds-text
  style mds-header-bar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
