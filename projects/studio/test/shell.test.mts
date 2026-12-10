import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { h, render } from 'preact'
import { within } from '@testing-library/preact'

import initialConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import blueMark from '@maggioli-design-system/identity/dist/internal/magma-design-system/logo-magma.svg?url'
import whiteMark from '@maggioli-design-system/identity/dist/internal/magma-design-system/logo-magma-white.svg?url'
import { Studio, applyFrame } from '../src/app/shell.js'
import { createStudio, type StudioState } from '../src/state/studio.js'
import { THEME_CHOICES_KEY, setThemeModes, setThemeName } from '../src/state/theme-choices.js'
import { deleteFamily } from '../src/state/palette.js'
import { startStudio } from './studio.mjs'
import { textOf } from './text.mjs'

// The shell of the studio: the bar names the three sections, each page is a link with the
// current one marked (app-shell), and the Theme section shows the theme in its own document.
// jsdom does not upgrade the Magma components: the test reads the markup the shell writes, the
// native elements by their role and name, the Magma ones by their tag and attributes.

// the folder of this file: the URL global of jsdom is no file URL readFileSync takes
const here = dirname(fileURLToPath(import.meta.url))

const root = document.createElement('div')
document.body.append(root)
beforeEach(() => {
  // not served by a command: the studio starts from the configuration it bundles
  vi.stubGlobal('fetch', () => Promise.reject(new Error('no server')))
  localStorage.clear()
})
afterEach(() => {
  render(null, root)
  vi.unstubAllGlobals()
  location.hash = ''
})

/** The studio at an address, on the state given or on one of its own. */
const at = async (hash: string, state?: StudioState) => {
  location.hash = hash
  render(h(Studio, { state }), root)
  await vi.waitFor(() => {
    if (!root.querySelector('mds-header-bar')) throw new Error('no bar yet')
  })
}
// the name of the studio, a link to the introduction
const product = () => within(root).getByRole('link', { name: /^Magma Studio/ })
// the introduction, the main landmark its hero is in, the region its title names
const START_TITLE = 'The theme of your product, readable by everyone'
const startPage = () => within(root).queryByRole('region', { name: START_TITLE })?.closest('main') ?? null
// the bar of the Theme section, a toolbar named after it
const themeBar = () => within(root).getByRole('toolbar', { name: 'Theme' })
// the frames of the Theme section, in the box whose width the preview sets
const scenes = () => [...root.querySelectorAll('[data-width] > iframe')]
const links = (scope: Element | null) =>
  [...(scope?.querySelectorAll('mds-button[href]') ?? [])].map((link) => ({
    text: textOf(link),
    href: link.getAttribute('href'),
    // the page on screen: current on an mds-button (app-shell), aria-current on a native link
    current: link.getAttribute('current') ?? link.getAttribute('aria-current'),
  }))

// The bar (#1402, option A of its renders): the product, the Theme section and the rules, then the
// work, always in view: the changes since the last exit and the exit, saved or downloaded in one
// click, the other formats in the menu of its split button. The stages stand under it.
test('the bar names Groups, the Theme section and the rules, then the changes and the exit', async () => {
  await at('#/behavior/patterns')
  const nav = [...root.querySelectorAll('mds-header-bar > [slot="nav"]')]
  // what stands outside the stages first: Groups (#1403), the Theme section, the rules; then the
  // changes, an icon and the badge of their count, and the exit
  expect(nav.map((one) => [one.localName, textOf(one) || one.id])).toEqual([
    ['mds-button', 'Groups'],
    ['mds-button', 'Theme'],
    ['mds-button', 'Behavior'],
    ['mds-button', 'studio-changes'],
    ['mds-notification', ''],
    ['mds-button-dropdown', 'Download the preset'],
  ])
  // the section that holds the page shown, marked with current="section" (app-shell,
  // current-in-menu), no tone written by hand; no menu of Colors, no Config
  expect(nav.slice(0, 3).map((one) => one.getAttribute('current'))).toEqual([null, null, 'section'])
  expect(nav.slice(0, 3).map((one) => one.getAttribute('tone'))).toEqual(['text', 'text', 'text'])
  expect(nav.some((one) => one.hasAttribute('aria-current'))).toBe(false)
  expect(root.querySelector('#studio-colors, #studio-config')).toBeNull()
  const behavior = [...root.querySelectorAll('mds-dropdown')].find(
    (menu) => String((menu as { target?: string }).target ?? menu.getAttribute('target')) === '#studio-behavior',
  )!
  expect(links(behavior).map(({ text }) => text)).toEqual(['Design language', 'Patterns', 'Blocks'])
  expect(links(behavior).filter(({ current }) => current !== null).map(({ href }) => href)).toEqual(['#/behavior/patterns'])
})

