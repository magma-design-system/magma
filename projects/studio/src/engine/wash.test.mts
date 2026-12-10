import { expect, test } from 'vitest'

import initialConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs'
import { semantic } from '@maggioli-design-system/design-tokens/semantic.config'
import { gateReport, gateFailures, washBounds } from './gate.js'
import { sceneStyle } from './scene-css.js'
import { NO_THEME_CHOICES, type ThemeChoices } from './theme-choices.js'
import { tokensOf } from './tokens.js'
import { WASH_RANGE, alphaAt, modesOfRole, transparentOf, washCss, washOf, type WashChoice } from './wash.js'

// The wash of a theme (#1472, "After this part", decided by vittorio 2026-11-20): the intensity and
// a multiplier of the calibrated alpha per transparent role, kept with the choices of the theme,
// written by its export, judged by the gate of the studio, each range bounded by what the gate
// allows of the text on the band.

const config = () => JSON.parse(JSON.stringify(initialConfig)) as MagmaConfig
const withWash = (wash: Record<string, WashChoice>, some: Partial<ThemeChoices> = {}): ThemeChoices => ({
  ...NO_THEME_CHOICES,
  ...some,
  wash,
})

test('a theme takes its own wash, then the base theme, then the calibrated values, mode by mode', () => {
  const calibrated = { intensity: 1, roles: { band: 1, 'band-selected': 1, track: 1 } }
  expect(washOf(undefined)).toEqual({ light: calibrated, dark: calibrated })
  const base = { light: { intensity: 0.9 }, dark: { roles: { track: 1.5 } } }
  expect(washOf({ light: { roles: { band: 1.2 } }, dark: { intensity: 0.8 } }, base)).toEqual({
    light: { intensity: 0.9, roles: { band: 1.2, 'band-selected': 1, track: 1 } },
    dark: { intensity: 0.8, roles: { band: 1, 'band-selected': 1, track: 1.5 } },
  })
  // the alphas of the layer, multiplied and rounded as the export writes them
  expect(alphaAt('band', 'light', 1)).toBe(4.51)
  expect(alphaAt('band', 'light', 1.1)).toBe(4.96)
  expect(alphaAt('track', 'dark', 0.5)).toBe(4.02)
  // the selected option is the white chip in light: no alpha, no range there
  expect(alphaAt('band-selected', 'light', 2)).toBeUndefined()
  expect(modesOfRole('band-selected', ['light'])).toEqual([])
  expect(modesOfRole('band-selected', ['light', 'dark'])).toEqual(['dark'])
})

test('the gate measures the transparent roles at the wash, the intensity of each mode in its alphas', () => {
  expect(transparentOf(washOf(undefined))).toEqual(semantic.transparent)
  const scaled = transparentOf(washOf({ light: { intensity: 1.5, roles: { band: 2 } }, dark: { roles: { band: 0.5 } } }))
  // one intensity for the gate: 1, each mode's folded into its alphas (9.02% x 1.5 in light)
  expect(scaled.intensity).toBe(1)
  expect(scaled.roles.band.alpha.light).toBeCloseTo(13.53, 5)
  expect(scaled.roles.band.alpha.dark).toBeCloseTo(1.67, 5)
  expect(scaled.roles.track.alpha).toEqual({ light: 10.39 * 1.5, dark: 8.04 })
  expect(scaled.roles['band-selected'].alpha).toEqual({ dark: 8.82 })
})

