import { expect, test } from 'vitest'

import initialConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs'
import { semantic } from '@maggioli-design-system/design-tokens/semantic.config'
import { gateReport, gateFailures, washBounds } from '../src/gate.js'
import { sceneStyle } from '../src/scene-css.js'
import { NO_THEME_CHOICES, type ThemeChoices } from '../src/theme-choices.js'
import { tokensOf } from '../src/tokens.js'
import { WASH_RANGE, alphaAt, modesOfRole, transparentOf, washCss, washOf, type WashChoice } from '../src/wash.js'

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

test('a theme takes its own wash, then the base theme, then the calibrated values', () => {
  expect(washOf(undefined)).toEqual({ intensity: 1, roles: { band: 1, 'band-selected': 1, track: 1 } })
  const base = { intensity: 0.9, roles: { track: 1.5 } }
  expect(washOf({ roles: { band: 1.2 } }, base)).toEqual({
    intensity: 0.9,
    roles: { band: 1.2, 'band-selected': 1, track: 1.5 },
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

test('the gate measures the transparent roles at the wash', () => {
  expect(transparentOf(washOf(undefined))).toEqual(semantic.transparent)
  const scaled = transparentOf(washOf({ intensity: 1.5, roles: { band: 2 } }))
  expect(scaled.intensity).toBe(1.5)
  expect(scaled.roles.band.alpha).toEqual({ light: 9.02, dark: 6.66 })
  expect(scaled.roles['band-selected']).toEqual(semantic.transparent.roles['band-selected'])
})

test('the CSS of a wash: the intensity and the light alphas, the dark ones on the dark selectors', () => {
  expect(washCss('business', '', undefined, ['light', 'dark'])).toBe('')
  expect(washCss('business', '', { roles: {} }, ['light', 'dark'])).toBe('')
  const css = washCss('editorial', "[data-theme-name='editorial']", { intensity: 1.2, roles: { band: 1.1 } }, [
    'light',
    'dark',
  ])
  expect(css).toBe(
    [
      '/* the wash of editorial (#1472), against the calibrated alphas: intensity x1.2, band x1.1 */',
      ":root[data-theme-name='editorial'] {\n  --magma-wash-intensity: 1.2;\n  --magma-band-alpha: 4.96%;\n}",
      ":root[data-theme-name='editorial']:not(.pref-theme-scheme-light).pref-mode-dark,\n" +
        ":root[data-theme-name='editorial'].pref-theme-scheme-dark {\n  --magma-band-alpha: 3.66%;\n}",
      '@media (prefers-color-scheme: dark) {\n' +
        "  :root[data-theme-name='editorial']:not(.pref-theme-scheme-light).pref-mode-system,\n" +
        "  :root[data-theme-name='editorial']:not(.pref-theme-scheme-light):not([data-magma-pref]) {\n" +
        '    --magma-band-alpha: 3.66%;\n  }\n}',
    ].join('\n\n'),
  )
  // a theme of one mode writes that mode only; the selected option has an alpha in dark only
  expect(washCss('paper', "[data-theme-name='paper']", { roles: { band: 1.1, 'band-selected': 2 } }, ['light'])).not.toContain(
    'pref-mode-dark',
  )
  const dark = washCss('night', "[data-theme-name='night']", { roles: { 'band-selected': 0.5 } }, ['dark'])
  expect(dark).toContain('--magma-band-selected-alpha: 4.41%;')
  expect(dark).not.toMatch(/:root\[data-theme-name='night'\] \{/)
})

test('the export writes the wash of the base theme on :root and the wash of a theme in its block', () => {
  const { css } = sceneStyle(
    config(),
    withWash({ neutral: { roles: { track: 0.5 } }, bisque: { intensity: 0.8 } }),
  )!
  expect(css).toContain(':root {\n  --magma-track-alpha: 5.2%;\n}')
  expect(css).toContain(':root:not(.pref-theme-scheme-light).pref-mode-dark,\n:root.pref-theme-scheme-dark {\n  --magma-track-alpha: 4.02%;\n}')
  expect(css).toContain(":root[data-theme-name='editorial'] {\n  --magma-wash-intensity: 0.8;\n}")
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

test('the gate judges each theme at its wash', () => {
  // the calibrated values pass; the band of the base theme at x1.3 takes the muted text on the page
  // under its floor in light (the bound below), in every theme that leaves the wash alone
  expect(gateReport(config(), withWash({})).verdict.state).toBe('pass')
  const strong = gateReport(config(), withWash({ neutral: { roles: { band: 1.3 } } }))
  expect(strong.verdict.state).toBe('fail')
  const failing = gateFailures(strong).map(({ theme, cell }) => `${theme} ${cell.fgToken}|${cell.bgToken}|${cell.mode}`)
  expect(failing).toContain('business text-muted|band@default|light')
  expect(failing).toContain('editorial text-muted|band@default|light')
  // a theme of its own wash: the base theme passes, the theme fails
  const own = gateReport(config(), withWash({ bisque: { roles: { band: 1.3 } } }))
  expect(gateFailures(own).map(({ theme }) => theme)).toEqual(expect.arrayContaining(['editorial']))
  expect(gateFailures(own).map(({ theme }) => theme)).not.toContain('business')
})

test('each range stops where the gate fails the text on the band', () => {
  const bounds = washBounds(config(), withWash({}), 'business')!
  // the muted text on the band over the page, in light, is the first to fall: Lc 76.5 at x1, 74.8
  // at x1.3 against its floor of 75 (measured on the gate, 2026-11-20)
  expect(bounds.band.max).toBeGreaterThanOrEqual(1.25)
  expect(bounds.band.max).toBeLessThan(1.3)
  expect(bounds.band.limit).toMatchObject({ fgToken: 'text-muted', bgToken: 'band@default', mode: 'light' })
  expect(bounds.band.limit!.achieved).toBeLessThan(bounds.band.limit!.target)
  // the intensity multiplies the same alpha: the same bound, but for the rounding of the alpha
  expect(Math.abs(bounds.intensity.max - bounds.band.max)).toBeLessThanOrEqual(WASH_RANGE.step)
  // the selected option keeps the default text over its floor up to the top of the range
  expect(bounds['band-selected']).toEqual({ max: WASH_RANGE.max })
  // no text lies on the track: only the top of the range
  expect(bounds.track).toEqual({ max: WASH_RANGE.max })

  // the bound is what the gate allows: it passes there and fails one step above
  const at = (band: number) => gateReport(config(), withWash({ neutral: { roles: { band } } })).verdict.state
  expect(at(bounds.band.max)).toBe('pass')
  expect(at(bounds.band.max + WASH_RANGE.step)).toBe('fail')

  // the others where they are: a stronger band leaves the intensity less room
  const strong = washBounds(config(), withWash({ neutral: { roles: { band: 1.2 } } }), 'business')!
  expect(strong.intensity.max).toBeLessThan(bounds.intensity.max)
  expect(strong.intensity.max * 1.2).toBeLessThanOrEqual(bounds.band.max + WASH_RANGE.step)
  expect(
    gateReport(config(), withWash({ neutral: { intensity: strong.intensity.max, roles: { band: 1.2 } } })).verdict.state,
  ).toBe('pass')
})

test('a theme of one mode is bounded in that mode, and has no range for a role it never paints', () => {
  const light = withWash({}, { modes: { bisque: ['light'] } })
  const bounds = washBounds(config(), light, 'editorial')!
  expect(Object.keys(bounds)).toEqual(['intensity', 'band', 'track'])
  expect(bounds.band.limit?.mode).toBe('light')
  // in dark the light text keeps its floors on the band up to the top of the range
  const dark = washBounds(config(), withWash({}, { modes: { bisque: ['dark'] } }), 'editorial')!
  expect(Object.keys(dark)).toEqual(['intensity', 'band', 'band-selected', 'track'])
  expect(dark.band.max).toBeGreaterThan(bounds.band.max)
})