test('the changes of the bar: how many since the last exit, listed by stage, each a link to it', async () => {
  const studio = createStudio({ api: false })
  await at('#/theme', studio)
  // the count is the badge anchored to the icon of the changes, dismissed with none; the name of
  // the icon is its tooltip
  const badge = () => root.querySelector('mds-header-bar > mds-notification')!
  const button = () =>
    badge().hasAttribute('dismissed') ? 'No changes' : `${badge().getAttribute('value')} changes`
  const panel = () =>
    [...root.querySelectorAll('mds-dropdown')].find(
      (menu) => String((menu as { target?: string }).target ?? menu.getAttribute('target')) === '#studio-changes',
    )!
  expect(button()).toBe('No changes')
  expect(badge().getAttribute('target')).toBe('#studio-changes')
  expect(badge().getAttribute('variant')).toBe('info')
  expect(root.querySelector('#studio-changes')?.hasAttribute('label')).toBe(false)
  const tip = [...root.querySelectorAll('mds-tooltip')].find(
    (one) => String((one as { target?: string }).target ?? one.getAttribute('target')) === '#studio-changes',
  )
  expect(tip?.getAttribute('relation')).toBe('label')
  expect(tip?.textContent).toBe('Changes')
  expect(panel().textContent).toContain('No changes since the last exit.')
  // two values of Colours, one of Weights
  studio.config.value = {
    ...studio.config.value,
    smooth: true,
    colorspace: 'OKLCH',
    theme: { ...studio.config.value.theme!, text: { ...studio.config.value.theme!.text, muted: 75 } },
  } as typeof studio.config.value
  await vi.waitFor(() => expect(button()).toBe('3 changes'))
  expect(panel().querySelector('[id="studio-changes-title"]')?.textContent).toBe('3 changes since the last exit')
  expect(links(panel())).toEqual([
    { text: '1. Colors: 2 changes', href: '#/colours', current: null },
    { text: '2. Weights: 1 change', href: '#/weights', current: null },
  ])
  const lines = [...panel().querySelectorAll('mds-text[tag="p"].ps-inset')].map((one) => one.textContent)
  expect(lines).toEqual([
    'the preset: Colorspace: from HSL to OKLCH',
    'the preset: Smooth: from no to yes',
    `text-muted: from ${(initialConfig as { theme: { text: { muted: number } } }).theme.text.muted} to 75`,
  ])
  // the exit brings the count back to none
  const files: string[] = []
  studio.download = (file) => void files.push(file.name)
  root.querySelector('#studio-exit')!.dispatchEvent(new CustomEvent('mdsButtonDropdownClick'))
  await vi.waitFor(() => expect(button()).toBe('No changes'))
  expect(files).toEqual(['magma-design-tokensrc.json'])
})

