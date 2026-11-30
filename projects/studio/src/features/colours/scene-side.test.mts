import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { h, render } from 'preact'
import { within } from '@testing-library/preact'

import initialConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs'
import { translator } from '../../shared/i18n/i18n.js'
import { SceneSide, paintsLine } from './scene-side.js'
import { paintedBy } from '../../engine/paints.js'
import { sceneStyle } from '../../engine/scene-css.js'
import { createStudio, type StudioState } from '../../state/studio.js'
import { setThemeModes } from '../../state/theme-choices.js'
import { inStudio } from '../../../test/studio.mjs'

// The scene of Colours (the side of the Palette until #1403, the region beside the controls since
// the layout of 2026-11-30): the theme on a page of a product, as wide as its region, painted with
// the preset at every change, what the family paints first (#1308), under its conditions: the
// theme, the mode, more contrast and the width of a phone.
// jsdom does not upgrade the components nor loads the page of the frame: the test dispatches the
// events they emit and reads the markup the scene writes.

const config = initialConfig as unknown as MagmaConfig
const root = document.createElement('div')
document.body.append(root)
// the state the scene is drawn in, with the choices of the person: one per test, kept nowhere
let studio: StudioState
beforeEach(() => {
  localStorage.clear()
  studio = createStudio({ storage: null, api: false })
})
afterEach(() => {
  render(null, root)
})

// what the family paints and the CSS of the scene, solved as Colours solves them on the state
const show = (family: string) => {
  const choices = studio.themeChoices.peek()
  const scene = sceneStyle(config, choices)!
  const painted = paintedBy(family, { config, themes: scene.themes, choices })
  render(
    inStudio(
      studio,
      h(SceneSide, { family, painted, config, themes: scene.themes, choices, scene: scene.css }),
    ),
    root,
  )
}
/** The conditions of the scene: a toolbar over it. */
const conditions = () => within(root).getByRole('toolbar', { name: 'The conditions of the scene' })
/** The select of the theme, the tabs of the mode, a switch by its text. */
const themeSelect = () => conditions().querySelector('mds-input-field[label="Theme"] mds-input-select')!
const modeTabs = () => conditions().querySelector('mds-tab[aria-label="Mode"]')!
const switchOf = (text: string) =>
  [...conditions().querySelectorAll('mds-input-switch')].find((one) => one.textContent?.trim() === text)!
const frame = () =>
  vi.waitFor(() => {
    const found = root.querySelector('iframe')
    if (!found) throw new Error('no frame yet')
    return found
  })

test('the scene shows the page of a product in the theme the family is seen in, its conditions over it', async () => {
  show('tone.neutral')
  expect(root.querySelector('mds-text[tag="h2"]')?.textContent).toBe('Scene')
  const page = await frame()
  expect(page.getAttribute('src')).toBe('scene.html')
  expect(page.getAttribute('title')).toBe('The theme business on a page of a product, light mode')
  expect(themeSelect().getAttribute('value')).toBe('business')
  // the conditions: the theme, the mode, more contrast, the width of a phone
  expect([...modeTabs().querySelectorAll('mds-tab-item')].map((one) => one.getAttribute('value'))).toEqual([
    'light',
    'dark',
  ])
  expect(switchOf('More contrast').hasAttribute('checked')).toBe(false)
  expect(switchOf('Phone width').hasAttribute('checked')).toBe(false)
  // no swap between ramps and theme: the ramps stand in the controls
  expect(root.querySelector('mds-tab-item[value="ramps"]')).toBeNull()

  modeTabs().dispatchEvent(new CustomEvent('mdsTabChange', { detail: { id: 1, value: 'dark' }, bubbles: true }))
  await vi.waitFor(() =>
    expect(root.querySelector('iframe')?.getAttribute('title')).toBe('The theme business on a page of a product, dark mode'),
  )
})

