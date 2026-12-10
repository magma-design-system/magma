import { expect, test } from 'vitest'

import { NO_THEME_CHOICES } from '../engine/theme-choices.js'
import {
  readThemeChoices,
  resetThemeChoices,
  setThemeAccent,
  setThemeModes,
  setThemeName,
  THEME_CHOICES_KEY,
  updateWash,
} from './theme-choices.js'
import { memoryStorage, quietStudio } from './testing.mjs'

// The theme choices of the work (#1400): set one family at a time, kept beside the draft.

test('the choices of a family: a name, an accent, the modes, each beside the others', () => {
  const storage = memoryStorage()
  const studio = quietStudio(storage)
  setThemeName(studio, 'bisque', 'editorial-warm')
  setThemeAccent(studio, 'bisque', 'accent', 'variant.secondary')
  setThemeAccent(studio, 'bisque', 'ai', 'variant.tertiary')
  setThemeModes(studio, 'bisque', ['dark'])
  setThemeModes(studio, 'neutral', ['light'])
  const choices = {
    names: { bisque: 'editorial-warm' },
    accents: { bisque: { accent: 'variant.secondary', ai: 'variant.tertiary' } },
    modes: { bisque: ['dark'], neutral: ['light'] },
    wash: {},
  }
  expect(studio.themeChoices.value).toEqual(choices)
  expect(JSON.parse(storage.items.get(THEME_CHOICES_KEY)!)).toEqual(choices)
  expect(readThemeChoices(storage)).toEqual(choices)

  resetThemeChoices(studio)
  expect(studio.themeChoices.value).toEqual(NO_THEME_CHOICES)
  expect(readThemeChoices(storage)).toEqual(NO_THEME_CHOICES)
})

test('what the storage keeps that is no choice reads as none', () => {
  const storage = memoryStorage()
  storage.setItem(THEME_CHOICES_KEY, 'not json')
  expect(readThemeChoices(storage)).toEqual(NO_THEME_CHOICES)
  storage.setItem(THEME_CHOICES_KEY, '{"names":{"bisque":"warm"}}')
  expect(readThemeChoices(storage)).toEqual({ ...NO_THEME_CHOICES, names: { bisque: 'warm' } })
  expect(readThemeChoices(null)).toEqual(NO_THEME_CHOICES)
})

// the wash of a theme (#1472), set on the page Band and track: one value of one mode at a time,
// the others kept, and forgotten whole
test('the wash of a family: the intensity and a role per mode, kept beside the draft, forgotten whole', () => {
  const storage = memoryStorage()
  const studio = quietStudio(storage)
  updateWash(studio, 'bisque', { mode: 'light', role: 'band', multiplier: 1.1 })
  updateWash(studio, 'bisque', { mode: 'light', intensity: 1.2 })
  updateWash(studio, 'bisque', { mode: 'dark', role: 'track', multiplier: 0.5 })
  updateWash(studio, 'neutral', { mode: 'dark', intensity: 0.8 })
  const wash = {
    bisque: { light: { roles: { band: 1.1 }, intensity: 1.2 }, dark: { roles: { track: 0.5 } } },
    neutral: { dark: { intensity: 0.8 } },
  }
  expect(studio.themeChoices.value.wash).toEqual(wash)
  expect(readThemeChoices(storage).wash).toEqual(wash)
  updateWash(studio, 'bisque')
  expect(studio.themeChoices.value.wash).toEqual({ neutral: wash.neutral })
})