// The exit (#1402): the preset saved or downloaded by the split button, through the gate; its menu
// the other formats, each with the format of what it hands over in a badge the click goes through;
// what brings a preset in is the opening's; the menu of a narrow window lists them too
test('the exit saves or downloads the preset in one click, the other formats in its menu', async () => {
  await at('#/theme')
  const exit = root.querySelector('#studio-exit')!
  expect((exit as { label?: string }).label ?? exit.getAttribute('label')).toBe('Download the preset')
  // each format a button, the badge of its format right after it
  const items = () =>
    [...exit.querySelectorAll('mds-button')].map((button) => [
      button.getAttribute('label'),
      button.nextElementSibling?.localName === 'mds-badge' ? button.nextElementSibling.getAttribute('label') : null,
    ])
  await vi.waitFor(() => expect(items().length).toBeGreaterThan(0))
  // on its own the studio downloads the preset: the menu does not repeat it
  expect(items()).toEqual([
    ['Download all tokens', 'misc'],
    ['Download Figma tokens', 'DTCG'],
    ['Download CSS tokens', 'css'],
    ['Download GIMP palette', 'gpl'],
    ['Download the CSS of the themes', 'css'],
    ['Copy JSON', null],
  ])
  // the format is part of the name of the action, its badge hidden
  const figma = exit.querySelector('mds-button[data-action="figma"]')!
  expect(figma.getAttribute('aria-label')).toBe('Download Figma tokens, DTCG')
  expect(figma.parentElement?.querySelector('mds-badge')?.getAttribute('aria-hidden')).toBe('true')
  // on its own nothing stands apart: no separator
  expect(exit.querySelectorAll('mds-separator').length).toBe(0)
  // and in the menu of a narrow window, the exit first
  const narrow = within(root).getByRole('navigation', { name: 'Studio' })
  expect([...narrow.querySelectorAll('mds-button[data-action]')].map((one) => one.getAttribute('data-action')))
    .toEqual(['exit', 'zip', 'figma', 'css', 'gimp', 'themes', 'copy'])
  // a download of its menu from the Theme section hands over its file
  const files: string[] = []
  vi.stubGlobal('URL', Object.assign(Object.create(URL), {
    createObjectURL: () => 'blob:tokens',
    revokeObjectURL: () => undefined,
  }))
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, 'click')
    .mockImplementation(function (this: HTMLAnchorElement) {
      files.push(this.download)
    })
  try {
    exit.querySelector<HTMLElement>('mds-button[data-action="css"]')!.click()
    await vi.waitFor(() => expect(files).toEqual(['magma-css.zip']))
    // the CSS of the themes, as a theme file of styles takes it (#1404, Copy CSS of the Themes
    // page until then)
    exit.querySelector<HTMLElement>('mds-button[data-action="themes"]')!.click()
    await vi.waitFor(() => expect(files).toEqual(['magma-css.zip', 'themes.css']))
  } finally {
    click.mockRestore()
    vi.unstubAllGlobals()
  }
})

test('served by a command that takes saves, the exit saves the preset and its menu downloads it', async () => {
  const studio = createStudio({ api: false })
  studio.served.value = { path: '/project/.magma-design-tokensrc.json', readOnly: null }
  await at('#/theme', studio)
  const exit = root.querySelector('#studio-exit')!
  expect((exit as { label?: string }).label ?? exit.getAttribute('label')).toBe('Save the preset')
  expect(exit.getAttribute('icon')).toBe('mi/baseline/save')
  expect([...exit.querySelectorAll('mds-button[data-action]')].map((one) => one.getAttribute('data-action')))
    .toEqual(['config', 'zip', 'figma', 'css', 'gimp', 'themes', 'copy', 'build'])
})