test('the width of a phone caps the scene, which else fills its region', async () => {
  show('tone.neutral')
  const page = await frame()
  expect(page.hasAttribute('data-phone')).toBe(false)
  switchOf('Phone width').dispatchEvent(
    new CustomEvent('mdsInputSwitchChange', { detail: { checked: true }, bubbles: true }),
  )
  await vi.waitFor(() => expect(root.querySelector('iframe')?.hasAttribute('data-phone')).toBe(true))
  await vi.waitFor(() => expect(switchOf('Phone width').hasAttribute('checked')).toBe(true))
})

test('the scene opens on the theme the family backs, else the base one; another theme can be chosen', async () => {
  show('tone.bisque')
  await vi.waitFor(() =>
    expect(root.querySelector('iframe')?.getAttribute('title')).toContain('The theme editorial'),
  )
  themeSelect().dispatchEvent(
    new CustomEvent('mdsInputSelectChange', { detail: { value: 'business', values: ['business'] }, bubbles: true }),
  )
  await vi.waitFor(() =>
    expect(root.querySelector('iframe')?.getAttribute('title')).toContain('The theme business'),
  )
  // bisque is the tint of editorial alone: in business the page is business as it is
  expect(
    within(root).getByText('tone.bisque paints nothing in the theme business: the page shows the theme as it is.'),
  ).not.toBeNull()
  render(null, root)
  show('label.red')
  await vi.waitFor(() =>
    expect(root.querySelector('iframe')?.getAttribute('title')).toContain('The theme business'),
  )
})

test('a theme of one mode is seen in that mode only', async () => {
  setThemeModes(studio, 'bisque', ['dark'])
  show('tone.bisque')
  await vi.waitFor(() =>
    expect(root.querySelector('iframe')?.getAttribute('title')).toBe(
      'The theme editorial on a page of a product, dark mode',
    ),
  )
  const items = [...modeTabs().querySelectorAll('mds-tab-item')]
  expect(items.map((item) => [item.getAttribute('value'), item.hasAttribute('disabled')])).toEqual([
    ['light', true],
    ['dark', false],
  ])
  expect(items[0].getAttribute('title')).toBe('editorial is dark only')
})

test('the scene says what the family paints, and the elements the page puts first', async () => {
  show('status.error')
  // the line over the frame, a paragraph of the scene
  await vi.waitFor(() =>
    expect(
      // jsdom loads no scene: no element of it is marked
      within(root).getByText('error paints the variant error, which no element of the page takes.')
        .getAttribute('tag'),
    ).toBe('p'),
  )
  const painted = (family: string) =>
    paintedBy(family, { config, themes: sceneStyle(config)!.themes })
  const en = translator('en')
  expect(paintsLine(en, 'status.error', painted('status.error'), ['mds-banner', 'mds-input-field', 'mds-banner'])).toBe(
    'error paints the variant error, first in the page: banner and input field.',
  )
  expect(paintsLine(en, 'brand.maggioli', painted('brand.maggioli'), ['mds-button'])).toBe(
    'maggioli paints the variants primary and secondary through variant.primary, first in the page: button.',
  )
  // the neutral variants of a theme are its whole page: the line says the surfaces alone
  expect(paintsLine(en, 'tone.bisque', painted('tone.bisque'), [])).toBe(
    'bisque is the family of the theme editorial, whose surfaces are the whole page.',
  )
  // in Italian the line is put together from whole clauses, its lists joined by "e" (#1336)
  const it = translator('it')
  expect(paintsLine(it, 'brand.maggioli', painted('brand.maggioli'), ['mds-button', 'mds-banner'])).toBe(
    'maggioli dipinge le varianti primary e secondary tramite variant.primary, in testa alla pagina: button e banner.',
  )
  expect(paintsLine(it, 'status.error', painted('status.error'), [])).toBe(
    'error dipinge la variante error, che nessun elemento della pagina usa.',
  )
})

test('a family that paints nothing says so instead of a page that would not move', async () => {
  show('brand.rnd')
  // the text matcher reads the line with its white space collapsed
  await vi.waitFor(() =>
    expect(
      within(root).getByText(
        'brand.rnd paints no component of Magma: no variant of a component takes it, no theme points an accent at it and no theme is drawn from it.',
      ).getAttribute('tag'),
    ).toBe('p'),
  )
  expect(root.querySelector('iframe')).toBeNull()
})
