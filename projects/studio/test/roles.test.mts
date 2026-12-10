// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { h, render } from 'preact'
import { act } from 'preact/test-utils'
import initialConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs'
import { LangProvider } from '../src/i18n.js'
import { RolesPreview } from '../src/roles-page.js'
import { resetThemeChoices, themeChoices } from '../src/theme-choices.js'
import {
  GROUNDS,
  ROLES,
  alphasOf,
  lightness,
  measureCell,
  measureLine,
  measurePage,
  over,
  parseColor,
  ratio,
  rolesMarkup,
  type Rgba,
} from '../src/roles.js'

// The page Band and track (#1472): a preview per transparent role, its components on the page, a
// card, a well and a coloured fill, in a frame per mode, with the distance and the ratio under
// each. jsdom loads no page in a frame and upgrades no mds-*: the test gives each frame the <main>
// of roles.html, fires its load, and reads what the page writes there.

const en = (text: string, values: Record<string, string | number> = {}) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))

test('a computed colour is read back in sRGB, the mix of oklab with its alpha too', () => {
  expect(parseColor('rgb(242, 242, 242)')).toEqual([242, 242, 242, 1])
  expect(parseColor('rgba(5, 5, 5, 0.0451)')).toEqual([5, 5, 5, 0.0451])
  expect(parseColor('color(srgb 1 0.5 0 / 0.5)')).toEqual([255, 127.5, 0, 0.5])
  // what Chromium computes for color-mix(in oklab, #050505 4.51%, transparent)
  const ink = parseColor('oklab(0.114918 0.00000522286 0.00000230223 / 0.0451)')!
  expect(ink.slice(0, 3).map(Math.round)).toEqual([5, 5, 5])
  expect(ink[3]).toBe(0.0451)
  expect(parseColor('transparent')).toBeNull()
  expect(parseColor(undefined)).toBeNull()
})

test('a part is laid over its ground, and the selected option over the band', () => {
  const page: Rgba = [242, 242, 242, 1]
  expect(over([0, 0, 0, 0.5], [255, 255, 255, 1]).map(Math.round)).toEqual([128, 128, 128, 1])
  const [band, selected] = measureCell(page, [
    { label: 'band', color: [5, 5, 5, 0.0451] },
    { label: 'selected', color: [255, 255, 255, 1], on: 'band' },
  ])
  // the band of the board of the tracks, on the page in light: about 3.2 below it, 1.1:1 (the
  // decided 3.3 was solved through an 8-bit canvas, design-tokens test/transparent.test.mts)
  expect(band.distance).toBeCloseTo(-3.2, 1)
  expect(band.ratio).toBeCloseTo(1.1, 1)
  // the white chip is measured against the band it lies on, not against the page
  expect(selected.on).toBe('band')
  expect(selected.distance).toBeGreaterThan(-band.distance)
  expect(measureCell(page, [{ label: 'track', color: null }])).toEqual([])
  expect(lightness([255, 255, 255, 1])).toBeCloseTo(100, 1)
  expect(ratio([0, 0, 0, 1], [255, 255, 255, 1])).toBeCloseTo(21, 1)
  expect(measureLine([band, selected], en)).toBe('band -3.2 (1.10:1) · selected +7.1 (1.23:1 on the band)')
})

test('each role draws its components on the four grounds', () => {
  expect(GROUNDS.map((ground) => ground.background)).toEqual([
    'var(--magma-surface-default)',
    'var(--magma-surface-raised)',
    'var(--magma-surface-sunken)',
    'var(--magma-info-wash-base)',
  ])
  const page = document.implementation.createHTMLDocument('')
  page.body.innerHTML = rolesMarkup('band', en)
  expect(page.querySelectorAll('.roles-cell')).toHaveLength(ROLES.band.rows.length * GROUNDS.length)
  for (const tag of ['mds-tab', 'mds-filter', 'mds-paginator'])
    expect(page.querySelectorAll(`.roles-slot > ${tag}`), tag).toHaveLength(GROUNDS.length)
  page.body.innerHTML = rolesMarkup('track', en)
  for (const tag of ['mds-progress', 'mds-input-range', 'mds-radial-progress', 'mds-stepper-bar'])
    expect(page.querySelectorAll(`.roles-slot > ${tag}`), tag).toHaveLength(GROUNDS.length)
  // the alphas the layer declares, as the page says them
  expect(alphasOf('band')).toEqual({ light: 4.51, dark: 3.33, selected: 8.82 })
  expect(alphasOf('track')).toEqual({ light: 10.39, dark: 8.04 })
})