// The widths of the studio (docs/agents/patterns/widths.md): a page of the work is the case
// `workspace`, the bar following the window with the page; the introduction the case `page`, the
// bar in the column of the page (style.css)
test('the bar follows the window on a page of the work, the column of the page on the introduction', async () => {
  const shell = () => root.querySelector('.studio')
  await at('#/colours')
  expect(shell()?.getAttribute('data-box')).toBe('workspace')
  // the sheet takes the frame of the page away from the workspace alone, never from :root
  const sheet = readFileSync(join(here, '../src/style.css'), 'utf8')
  expect(sheet).toMatch(/\.studio\[data-box='workspace'\] \{\s*--magma-width-page: none;/)
  expect(sheet).not.toMatch(/^:root[^{]*\{[^}]*--magma-width-page:/m)
  location.hash = '#/introduction'
  await vi.waitFor(() => expect(shell()?.getAttribute('data-box')).toBe('page'))
  location.hash = '#/theme'
  await vi.waitFor(() => expect(shell()?.getAttribute('data-box')).toBe('workspace'))
})

// The introduction comes before the stages (features/introduction/, the Start page until #1402):
// a start with no address opens it, the name of the studio links back to it, and its main action
// leads out: with no draft, Magma's preset opened on Colours (starts.tsx, #1649)
test('a start with no address opens the introduction, which the name of the studio links to', async () => {
  await at('')
  await vi.waitFor(() => expect(location.hash).toBe('#/introduction'))
  const start = startPage()
  expect(start?.querySelector('mds-text[tag="h1"]')?.textContent?.trim()).toBe(START_TITLE)
  expect(product().getAttribute('href')).toBe('#/introduction')
  // no section of the bar is the one on screen
  const nav = [...root.querySelectorAll('mds-header-bar > mds-button[slot="nav"]')]
  expect(nav.map((one) => one.getAttribute('tone'))).toEqual(['text', 'text', 'text', 'text'])
  expect(nav.some((one) => one.hasAttribute('current'))).toBe(false)
  // its main action: with no draft, Magma's preset, opened on Colours
  const action = [...(start?.querySelectorAll<HTMLElement>('mds-button') ?? [])].find(
    (one) => textOf(one) === "Open Magma's preset",
  )
  action?.click()
  await vi.waitFor(() => expect(location.hash).toBe('#/colours'))
})

test('the Theme section shows the theme in a document of its own, its controls in a bar over it', async () => {
  await at('#/theme')
  const bar = await vi.waitFor(themeBar)
  expect(scenes().map((frame) => frame.getAttribute('src'))).toEqual(['scene.html'])
  // nothing over the frames: what the theme is checked under opens from the bar at the bottom too.
  // The box of the frames is the first of the section that holds the bar
  const frames = scenes()[0].parentElement!
  expect(frames.parentElement).toBe(bar.parentElement)
  expect(frames.parentElement?.firstElementChild).toBe(frames)
  // the themes of the configuration, once it is loaded: porcelain is one, though Magma ships none
  // by that name
  await vi.waitFor(() => {
    const options = [...themeBar().querySelectorAll('mds-input-select option')]
    expect(options.map((option) => option.getAttribute('value'))).toEqual(['business', 'porcelain', 'editorial'])
  })
  // only the axes with something to set: the others wait for their panel, out of sight (#696);
  // then the ruler of the preview
  const buttons = [...bar.querySelectorAll('mds-button')]
  expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(['Preferences of the person', 'Preview'])
  expect(buttons.map((button) => button.getAttribute('icon'))).toEqual(['mi/baseline/accessibility', 'mi/outline/straighten'])
  expect(buttons.some((button) => button.hasAttribute('disabled'))).toBe(false)
})

test('an axis opens its controls in a dropdown from its button, and says which one is open', async () => {
  await at('#/theme')
  const button = await vi.waitFor(() => {
    const found = themeBar().querySelector('mds-button[aria-label="Preferences of the person"]')
    if (!found) throw new Error('no bar yet')
    return found
  })
  // the dropdown is not inside the bar, a toolbar of controls, and anchors to the button
  const dropdown = root.querySelector(`mds-dropdown[target="#${button.id}"]`)!
  expect(dropdown).not.toBeNull()
  expect(dropdown.closest('[role="toolbar"]')).toBeNull()
  expect(dropdown.getAttribute('placement')).toBe('top')
  // a panel of controls, not a menu: mds-dropdown leaves its contents alone; its title names it
  expect(dropdown.getAttribute('role')).toBe('group')
  const title = dropdown.querySelector(`#${dropdown.getAttribute('aria-labelledby')}`)!
  expect(title.textContent).toBe('Accessibility')
  expect(title.nextElementSibling?.tagName).toBe('MDS-SEPARATOR')
  // the mode and the contrast first, the words of mds-pref-mode and mds-pref-contrast
  expect([...dropdown.querySelectorAll('mds-input-select, mds-tab')].map((one) => one.getAttribute('aria-label')))
    .toEqual(['Mode', 'Contrast', 'Animations', 'Consumption'])

  dropdown.dispatchEvent(new CustomEvent('mdsDropdownVisible', { bubbles: true }))
  await vi.waitFor(() => expect(button.getAttribute('tone')).toBe('strong'))
  dropdown.dispatchEvent(new CustomEvent('mdsDropdownHide', { bubbles: true }))
  await vi.waitFor(() => expect(button.getAttribute('tone')).toBe('text'))

  // a choice is the state of the studio: the panel says it, every frame receives it
  const animations = dropdown.querySelector('mds-tab[aria-label="Animations"]')!
  animations.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 0, value: 'reduce' }, bubbles: true }))
  await vi.waitFor(() => expect(animations.previousElementSibling?.textContent).toBe('Animations Disabled'))
  expect(animations.querySelector('mds-tab-item[value="reduce"]')?.hasAttribute('selected')).toBe(true)
})

test('a theme of one mode is seen in that mode only, the other modes of the preferences off', async () => {
  const studio = startStudio()
  setThemeModes(studio, 'neutral', ['dark'])
  await at('#/theme', studio)
  // the base theme, business, locked to dark on the Themes page
  await vi.waitFor(() => {
    expect(scenes().map((frame) => frame.getAttribute('title'))).toEqual(['The theme on a page of a product, dark mode'])
  })
  const modes = root.querySelector('mds-dropdown[target="#studio-axis-preferences"] mds-tab[aria-label="Mode"]')!
  expect(modes.previousElementSibling?.textContent).toBe('Mode Dark')
  const items = [...modes.querySelectorAll('mds-tab-item')]
  expect(items.map((item) => [item.getAttribute('value'), item.hasAttribute('disabled'), item.hasAttribute('selected')]))
    .toEqual([['light', true, false], ['dark', false, true], ['both', true, false]])
  // the reason is the title of a mode off, the word of the mode the title of the others
  expect(items.map((item) => item.getAttribute('title')))
    .toEqual(['Business is dark only', 'Dark', 'Business is dark only'])
})

