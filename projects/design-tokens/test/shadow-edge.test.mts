// The inset edge (#1627): `--shadow-inset-edge`, a 1px line drawn inside content that carries its
// own colour, composes its colour from two declarations of the semantic layer, the ink of the mode
// and an alpha per contrast level. The cases on dist read the build (nx: test dependsOn build).
import { readFileSync } from 'fs'
import { resolve } from 'path'
import { describe, expect, test } from 'vitest'

import { cssDecl, EDGE_ALPHA, EDGE_INK, edgeAlphaLevel, semantic } from '../semantic.config'
import { semanticModel } from '../semantic.model'

const ROOT = resolve(__dirname, '..')
const model = semanticModel()
const baseDecls = model.base.flatMap(({ decls }) => decls)
const byName = (decls: typeof baseDecls, name: string) => decls.find((decl) => decl.name === name)

describe('the colour of the inset edge in the semantic layer', () => {
  test('the ink is the default text, so it flips with the mode and follows the theme', () => {
    const ink = byName(baseDecls, EDGE_INK)!
    expect(ink.ref).toBe('magma-text-default')
    expect(semantic.shadowEdge.ink).toBe('text-default')
  })

  test('nothing of the edge is a Tailwind colour: a product writes the shadow, never the colour', () => {
    const edge = baseDecls.filter(({ name }) => name.startsWith('magma-shadow-edge-'))
    expect(edge.map(({ name }) => name).sort()).toEqual([
      EDGE_ALPHA,
      edgeAlphaLevel('base'),
      edgeAlphaLevel('more'),
      EDGE_INK,
    ].sort())
    expect(edge.filter(({ tw }) => tw)).toEqual([])
    expect(edge.filter(({ description }) => !description)).toEqual([])
  })

  test('the alpha points at the base level, each level a value of its own in light', () => {
    expect(cssDecl(byName(baseDecls, EDGE_ALPHA)!)).toBe(
      `  --${EDGE_ALPHA}: var(--${edgeAlphaLevel('base')});`,
    )
    for (const level of ['base', 'more'] as const)
      expect(cssDecl(byName(baseDecls, edgeAlphaLevel(level))!)).toBe(
        `  --${edgeAlphaLevel(level)}: ${semantic.shadowEdge.alpha[level].light}%;`,
      )
  })

  test('the dark block flips the values of the levels, the contrast block picks the level', () => {
    for (const level of ['base', 'more'] as const)
      expect(byName(model.dark, edgeAlphaLevel(level))?.value).toBe(
        `${semantic.shadowEdge.alpha[level].dark}%`,
      )
    expect(byName(model.contrast, EDGE_ALPHA)?.ref).toBe(edgeAlphaLevel('more'))
    // each block sets what the other does not, so a dark page under pref-contrast-more takes
    // the dark value of `more` whichever selector is stronger
    expect(byName(model.dark, EDGE_ALPHA)).toBeUndefined()
    expect(model.contrast.filter(({ name }) => name.startsWith(`${EDGE_ALPHA}-`))).toEqual([])
    // no theme block touches the edge, so the base contrast block reaches every theme
    for (const theme of model.themes)
      expect([...theme.decls, ...theme.contrast].filter(({ name }) => name.startsWith('magma-shadow-edge'))).toEqual([])
  })

  test('the stronger level is stronger in both modes', () => {
    for (const mode of ['light', 'dark'] as const)
      expect(semantic.shadowEdge.alpha.more[mode]).toBeGreaterThan(semantic.shadowEdge.alpha.base[mode])
  })
})

describe('the token', () => {
  const source = JSON.parse(readFileSync(resolve(ROOT, 'tokens/cosmetic/box-shadow.json'), 'utf8'))
  const value: string = source.cosmetic.boxShadow['inset-edge'].value

  /** `--name: value` of the first block of a stylesheet of dist/css that opens with `block`. */
  const rootOf = (file: string, block = ':root {'): Map<string, string> => {
    const css = readFileSync(resolve(ROOT, 'dist/css', file), 'utf8')
    const start = css.indexOf(block)
    if (start < 0) throw new Error(`${block} not in ${file}`)
    const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start))
    return new Map([...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
  }

  test('is a 1px line inside the box that reads the ink and the alpha of the layer', () => {
    expect(value).toMatch(
      new RegExp(
        `^inset 0 0 0 1px color-mix\\(in srgb, var\\(--${EDGE_INK}, rgb\\([^)]+\\)\\) var\\(--${EDGE_ALPHA}, [^)]+\\), transparent\\)$`,
      ),
    )
  })

  test('its fallbacks are the light default of the layer, as every fallback of Magma', () => {
    const [, ink, alpha] = /var\(--[\w-]+, (rgb\([^)]+\))\) var\(--[\w-]+, ([^)]+)\)/.exec(value)!
    // the ink: the default text of the base tint in light, as colors-rgb.css publishes it
    expect(ink).toBe(rootOf('colors-rgb.css').get(`--text-${semantic.tint}-default`))
    expect(alpha).toBe(`${semantic.shadowEdge.alpha.base.light}%`)
  })

  test('is published beside the other inset shadows, in the sheet and in the Tailwind theme', () => {
    for (const [file, block] of [['typography.css', ':root {'], ['tailwind-theme-typography.css', '@theme {']])
      expect(rootOf(file, block).get('--shadow-inset-edge') ?? '', file).toBe(value)
  })
})