test('the measure of a cell is written under it', () => {
  // a document with a window, as the frame of the page has
  const frame = document.createElement('iframe')
  document.body.append(frame)
  const page = frame.contentDocument!
  page.body.innerHTML = rolesMarkup('band', en)
  const cell = page.querySelector<HTMLElement>('.roles-cell[data-row="paginator"][data-ground="page"]')!
  cell.style.backgroundColor = 'rgb(242, 242, 242)'
  const paginator = cell.querySelector('mds-paginator')!
  const pages = page.createElement('div')
  pages.className = 'pages'
  pages.style.backgroundColor = 'rgba(5, 5, 5, 0.0451)'
  paginator.attachShadow({ mode: 'open' }).append(pages)
  const measures = measurePage(page, 'band', en)
  expect(measures['paginator/page'].map(({ label }) => label)).toEqual(['band'])
  expect(cell.querySelector('.roles-measure')!.textContent).toBe('band -3.2 (1.10:1)')
  frame.remove()
})

const root = document.createElement('div')
document.body.append(root)
afterEach(() => {
  act(() => render(null, root))
  resetThemeChoices()
})

const emit = (element: Element, type: string, detail?: unknown) =>
  act(() => {
    element.dispatchEvent(new CustomEvent(type, { detail, bubbles: true }))
  })

/** The frames of the page, given the <main> of roles.html and loaded. */
const loaded = () => {
  const frames = [...root.querySelectorAll<HTMLIFrameElement>('iframe.roles-frame')]
  for (const frame of frames) {
    const page = frame.contentDocument!
    // jsdom loads nothing in the frame: the head and the body roles.html has
    if (!page.documentElement) page.append(page.createElement('html'))
    if (!page.head) page.documentElement.append(page.createElement('head'))
    if (!page.body) page.documentElement.append(page.createElement('body'))
    if (!page.getElementById('roles')) {
      const main = page.createElement('main')
      main.id = 'roles'
      page.body.append(main)
    }
    act(() => {
      frame.dispatchEvent(new Event('load'))
    })
  }
  return frames
}