test('an address that names a theme and a mode opens the section on them, and follows the choices made there', async () => {
  await at('#/theme/editorial/dark')
  const select = await vi.waitFor(() => {
    const found = themeBar().querySelector('mds-input-select')
    expect(found?.getAttribute('value')).toBe('editorial')
    return found!
  })
  // the mode is a preference of the person, in the dropdown of the preferences
  const modes = root.querySelector('mds-dropdown[target="#studio-axis-preferences"] mds-tab[aria-label="Mode"]')!
  expect([...modes.querySelectorAll('mds-tab-item')].map((item) => item.hasAttribute('selected')))
    .toEqual([false, true, false])
  expect(scenes().map((frame) => frame.getAttribute('title')))
    .toEqual(['The theme on a page of a product, dark mode'])

  // a choice made in the section goes into the address in place: no page to go back to
  const entries = history.length
  modes.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 2, value: 'both' }, bubbles: true }))
  await vi.waitFor(() => expect(location.hash).toBe('#/theme/editorial/both'))
  // porcelain, a theme of the configuration only: in the select once the configuration is loaded
  await vi.waitFor(() => expect(select.querySelector('option[value="porcelain"]')).not.toBeNull())
  select.dispatchEvent(new CustomEvent('mdsInputSelectChange', { detail: { value: 'porcelain' }, bubbles: true }))
  await vi.waitFor(() => expect(location.hash).toBe('#/theme/porcelain/both'))
  expect(history.length).toBe(entries)
})

test('the choices of the Themes page outlive a reload', async () => {
  setThemeName(startStudio(), 'porcelain', 'cold-desk')
  expect(JSON.parse(localStorage.getItem(THEME_CHOICES_KEY)!).names).toEqual({ porcelain: 'cold-desk' })
  // the studio of the next visit reads them back
  expect(createStudio().themeChoices.value.names).toEqual({ porcelain: 'cold-desk' })
})

// The theme and the mode of the section are those of its address (#1400): a choice writes the
// address in place, and the address the section wrote while it opened never takes it back (seen in
// CI on #1559, where a choice made at once was undone by the echo of the first address)
test('a choice made as the section opens stays: the address it writes follows it', async () => {
  location.hash = '#/theme'
  render(h(Studio, null), root)
  // at once, before the section has written its first address
  const modes = root.querySelector('mds-dropdown[target="#studio-axis-preferences"] mds-tab[aria-label="Mode"]')!
  modes.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 2, value: 'both' }, bubbles: true }))
  await vi.waitFor(() => expect(location.hash).toBe('#/theme/business/both'))
  // every effect of the opening has run: the choice is still there
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(location.hash).toBe('#/theme/business/both')
  expect(scenes()).toHaveLength(2)
})

test('the preferences set the mode and the contrast: both modes are two frames', async () => {
  await at('#/theme')
  const dropdown = await vi.waitFor(() => {
    const found = root.querySelector('mds-dropdown[target="#studio-axis-preferences"]')
    if (!found) throw new Error('no bar yet')
    return found
  })
  const modes = dropdown.querySelector('mds-tab[aria-label="Mode"]')!
  expect([...modes.querySelectorAll('mds-tab-item')].map((item) => [item.getAttribute('value'), item.getAttribute('icon')]))
    .toEqual([['light', 'mi/baseline/light-mode'], ['dark', 'mi/baseline/dark-mode'], ['both', 'mi/baseline/compare']])
  modes.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 2, value: 'both' }, bubbles: true }))
  await vi.waitFor(() => expect(scenes()).toHaveLength(2))
  expect(scenes().map((frame) => frame.getAttribute('title')))
    .toEqual(['The theme on a page of a product, light mode', 'The theme on a page of a product, dark mode'])
  expect(modes.previousElementSibling?.textContent).toBe('Mode Light and dark')

  const contrast = dropdown.querySelector('mds-tab[aria-label="Contrast"]')!
  expect(contrast.previousElementSibling?.textContent).toBe('Contrast Default')
  contrast.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 0, value: 'more' }, bubbles: true }))
  await vi.waitFor(() => expect(contrast.previousElementSibling?.textContent).toBe('Contrast More'))
  expect(contrast.querySelector('mds-tab-item[value="more"]')?.hasAttribute('selected')).toBe(true)
})

