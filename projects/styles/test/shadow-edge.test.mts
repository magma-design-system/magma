// The colour of the inset edge (#1627) as the build ships it: dist/css/semantic.css declares the
// ink and the alpha `--shadow-inset-edge` reads, the dark blocks flip the values of the alpha's
// levels, the contrast blocks pick the stronger level, and the Tailwind bridge publishes no colour
// of the edge. Needs a build first (nx: test dependsOn build).
import { readFileSync } from 'fs'
import { join, resolve } from 'path'
import postcss, { type Rule } from 'postcss'
import { describe, expect, test } from 'vitest'

import { EDGE_ALPHA, EDGE_INK, edgeAlphaLevel, semantic } from '../../design-tokens/semantic.config'
import { darkScheme } from '../../design-tokens/src/formats/dark-scheme'

const DIST = join(resolve(__dirname, '..'), 'dist')
const rules: Rule[] = []
postcss.parse(readFileSync(join(DIST, 'css', 'semantic.css'), 'utf8')).walkRules((rule) => {
  rules.push(rule)
})

/** The custom properties of the edge a rule declares, by name. */
const edgeOf = (rule: Rule): Map<string, string> => {
  const map = new Map<string, string>()
  rule.walkDecls(/^--magma-shadow-edge-/, (decl) => {
    map.set(decl.prop, decl.value)
  })
  return map
}
const selectorsOf = (rule: Rule) => rule.selectors.map((selector) => selector.trim())
// the dark blocks on the root only: the one on every element below it (#1472) holds no edge
const darkRules = rules.filter((rule) =>
  selectorsOf(rule).every((selector) => [...darkScheme.forced, ...darkScheme.system].includes(selector)))
const contrastRules = rules.filter((rule) =>
  selectorsOf(rule).some((selector) => /^:root(\.pref-contrast-(more|system)|:not\(\[data-magma-pref\]\))$/.test(selector)))
const level = (name: 'base' | 'more') => `--${edgeAlphaLevel(name)}`
const percent = (name: 'base' | 'more', mode: 'light' | 'dark') => `${semantic.shadowEdge.alpha[name][mode]}%`

describe('the colour of the inset edge in semantic.css', () => {
  test(':root declares the ink, the alpha pointing at the base level, and both levels in light', () => {
    const root = edgeOf(rules.find((rule) => rule.selector === ':root')!)
    expect(root.get(`--${EDGE_INK}`)).toBe('var(--magma-text-default)')
    expect(root.get(`--${EDGE_ALPHA}`)).toBe(`var(${level('base')})`)
    expect(root.get(level('base'))).toBe(percent('base', 'light'))
    expect(root.get(level('more'))).toBe(percent('more', 'light'))
  })

  test('every dark block flips the values of both levels, and nothing else of the edge', () => {
    // the forced selectors, and the system ones inside the media query
    expect(darkRules).toHaveLength(2)
    for (const rule of darkRules)
      expect(Object.fromEntries(edgeOf(rule))).toEqual({
        [level('base')]: percent('base', 'dark'),
        [level('more')]: percent('more', 'dark'),
      })
  })

  test('every contrast block picks the stronger level, and nothing else of the edge', () => {
    // the class, and the system preference inside the media query
    expect(contrastRules).toHaveLength(2)
    for (const rule of contrastRules)
      expect(Object.fromEntries(edgeOf(rule))).toEqual({ [`--${EDGE_ALPHA}`]: `var(${level('more')})` })
  })

  // the dark blocks and the contrast blocks set different properties, so the four conditions
  // resolve whichever selector is stronger: the level the contrast picks, at the value of the mode
  test.each([
    ['light', false], ['light', true], ['dark', false], ['dark', true],
  ] as const)('the alpha the token reads: %s, contrast more %s', (mode, more) => {
    const declared = new Map(edgeOf(rules.find((rule) => rule.selector === ':root')!))
    if (mode === 'dark') for (const [name, value] of edgeOf(darkRules[0])) declared.set(name, value)
    if (more) for (const [name, value] of edgeOf(contrastRules[0])) declared.set(name, value)
    const pointer = /^var\((--[\w-]+)\)$/.exec(declared.get(`--${EDGE_ALPHA}`)!)![1]
    expect(declared.get(pointer)).toBe(percent(more ? 'more' : 'base', mode))
  })
})

// the spec writes the alphas next to the contrast they reach; the config decides them
test('the table of SEMANTIC_COLOR_SPEC 6.1c states the alphas of the config', () => {
  const spec = readFileSync(join(resolve(__dirname, '..'), 'SEMANTIC_COLOR_SPEC.md'), 'utf8')
  for (const name of ['base', 'more'] as const) {
    const label = name === 'base' ? 'base' : '`more`'
    expect(spec, name).toContain(`| ${label} | ${percent(name, 'light')} | ${percent(name, 'dark')} |`)
  }
})

test('the Tailwind bridge publishes no colour of the edge: a product writes shadow-inset-edge', () => {
  const bridge = readFileSync(join(DIST, 'tailwind', 'semantic.css'), 'utf8')
  expect(bridge).not.toMatch(/shadow-edge/)
  expect(bridge).toContain('--color-shadow-ink:')
})