test('the page shows a role in both modes, the ranges of its category, and the wash it sets reaches the frames', () => {
  act(() =>
    render(h(LangProvider, { value: 'en' }, h(RolesPreview, { config: initialConfig as unknown as MagmaConfig })), root),
  )
  const frames = loaded()
  expect(frames.map((frame) => frame.getAttribute('title'))).toEqual([
    'Band on its grounds, light mode',
    'Band on its grounds, dark mode',
  ])
  const html = (index: number) => frames[index].contentDocument!.documentElement
  const css = (index: number) => frames[index].contentDocument!.getElementById('studio-configuration')!.textContent!
  expect(html(0).classList.contains('pref-mode-light')).toBe(true)
  expect(html(1).classList.contains('pref-mode-dark')).toBe(true)
  for (const index of [0, 1]) {
    expect(html(index).querySelectorAll('#roles .roles-slot > mds-tab')).toHaveLength(GROUNDS.length)
    expect(css(index)).not.toContain('the wash of')
  }
  expect(root.querySelector('.roles-about')!.textContent).toContain('4.51%')

  // the intensity of the theme, then the roles of the category: the band and the selected option,
  // each a row with a range per mode, as the levels of Semantic surface
  const wash = (id: string, mode: string) =>
    root.querySelector<HTMLElement>(`.roles-wash[data-wash="${id}"][data-mode="${mode}"]`)!
  const rangeOf = (id: string, mode: string) => wash(id, mode).querySelector('mds-input-range')!
  expect([...root.querySelectorAll('.roles-wash-head')].map((head) => head.textContent)).toEqual([
    'Light',
    'Dark',
    'Light',
    'Dark',
  ])
  expect(wash('intensity', 'light').closest('.roles-category')).toBeNull()
  expect([...root.querySelectorAll<HTMLElement>('.roles-category .roles-wash-name')].map((one) => one.dataset.wash)).toEqual([
    'band',
    'band-selected',
  ])
  // the selected option has no alpha in light: the white chip
  expect(wash('band-selected', 'light')).toBeNull()
  expect(root.querySelector('.roles-wash-none[data-wash="band-selected"][data-mode="light"]')!.textContent).toBe(
    'The white chip of surface-overlay: no alpha in this mode.',
  )
  // each range stops where the gate fails the text on the band in its mode, and says which pair
  const max = Number(rangeOf('band', 'light').getAttribute('max'))
  expect(max).toBeGreaterThanOrEqual(1.25)
  expect(max).toBeLessThan(1.3)
  expect(wash('band', 'light').querySelector('.roles-bound')!.textContent).toMatch(
    /^Up to ×1\.2\d: beyond it, text-muted on band@default in light falls to Lc 7\d\.\d, under 75\.$/,
  )
  expect(rangeOf('band', 'dark').getAttribute('max')).toBe('2')
  expect(wash('band', 'light').querySelector('.roles-properties')!.textContent).toBe('--magma-band-alpha: 4.51%')
  expect(wash('band', 'dark').querySelector('.roles-properties')!.textContent).toBe('--magma-band-alpha: 3.33%')
  expect(wash('band-selected', 'dark').querySelector('.roles-properties')!.textContent).toBe(
    '--magma-band-selected-alpha: 8.82%',
  )

  // a multiplier is a choice of the theme in its mode: the export writes it, the frames paint it,
  // and dark keeps its own value
  emit(rangeOf('band', 'light'), 'mdsInputRangeChange', 1.1)
  expect(themeChoices().wash).toEqual({ neutral: { light: { roles: { band: 1.1 } } } })
  expect(wash('band', 'light').querySelector('.roles-wash-value')!.textContent).toBe('×1.10')
  expect(wash('band', 'dark').querySelector('.roles-wash-value')!.textContent).toBe('×1.00')
  for (const index of [0, 1]) {
    expect(css(index)).toContain(':root {\n  --magma-band-alpha: 4.96%;\n}')
    expect(css(index)).toContain('--magma-band-alpha: 3.33%;')
  }
  expect(root.querySelector('.roles-about')!.textContent).toContain('4.96%')
  // the intensity of light has less room under a stronger band; the one of dark none less
  expect(Number(rangeOf('intensity', 'light').getAttribute('max'))).toBeLessThan(max)
  expect(rangeOf('intensity', 'dark').getAttribute('max')).toBe('2')
  emit(rangeOf('intensity', 'dark'), 'mdsInputRangeChange', 0.8)
  expect(themeChoices().wash.neutral).toEqual({ light: { roles: { band: 1.1 } }, dark: { intensity: 0.8 } })
  expect(css(1)).toContain('--magma-wash-intensity: 0.8;')

  // back to the calibrated values: the theme sets nothing, the button goes
  const reset = root.querySelector('.roles-reset')!
  expect(reset.getAttribute('label')).toBe('Back to the calibrated values')
  act(() => {
    reset.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  expect(themeChoices().wash).toEqual({})
  expect(root.querySelector('.roles-reset')).toBeNull()
  expect(css(0)).not.toContain('the wash of')

  // the track: its components in the same frames, its range up to the top, no text on it
  emit(root.querySelector('.roles > mds-tab')!, 'mdsTabChange', { id: 1, value: 'track' })
  expect(frames.map((frame) => frame.getAttribute('title'))).toEqual([
    'Track on its grounds, light mode',
    'Track on its grounds, dark mode',
  ])
  expect(html(0).querySelectorAll('#roles .roles-slot > mds-progress')).toHaveLength(GROUNDS.length)
  expect([...root.querySelectorAll<HTMLElement>('.roles-category .roles-wash-name')].map((one) => one.dataset.wash)).toEqual([
    'track',
  ])
  for (const mode of ['light', 'dark']) {
    expect(rangeOf('track', mode).getAttribute('max')).toBe('2')
    expect(wash('track', mode).querySelector('.roles-bound')!.textContent).toBe(
      'Up to ×2.00, the top of the range: no text on it falls under its floor.',
    )
  }
  expect(root.querySelector('.roles-about')!.textContent).toContain('10.39%')
})