test('the ruler opens the preview: the view the frame shows, its width a breakpoint', async () => {
  await at('#/theme')
  const button = await vi.waitFor(() => {
    const found = themeBar().querySelector('mds-button[aria-label="Preview"]')
    if (!found) throw new Error('no bar yet')
    return found
  })
  // a panel of controls above the bar, out of it, named by its title, as the one of an axis
  const dropdown = root.querySelector(`mds-dropdown[target="#${button.id}"]`)!
  expect(dropdown.closest('[role="toolbar"]')).toBeNull()
  expect([dropdown.getAttribute('placement'), dropdown.getAttribute('role')]).toEqual(['top', 'group'])
  const title = dropdown.querySelector(`#${dropdown.getAttribute('aria-labelledby')}`)!
  expect(title.textContent).toBe('Preview')
  expect(title.nextElementSibling?.tagName).toBe('MDS-SEPARATOR')
  dropdown.dispatchEvent(new CustomEvent('mdsDropdownVisible', { bubbles: true }))
  await vi.waitFor(() => expect(button.getAttribute('tone')).toBe('strong'))
  dropdown.dispatchEvent(new CustomEvent('mdsDropdownHide', { bubbles: true }))
  await vi.waitFor(() => expect(button.getAttribute('tone')).toBe('text'))

  // the view: its name beside the page it opens
  const views = dropdown.querySelector('mds-tab[aria-label="View"]')!
  expect([...views.querySelectorAll('mds-tab-item')].map((item) => item.getAttribute('label')))
    .toEqual(['Scenes', 'Groups'])
  views.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 1, value: 'groups' }, bubbles: true }))
  await vi.waitFor(() => expect(scenes()[0]?.getAttribute('src')).toBe('groups.html'))
  expect(views.previousElementSibling?.textContent).toBe('View The theme on every component')
  views.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 0, value: 'scenes' }, bubbles: true }))
  await vi.waitFor(() => expect(scenes()[0]?.getAttribute('src')).toBe('scene.html'))

  // the width: the room of the section, or a breakpoint of Magma
  const width = dropdown.querySelector('mds-tab[aria-label="Width"]')!
  expect([...width.querySelectorAll('mds-tab-item')].map((item) => item.getAttribute('value')))
    .toEqual(['full', 'desktop', 'tablet', 'mobile'])
  expect(width.previousElementSibling?.textContent).toBe('Width Full width')
  width.dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 2, value: 'tablet' }, bubbles: true }))
  await vi.waitFor(() => expect(scenes()[0]?.parentElement?.getAttribute('data-width')).toBe('tablet'))
})

test('the bar says the version of the Magma the studio runs on, under its name', async () => {
  const meta = Object.assign(document.createElement('meta'), { name: 'magma-version', content: '2.11.0' })
  document.head.append(meta)
  try {
    await at('#/colours')
    // the lines of the name of the studio: its name, then the version
    const [name, version] = [...product().querySelectorAll('mds-text')]
    expect(name.textContent?.trim()).toBe('Magma Studio')
    expect(version.getAttribute('typography')).toBe('label')
    expect(version.textContent).toBe('for Magma v2.11.0')
  } finally {
    meta.remove()
  }
  // served without vendor.ts (a test, a page of its own): no version rather than a wrong one
  render(null, root)
  await at('#/colours')
  expect([...product().querySelectorAll('mds-text')].map((one) => one.textContent?.trim())).toEqual(['Magma Studio'])
})

// the blue mark is almost invisible on the bar of the dark mode: there it is the white one of
// identity, as the favicon and the docs site show it (the cases of the mode: dark-mode.test.mts)
test('the mark of the bar is the white one of identity in the dark mode, at once', async () => {
  const html = document.documentElement
  html.setAttribute('data-magma-pref', '')
  html.classList.add('pref-mode-dark')
  try {
    await at('#/introduction')
    const mark = () => root.querySelector('mds-header-bar img')!.getAttribute('src')
    expect(mark()).toBe(whiteMark)
    html.classList.replace('pref-mode-dark', 'pref-mode-light')
    await vi.waitFor(() => expect(mark()).toBe(blueMark))
  } finally {
    html.classList.remove('pref-mode-dark', 'pref-mode-light')
    html.removeAttribute('data-magma-pref')
  }
})