test('the CSS of a wash: the values of light in the block, the values of dark on the dark selectors', () => {
  expect(washCss('business', '', undefined, ['light', 'dark'])).toBe('')
  expect(washCss('business', '', { light: { roles: {} } }, ['light', 'dark'])).toBe('')
  const css = washCss(
    'editorial',
    "[data-theme-name='editorial']",
    { light: { intensity: 1.2, roles: { band: 1.1 } }, dark: { roles: { band: 0.9 } } },
    ['light', 'dark'],
  )
  expect(css).toBe(
    [
      '/* the wash of editorial (#1472), against the calibrated values: light intensity x1.2, band x1.1; dark band x0.9 */',
      ":root[data-theme-name='editorial'] {\n  --magma-wash-intensity: 1.2;\n  --magma-band-alpha: 4.96%;\n}",
      ":root[data-theme-name='editorial']:not(.pref-theme-scheme-light).pref-mode-dark,\n" +
        ":root[data-theme-name='editorial'].pref-theme-scheme-dark {\n  --magma-wash-intensity: 1;\n  --magma-band-alpha: 3%;\n}",
      '@media (prefers-color-scheme: dark) {\n' +
        "  :root[data-theme-name='editorial']:not(.pref-theme-scheme-light).pref-mode-system,\n" +
        "  :root[data-theme-name='editorial']:not(.pref-theme-scheme-light):not([data-magma-pref]) {\n" +
        '    --magma-wash-intensity: 1;\n    --magma-band-alpha: 3%;\n  }\n}',
    ].join('\n\n'),
  )
  // a value set in light only is written in dark too, from the base theme: an unlayered light
  // value would otherwise reach dark
  const fromBase = washCss('editorial', "[data-theme-name='editorial']", { light: { roles: { track: 2 } } }, ['light', 'dark'], {
    dark: { roles: { track: 0.5 } },
  })
  expect(fromBase).toContain('--magma-track-alpha: 20.78%;')
  expect(fromBase).toContain('--magma-track-alpha: 4.02%;')
  // a theme of one mode writes that mode only; the selected option has an alpha in dark only
  expect(
    washCss('paper', "[data-theme-name='paper']", { light: { roles: { band: 1.1 } }, dark: { roles: { 'band-selected': 2 } } }, ['light']),
  ).not.toContain('pref-mode-dark')
  const dark = washCss('night', "[data-theme-name='night']", { dark: { roles: { 'band-selected': 0.5 } } }, ['dark'])
  expect(dark).toContain('--magma-band-selected-alpha: 4.41%;')
  expect(dark).not.toMatch(/:root\[data-theme-name='night'\] \{/)
})

test('the export writes the wash of the base theme on :root and the wash of a theme in its block', () => {
  const { css } = sceneStyle(
    config(),
    withWash({ neutral: { light: { roles: { track: 0.5 } } }, bisque: { dark: { intensity: 0.8 } } }),
  )!
  expect(css).toContain(':root {\n  --magma-track-alpha: 5.2%;\n}')
  expect(css).toContain(':root:not(.pref-theme-scheme-light).pref-mode-dark,\n:root.pref-theme-scheme-dark {\n  --magma-track-alpha: 8.04%;\n}')
  expect(css).toContain(":root[data-theme-name='editorial'] {\n  --magma-wash-intensity: 1;\n}")
  expect(css).toContain("  --magma-wash-intensity: 0.8;\n")
  // with no wash, nothing of it
  expect(sceneStyle(config())!.css).not.toContain('the wash of')
})

test('a choice of a theme generates no tokens again', () => {
  const one = config()
  expect(tokensOf(one)).toBe(tokensOf(JSON.parse(JSON.stringify(one))))
  // another configuration, even one field apart, generates its own
  const other = { ...config(), edited: true } as MagmaConfig
  expect(tokensOf(other)).not.toBe(tokensOf(one))
})

test('the gate judges each theme at its wash, mode by mode', () => {
  // the calibrated values pass; the band of the base theme at x1.3 in light takes the muted text on
  // the page under its floor (the bound below), in every theme that leaves the wash alone
  expect(gateReport(config(), withWash({})).verdict.state).toBe('pass')
  const strong = gateReport(config(), withWash({ neutral: { light: { roles: { band: 1.3 } } } }))
  expect(strong.verdict.state).toBe('fail')
  const failing = gateFailures(strong).map(({ theme, cell }) => `${theme} ${cell.fgToken}|${cell.bgToken}|${cell.mode}`)
  expect(failing).toContain('business text-muted|band@default|light')
  expect(failing).toContain('editorial text-muted|band@default|light')
  // the same multiplier in dark only: the light text keeps its floors there
  expect(gateReport(config(), withWash({ neutral: { dark: { roles: { band: 1.3 } } } })).verdict.state).toBe('pass')
  // a theme of its own wash: the base theme passes, the theme fails
  const own = gateReport(config(), withWash({ bisque: { light: { roles: { band: 1.3 } } } }))
  expect(gateFailures(own).map(({ theme }) => theme)).toEqual(expect.arrayContaining(['editorial']))
  expect(gateFailures(own).map(({ theme }) => theme)).not.toContain('business')
})

test('each range stops where the gate fails the text on the band in its mode', () => {
  const bounds = washBounds(config(), withWash({}), 'business')!
  const light = bounds.light!
  // the muted text on the band over the page, in light, is the first to fall: Lc 76.5 at x1, 74.8
  // at x1.3 against its floor of 75 (measured on the gate, 2026-11-20)
  expect(light.band.max).toBeGreaterThanOrEqual(1.25)
  expect(light.band.max).toBeLessThan(1.3)
  expect(light.band.limit).toMatchObject({ fgToken: 'text-muted', bgToken: 'band@default', mode: 'light' })
  expect(light.band.limit!.achieved).toBeLessThan(light.band.limit!.target)
  // the intensity multiplies the same alpha: the same bound, but for the rounding of the alpha
  expect(Math.abs(light.intensity.max - light.band.max)).toBeLessThanOrEqual(WASH_RANGE.step)
  // no alpha for the selected option in light; no text on the track: the top of the range
  expect(light['band-selected']).toBeUndefined()
  expect(light.track).toEqual({ max: WASH_RANGE.max })
  // in dark the muted text on the band over a card falls first: Lc 75.9 at x1, under its floor of
  // 75 past x1.65 (measured on the gate at the sync of Magma 3 with main, 2026-12-10; before it
  // every range of dark reached the top); the selected option and the track up to the top
  const dark = bounds.dark!
  expect(dark.band.max).toBeGreaterThanOrEqual(1.6)
  expect(dark.band.max).toBeLessThan(1.7)
  expect(dark.band.limit).toMatchObject({ fgToken: 'text-muted', bgToken: 'band@raised', mode: 'dark' })
  expect(Math.abs(dark.intensity.max - dark.band.max)).toBeCloseTo(0, 1)
  expect(dark['band-selected']).toEqual({ max: WASH_RANGE.max })
  expect(dark.track).toEqual({ max: WASH_RANGE.max })

  // the bound is what the gate allows: it passes there and fails one step above
  const at = (band: number) => gateReport(config(), withWash({ neutral: { light: { roles: { band } } } })).verdict.state
  expect(at(light.band.max)).toBe('pass')
  expect(at(light.band.max + WASH_RANGE.step)).toBe('fail')

  // the others where they are: a stronger band leaves the intensity of its mode less room
  const strong = washBounds(config(), withWash({ neutral: { light: { roles: { band: 1.2 } } } }), 'business')!
  expect(strong.light!.intensity.max).toBeLessThan(light.intensity.max)
  expect(strong.light!.intensity.max * 1.2).toBeLessThanOrEqual(light.band.max + WASH_RANGE.step)
  expect(
    gateReport(config(), withWash({ neutral: { light: { intensity: strong.light!.intensity.max, roles: { band: 1.2 } } } }))
      .verdict.state,
  ).toBe('pass')
})

test('a theme of one mode has the ranges of that mode only', () => {
  const bounds = washBounds(config(), withWash({}, { modes: { bisque: ['light'] } }), 'editorial')!
  expect(Object.keys(bounds)).toEqual(['light'])
  expect(Object.keys(bounds.light!)).toEqual(['intensity', 'band', 'track'])
  expect(bounds.light!.band.limit?.mode).toBe('light')
  const dark = washBounds(config(), withWash({}, { modes: { bisque: ['dark'] } }), 'editorial')!
  expect(Object.keys(dark)).toEqual(['dark'])
  expect(Object.keys(dark.dark!)).toEqual(['intensity', 'band', 'band-selected', 'track'])
})