// #1336: the menu of the bar, at every width, holds the preferences of the person: the language
// first, then the mode, the contrast and the animations; on a narrow window the sections before them
test('the menu of the bar holds the preferences of the person, at every width', async () => {
  await at('#/introduction')
  expect(root.querySelector('mds-header')?.getAttribute('menu')).toBe('all')
  // the menu of the bar: the sections, a navigation, then the preferences, a group named by its title
  const menu = root.querySelector<HTMLElement>('mds-header > [slot="menu"]')!
  const sections = within(menu).getByRole('navigation', { name: 'Studio' })
  const preferences = within(menu).getByRole('group', { name: 'Preferences' })
  expect([...menu.children]).toEqual([sections, preferences])
  const prefs = preferences.querySelector('mds-pref')!
  // the studio follows the language at once: no reload to ask for
  expect(prefs.hasAttribute('live-language')).toBe(true)
  expect([...prefs.children].map((one) => one.localName)).toEqual([
    'mds-pref-language', 'mds-pref-mode', 'mds-pref-contrast', 'mds-pref-animation',
  ])
  expect([...prefs.querySelectorAll('mds-pref-language-item')].map((one) => one.getAttribute('code'))).toEqual(['it', 'en'])
})

test('the sections and the exit leave the bar for the menu under the desktop breakpoint of Magma', async () => {
  // a media query reads no custom property: the width of style.css is screen.desktop.min
  const desktop = JSON.parse(readFileSync(join(here, '../../design-tokens/tokens/screen/default.json'), 'utf8'))
    .screen.desktop.min.value
  const css = readFileSync(join(here, '../src/style.css'), 'utf8')
  expect(css).toMatch(new RegExp(`@media \\(width < ${desktop}\\) \\{\\s*\\.studio-bar-wide \\{\\s*display: none;`))
  expect(css).toMatch(new RegExp(`@media \\(width >= ${desktop}\\) \\{\\s*\\.studio-menu-nav \\{\\s*display: none;`))
  // the name of the studio keeps its width: it no longer wraps one letter per line (#1650)
  expect(css).toMatch(/\.studio-product \{[^}]*min-inline-size: max-content;/)
  // the nav of the bar shows at every width; what folds is the sections and the exit, while the
  // changes stay in view down to a phone
  await at('#/colours')
  expect(root.querySelector('mds-header')?.getAttribute('nav')).toBe('all')
  const wide = [...root.querySelectorAll('mds-header-bar > [slot="nav"]')].filter((one) =>
    one.classList.contains('studio-bar-wide'),
  )
  expect(wide.map((one) => one.id || textOf(one))).toEqual(['Groups', 'Theme', 'studio-behavior', 'studio-exit'])
})

test('the studio follows the language of <html lang> at once', async () => {
  document.documentElement.lang = 'it'
  try {
    await at('#/introduction')
    const nav = () => [
      ...[...root.querySelectorAll('mds-header-bar > mds-button[slot="nav"][label]')].map((one) => textOf(one)),
      root.querySelector('mds-tooltip[relation="label"]')?.textContent,
    ]
    expect(nav()).toEqual(['Gruppi', 'Tema', 'Regole', 'Modifiche'])
    document.documentElement.lang = 'en'
    await vi.waitFor(() => expect(nav()).toEqual(['Groups', 'Theme', 'Behavior', 'Changes']))
  } finally {
    document.documentElement.lang = ''
  }
})

// moved from the tests of scene-css (#1399): applyFrame is the shell's and needs a document
test('a frame follows the theme, the mode and the contrast it is given, not those the person stored', () => {
  const scene = document.implementation.createHTMLDocument('scene')
  // what mds-pref-mode and mds-pref-contrast write from a stored choice
  scene.documentElement.classList.add('pref-mode-system', 'pref-contrast-more')
  applyFrame(scene, { theme: 'editorial', scheme: 'dark', contrast: false, css: 'a {}' })
  const html = scene.documentElement
  expect(html.getAttribute('data-theme-name')).toBe('editorial')
  expect(html.hasAttribute('data-magma-pref')).toBe(true)
  expect([...html.classList].sort()).toEqual(['pref-contrast-no-preference', 'pref-mode-dark', 'pref-theme-scheme-all'])
  expect(scene.querySelectorAll('style#studio-configuration')).toHaveLength(1)

  applyFrame(scene, { theme: 'business', scheme: 'light', contrast: true, css: 'b {}' })
  expect([...html.classList].sort()).toEqual(['pref-contrast-more', 'pref-mode-light', 'pref-theme-scheme-all'])
  expect(scene.querySelectorAll('style#studio-configuration')).toHaveLength(1)
  expect(scene.getElementById('studio-configuration')?.textContent).toBe('b {}')

  // no configuration yet: the frame shows the installed Magma alone
  applyFrame(scene, { theme: 'business', scheme: 'light', contrast: false })
  expect(scene.getElementById('studio-configuration')).toBeNull()
})

// The opening (#1402): its page at its address; a preset opened over work with changes says so in a
// toast with Undo, which brings the work back as it stood (confirm-action, act-then-undo)
// the address of the opening opens the starts of the introduction, which took its place (#1649)
test('a start opens a preset and leads to Colours; over work with changes a toast offers Undo', async () => {
  const studio = createStudio({ api: false })
  await at('#/opening', studio)
  await vi.waitFor(() => expect(location.hash).toBe('#/introduction/starts'))
  expect(root.querySelector('#intro-starts mds-text[tag="h2"]')?.textContent).toBe('Choose where to start')
  studio.config.value = { ...studio.config.value, smooth: true } as typeof studio.config.value
  const start = await vi.waitFor(() => {
    const found = [...root.querySelectorAll<HTMLElement>('mds-button')].find((one) => textOf(one) === 'Start from editorial')
    if (!found) throw new Error('no start yet')
    return found
  })
  start.click()
  await vi.waitFor(() => expect(location.hash).toBe('#/colours'))
  expect(studio.selectedName.value).toBe('tone.myeditorial')
  // the toast, on the body, in the region of the toasts
  const toast = await vi.waitFor(() => {
    const found = document.querySelector('mds-toast-region > mds-toast')
    if (!found) throw new Error('no toast yet')
    return found
  })
  expect([toast.getAttribute('duration'), toast.hasAttribute('dismissible')]).toEqual(['0', true])
  expect(toast.textContent).toBe('You opened a theme of yours from editorial.')
  toast.querySelector<HTMLElement>('mds-button[slot="action"]')!.click()
  await vi.waitFor(() => expect(document.querySelector('mds-toast-region > mds-toast')).toBeNull())
  expect(studio.config.value.smooth).toBe(true)
  expect(studio.config.value.colors.some(({ name }) => name === 'tone.myeditorial')).toBe(false)
})

// ---- #1403: what the shell took from the head of the pages of Colors ----

test('a family deleted asks nothing and is undone from a toast of the shell', async () => {
  const state = startStudio()
  await at('#/colours', state)
  deleteFamily(state, 'label.red')
  const toast = await vi.waitFor(() => {
    const found = document.body.querySelector('mds-toast[data-undo]')
    if (!found) throw new Error('no toast yet')
    return found
  })
  expect(toast.textContent).toContain('label.red deleted.')
  expect([toast.getAttribute('duration'), toast.hasAttribute('dismissible')]).toEqual(['0', true])
  toast.querySelector<HTMLElement>('mds-button[label="Undo"]')!.click()
  await vi.waitFor(() => expect(state.config.value.colors.some((one) => one.name === 'label.red')).toBe(true))
  await vi.waitFor(() => expect(document.body.querySelector('mds-toast[data-undo]')).toBeNull())
})

test('what keeps the preset from loading stands over every page, a stage or not', async () => {
  const state = startStudio()
  state.notice.value = { text: 'the file is broken', plain: true }
  for (const hash of ['#/colours', '#/exceptions', '#/theme', '#/opening']) {
    await at(hash, state)
    const banner = root.querySelector('mds-banner[variant="error"]')
    expect(banner?.textContent, hash).toBe('the file is broken')
    render(null, root)
  }
})

test('the page of the work is the stage or the page beside one last opened, which the draft keeps', async () => {
  const state = startStudio()
  await at('#/colours', state)
  await vi.waitFor(() => expect(state.workPlace.value).toBe('#/colours'))
  location.hash = '#/colours/scale/wcag3/tone'
  await vi.waitFor(() => expect(state.workPlace.value).toBe('#/colours/scale/wcag3/tone'))
  // a page outside the flow leaves it where it was
  location.hash = '#/theme'
  await vi.waitFor(() => expect(root.querySelector('mds-toolbar, [role="toolbar"]')).not.toBeNull())
  expect(state.workPlace.value).toBe('#/colours/scale/wcag3/tone')
})
