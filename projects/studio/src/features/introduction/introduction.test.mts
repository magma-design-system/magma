import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { h, render } from 'preact'
import { act, isInaccessible, within } from '@testing-library/preact'
import committedConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import { DEFAULT_TARGETS } from '@maggioli-design-system/design-tokens/src/lib/contrast-gate.js'
import { TEXT_ROLES } from '@maggioli-design-system/design-tokens/src/lib/text-role.mjs'

import { LangProvider } from '../../shared/i18n/i18n.js'
import { hrefOf, STAGES, type Route } from '../../shared/routes/routes.js'
import { bundled, markExited, updateConfig, type StudioState } from '../../state/studio.js'
import {
  CHECKS,
  DEMO_STEPS,
  MAGMA_TARGETS,
  PALE_RAMP,
  PALE_SCALE,
  POOR_STEPS,
  demoConfig,
  demoStep,
  magmaSteps,
  rampAt,
  textAt,
} from './demo.js'
import { gateReport } from '../../engine/gate.js'
import { FEATURES, FLOW, IntroductionPage, PLAY_MS } from './introduction.js'
import { STARTS_ID } from './starts.js'
import { textOf } from '../../../test/text.mjs'
import { inStudio, startStudio } from '../../../test/studio.mjs'

// The introduction (introduction.tsx; the Start page until #1402): a hero whose play, once, is the
// engine of the studio on the configuration of Magma drawn pale, its text pinned to pale steps and
// the ramp of its accent faded, then brought back, told by three trays around the banner it paints,
// and its main action, the draft resumed or Magma's preset opened (starts.tsx); then the starts of
// the work under it (starts.tsx, #1649: the view Opening until then); then the stages in order,
// each with what it does and its link.
// jsdom does not upgrade the Magma components: the tests read the markup the page writes, the
// native elements by their role and name, the Magma ones by their tag and attributes.

// the magma behind the band (magma.ts) draws with WebGL, which jsdom has not: the tests read what
// the hero asks of it, the region it keeps quiet and when it moves
const magma = vi.hoisted(() => ({ started: 0, quiet: null as Element | null, moves: [] as boolean[] }))
vi.mock('./magma.js', () => ({
  startMagma: (_canvas: HTMLCanvasElement, _band: Element, quiet: Element | null) => {
    magma.started++
    magma.quiet = quiet
    return { move: (moving: boolean) => void magma.moves.push(moving), dispose: () => undefined }
  },
}))

const root = document.createElement('div')
document.body.append(root)
beforeEach(() => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('no server')))
  localStorage.clear()
  Object.assign(magma, { started: 0, quiet: null, moves: [] })
})
afterEach(() => {
  render(null, root)
  vi.unstubAllGlobals()
})

/** The introduction drawn in a studio, in a language, the addresses it leads to collected. */
function intro (studio: StudioState = startStudio(), lang: 'en' | 'it' = 'en', at?: 'starts') {
  const opened: Route[] = []
  render(h(LangProvider, { value: lang }, inStudio(studio, h(IntroductionPage, { at, onOpen: (route: Route) => void opened.push(route) }))), root)
  return opened
}

// the hero, the region its title names; the stage of the play, its figure; the banner on it
const TITLE = 'The theme of your product, readable by everyone'
const hero = () => within(root).getByRole('region', { name: TITLE })
const stage = () => within(root).getByRole<HTMLElement>('figure')
const banner = () =>
  root.querySelector('iframe[title="A banner of a product, painted with the configuration of the animation"]')!
// the trays, the boxes of the stage that come out from behind the banner; the one over it
const trays = () => [...stage().querySelectorAll(':scope > div')]
const over = (tray: Element) => !!(tray.compareDocumentPosition(banner()) & Node.DOCUMENT_POSITION_FOLLOWING)
// the moment of the play; the trays out: over the banner the problem, under it the fix with its
// bar, or the banner fixed; what the gate says over the bar; the bar; the indicators; Replay, the
// one control of the stage
const phase = () => stage().dataset.phase
const open = () =>
  trays()
    .filter((tray) => tray.hasAttribute('data-open'))
    .map((tray) => (over(tray) ? 'problem' : tray.querySelector('mds-progress') ? 'fix' : 'fixed'))
const bar = () => root.querySelector('mds-progress')!
const verdict = () => bar().previousElementSibling?.textContent ?? undefined
const readings = () => [...stage().querySelectorAll('dl mds-badge')].map((one) => one.getAttribute('variant'))
const replay = () => stage().querySelector<HTMLElement>('mds-button')!
const motion = (less: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: less }))
// the banner loaded, as the browser says it: jsdom loads no iframe, and the play waits for it
const showHero = () => {
  intro()
  banner().dispatchEvent(new Event('load'))
}

test('the demo starts under every floor of the gate and ends on the configuration of Magma', () => {
  // the text pinned to pale steps, each under its floor on the ground of the banner (light)
  expect(textAt(0)).toEqual(Object.fromEntries(TEXT_ROLES.map((role) => [role, { step: POOR_STEPS[role] }])))
  const paleBase = gateReport(demoConfig(0)).themes.find((theme) => theme.base)!
  for (const role of TEXT_ROLES) {
    const cell = paleBase.pairs.find((pair) => pair.fg === `text-${role}` && pair.bg === 'surface-overlay')!.cells.light
    expect(cell.achieved, role).toBeLessThan(DEFAULT_TARGETS.text[role])
  }
  expect(MAGMA_TARGETS).toEqual(committedConfig.theme.text)
  expect(textAt(DEMO_STEPS)).toEqual(MAGMA_TARGETS)
  // each step moves the pins toward the steps the engine picks for Magma, never back nor past
  // them, and raises the contrast of the accent
  const stepOf = (step: number, role: (typeof TEXT_ROLES)[number]) => (textAt(step)[role] as { step: number }).step
  for (let step = 1; step < DEMO_STEPS; step++) {
    for (const role of TEXT_ROLES) {
      expect(stepOf(step, role)).toBeLessThanOrEqual(stepOf(step - 1, role))
      expect(stepOf(step, role)).toBeGreaterThanOrEqual(magmaSteps()[role])
    }
  }
  for (let step = 1; step <= DEMO_STEPS; step++) expect(rampAt(step)).toBeGreaterThan(rampAt(step - 1))
  // the accent family, drawn from a scale of its own while it is pale
  const pale = demoConfig(0)
  const accent = pale.colors.find((color) => color.name === 'brand.maggioli')
  expect(accent?.ratios).toBe(PALE_SCALE)
  expect(rampAt(0)).toBe(PALE_RAMP)
  // and at the end the configuration Magma builds with, untouched
  expect(demoConfig(DEMO_STEPS)).toEqual(committedConfig)
})

test('the engine judges the banner pale under its floors, and the one of Magma on them', () => {
  const poor = demoStep(0)!
  expect(poor.verdict.state).toBe('fail')
  expect(poor.readings.map(({ check }) => check.id)).toEqual(CHECKS.map(({ id }) => id))
  for (const { cell } of poor.readings) {
    expect(cell.state).not.toBe('pass')
    expect(cell.achieved).toBeLessThan(cell.target)
  }
  const fixed = demoStep(DEMO_STEPS)!
  expect(fixed.verdict.state).toBe('pass')
  for (const { cell } of fixed.readings) expect(cell.state).toBe('pass')
  // the banner of the hero is painted with the palette each step prints
  expect(fixed.css).not.toBe(poor.css)
  expect(fixed.theme).toBe(poor.theme)
})

test('the bar fills with the pairs brought back over their floor, red, then yellow once an indicator meets its floor', () => {
  const steps = Array.from({ length: DEMO_STEPS + 1 }, (_, step) => demoStep(step)!)
  expect(steps[0].solved).toBe(0)
  expect(steps[DEMO_STEPS].solved).toBe(1)
  for (let step = 1; step <= DEMO_STEPS; step++)
    expect(steps[step].solved).toBeGreaterThanOrEqual(steps[step - 1].solved)
  for (const one of steps) {
    const some = one.readings.some(({ cell }) => cell.state === 'pass')
    const expected = one.verdict.state === 'pass' ? 'success' : some ? 'warning' : 'error'
    expect(one.tone).toBe(expected)
  }
  // the three indicators turn one after the other, not all at once
  const turns = CHECKS.map(({ id }) =>
    steps.findIndex((one) => one.readings.find(({ check }) => check.id === id)!.cell.state === 'pass'),
  )
  expect(new Set(turns).size).toBeGreaterThan(1)
  // the loop goes through the three, in their order
  const tones = steps.map(({ tone }) => tone)
  expect([...new Set(tones)]).toEqual(['error', 'warning', 'success'])
})

test('the hero says what the studio is for and what it offers, beside a banner it paints, pale at first', async () => {
  motion(false)
  showHero()
  expect(root.querySelector('mds-text[tag="h1"]')?.textContent?.trim()).toBe(TITLE)
  // the head of the hero: what the studio is, then what it offers
  expect(hero().querySelector('header mds-text[tag="p"]')?.textContent).toContain(
    'Magma Studio is where a product shapes its theme',
  )
  expect([...hero().querySelectorAll('header mds-list-item')].map((one) => one.textContent?.trim())).toEqual(FEATURES)
  expect(banner().getAttribute('src')).toBe('hero.html')
  // the problem first, over the banner, which the gate judges under its floors
  await vi.waitFor(() => expect(open()).toEqual(['problem']))
  expect(trays().find(over)?.textContent).toContain('under their contrast targets')
  await vi.waitFor(() => expect(verdict()).toMatch(/^\d+ contrasts below target$/))
  expect([...stage().querySelectorAll('dl mds-text[tag="dt"]')].map((one) => one.textContent?.trim())).toEqual(
    ['Texts', 'Icons', 'Actions'],
  )
  expect(readings()).toEqual(['error', 'error', 'error'])
  expect(bar().getAttribute('variant')).toBe('error')
  expect(bar().getAttribute('progress')).toBe('0')
})

// an introduction, not a tool: the play runs once and short, so it needs no pause (WCAG 2.2.2 asks
// one of what moves by itself for more than five seconds); the figures that change at every step
// are hidden from assistive technologies, never announced; a tray back behind the banner is inert
test('the play runs once in under five seconds, announces nothing, and keeps its hidden trays out of reach', async () => {
  // the timings of start.tsx, with room for timers that run late
  expect(PLAY_MS).toBeLessThanOrEqual(4600)
  motion(false)
  showHero()
  await vi.waitFor(() => expect(phase()).toBe('problem'))
  expect(hero().querySelector('[role="status"], [aria-live]')).toBeNull()
  // the figures, the indicators and what the gate says with its bar, out of reach of assistive
  // technologies
  const figures = [stage().querySelector('dl')!, bar().previousElementSibling!, bar()]
  expect(figures.map((one) => isInaccessible(one))).toEqual([true, true, true])
  for (const tray of trays().filter((one) => !one.hasAttribute('data-open')))
    expect(tray.hasAttribute('inert')).toBe(true)
  expect(trays().find((one) => one.hasAttribute('data-open'))?.hasAttribute('inert')).toBe(false)
  // what the play shows, told in words, within their reach
  const caption = stage().querySelector('figcaption')!
  expect(caption.textContent).toContain('drawn pale')
  expect(isInaccessible(caption)).toBe(false)
})

test('the play shows the problem, fixes it step by step, and ends on the banner fixed, with Replay', async () => {
  motion(false)
  showHero()
  await vi.waitFor(() => expect(open()).toEqual(['problem']))
  // the fix comes out under the banner, the problem goes back; yellow on the way
  await vi.waitFor(() => expect(open()).toEqual(['fix']), { timeout: 5_000 })
  await vi.waitFor(() => expect(bar().getAttribute('variant')).toBe('warning'), { timeout: 5_000 })
  expect(verdict()).toMatch(/below target$/)
  await vi.waitFor(() => expect(open()).toEqual(['fixed']), { timeout: 5_000 })
  expect(verdict()).toBe('All contrasts are OK')
  expect(readings()).toEqual(['success', 'success', 'success'])
  expect(bar().getAttribute('progress')).toBe('1')
  expect(textOf(replay())).toBe('Replay')
  // and it stays there: the play runs once
  await new Promise((done) => setTimeout(done, PLAY_MS))
  expect(open()).toEqual(['fixed'])
}, 30_000)

test('Replay plays it again from the problem, and the focus comes back to it at the end', async () => {
  motion(true)
  showHero()
  await vi.waitFor(() => expect(open()).toEqual(['fixed']))
  await vi.waitFor(() => expect(verdict()).toBe('All contrasts are OK'))
  // the native button mds-button renders in the browser, which jsdom does not upgrade
  replay().attachShadow({ mode: 'open' }).append(document.createElement('button'))
  replay().click()
  // the focus waits on the stage while the tray of Replay is back
  expect(document.activeElement).toBe(stage())
  await vi.waitFor(() => expect(open()).toEqual(['problem']))
  await vi.waitFor(() => expect(verdict()).toMatch(/below target$/))
  await vi.waitFor(() => expect(open()).toEqual(['fixed']), { timeout: 10_000 })
  expect(verdict()).toBe('All contrasts are OK')
  // an effect moves it, after the paint: late on a loaded runner
  await vi.waitFor(() => expect(document.activeElement).toBe(replay()), { timeout: 5_000 })
}, 30_000)

// the magma behind the band (vittorio, 2026-12-06, "A, colata"): decoration, out of reach of
// assistive technologies, quiet over the text, moving only while the play runs, under five seconds
// (WCAG 2.2.2), still once the banner is fixed
test('the magma behind the band moves while the play fixes the banner, and stands still after', async () => {
  motion(false)
  showHero()
  const canvas = hero().querySelector('canvas.intro-magma')!
  expect(canvas.getAttribute('aria-hidden')).toBe('true')
  expect(canvas).toBe(hero().firstElementChild)
  // an effect starts it, after the paint
  await vi.waitFor(() => expect(magma.started).toBe(1))
  expect(magma.quiet).toBe(hero().querySelector('.intro-hero-head'))
  await vi.waitFor(() => expect(phase()).toBe('problem'))
  await vi.waitFor(() => expect(magma.moves.at(-1)).toBe(true))
  await vi.waitFor(() => expect(phase()).toBe('fixed'), { timeout: 10_000 })
  await vi.waitFor(() => expect(magma.moves.at(-1)).toBe(false))
}, 30_000)

test('with less motion asked, the play does not run by itself: the banner stands fixed, with Replay', async () => {
  motion(true)
  showHero()
  await vi.waitFor(() => expect(verdict()).toBe('All contrasts are OK'))
  expect(open()).toEqual(['fixed'])
  expect(phase()).toBe('fixed')
  // the one control of the play; the other of the hero is its main action, out of the stage
  expect([...stage().querySelectorAll('mds-button, input, button')]).toEqual([replay()])
  expect([...hero().querySelectorAll('mds-button, input, button')]).toEqual([action(), replay()])
  await new Promise((done) => setTimeout(done, 600))
  expect(open()).toEqual(['fixed'])
  // nor does the magma behind the band
  expect(magma.moves.includes(true)).toBe(false)
})

// written with Magma wherever Magma has the component: a list of text is an mds-list; the stages
// stay a list of the platform, since an mds-list-item holds text only and a stage holds a title, a
// sentence and a link
test('the introduction uses the lists of Magma where they hold what it writes', () => {
  motion(true)
  intro()
  expect(root.querySelectorAll('ul, a')).toHaveLength(0)
  // what the studio offers, lines of text: the items of an mds-list
  const features = FEATURES.map((feature) => within(root).getByText(feature))
  expect(features.map((one) => [one.localName, one.parentElement?.localName])).toEqual(
    FEATURES.map(() => ['mds-list-item', 'mds-list']),
  )
})

// the main action of the hero (starts.tsx, #1649; decided on 2026-11-30, studio-home-layout.md,
// question 3): the draft resumed at the stage it was on, else Magma's preset opened on Colours
const action = () => hero().querySelector<HTMLElement>('mds-button')!
const note = () => action().parentElement?.querySelector('mds-text[tag="p"]')?.textContent

test("with no draft, the main action of the hero opens Magma's preset on Colours", () => {
  motion(true)
  const studio = startStudio()
  const opened = intro(studio)
  expect([textOf(action()), action().getAttribute('variant')]).toEqual(["Open Magma's preset", 'light'])
  expect(note()).toBeUndefined()
  action().click()
  expect(studio.config.value).toEqual(bundled())
  expect(opened).toEqual([{ section: 'colours' }])
})

test('with changes, the main action resumes the draft at the stage it was on, and says how many', () => {
  motion(true)
  const studio = startStudio()
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  studio.workPlace.value = '#/weights'
  const opened = intro(studio)
  expect(textOf(action())).toBe('Resume the draft')
  expect(note()).toBe('1 change, you were on Weights')
  action().click()
  expect(opened).toEqual([{ section: 'weights' }])
  // the work is not touched
  expect(studio.config.value.smooth).toBe(true)
})

test("a preset taken out by the exit is still the draft: no changes, and never Magma's preset over it", () => {
  motion(true)
  const studio = startStudio()
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  markExited(studio)
  studio.workPlace.value = '#/themes'
  expect(studio.changes.value).toHaveLength(0)
  const opened = intro(studio)
  expect(textOf(action())).toBe('Resume the draft')
  expect(note()).toBe('No changes since the last exit, you were on Themes')
  action().click()
  expect(opened).toEqual([{ section: 'themes' }])
  expect(studio.config.value.smooth).toBe(true)
})

// the starts of the work, under the hero (starts.tsx, #1649; decided on 2026-11-30,
// studio-home-layout.md, section 4): a brand colour, the ready themes, the warmer and the cooler,
// with their colours by role, and last Magma's preset with Import a preset, each an mds-card that
// says how it starts the theme of the product (vittorio, 2026-12-10); every start opens a whole
// work and leads on to Colours. The draft is never a card: the hero resumes it
const starts = () => within(root).getByRole('region', { name: 'Choose where to start' })
const cardTitles = (region: HTMLElement) =>
  [...region.querySelectorAll('mds-card')].map((card) => card.querySelector('mds-card-header mds-text[tag="h3"]')?.textContent)
const cardOf = (title: string) =>
  [...starts().querySelectorAll('mds-card')].find((card) => card.querySelector('mds-card-header mds-text[tag="h3"]')?.textContent === title)!
const button = (label: string) =>
  [...root.querySelectorAll<HTMLElement>('mds-button')].find((one) => textOf(one) === label)!
const labels = (card: Element) => [...card.querySelectorAll('mds-card-footer mds-button')].map(textOf)
const colours: Route = { section: 'colours' }

test("choose where to start: a brand colour, the ready themes, Magma's preset last, as cards under the hero", () => {
  motion(true)
  intro()
  const region = starts()
  expect(region.id).toBe(STARTS_ID)
  // right under the hero
  expect(hero().nextElementSibling).toBe(region)
  expect(cardTitles(region)).toEqual(['A brand colour', 'business', 'editorial', "Magma's preset"])
  // the kind of each start, an icon in an mds-avatar of the primary weak tone: a colour and a
  // ground of its own (a bare mds-icon took no colour, vittorio, 2026-12-10)
  for (const card of region.querySelectorAll('mds-card')) {
    const kind = card.querySelector('mds-card-header mds-avatar')!
    expect([kind.getAttribute('variant'), kind.getAttribute('tone'), kind.getAttribute('aria-hidden')]).toEqual(['primary', 'weak', 'true'])
    expect(kind.getAttribute('icon')).toMatch(/^mi\/baseline\//)
  }
  expect(region.querySelector('mds-card-header mds-icon')).toBeNull()
  // each says how it starts the theme of the product
  const says = (title: string) => cardOf(title).querySelector('mds-card-content > mds-text[typography="detail"]')?.textContent
  expect(says('A brand colour')).toBe(
    'Start your theme from the colour of your brand: it becomes its accent, on the grounds of business.',
  )
  expect(says('business')).toBe(
    'Start your theme from a ready theme with cooler grounds, in light and dark: you work on a copy of it.',
  )
  expect(says('editorial')).toBe(
    'Start your theme from a ready theme with warmer grounds, in light and dark: you work on a copy of it.',
  )
  expect(says("Magma's preset")).toBe(
    'Start from the preset Magma builds with: its families, its weights and its themes. Or import the preset of a project of yours, from its JSON file.',
  )
  // with no draft the hero opens Magma's preset: its card holds the import alone
  expect(labels(cardOf("Magma's preset"))).toEqual(['Import a preset'])
  expect(region.querySelector('header mds-text[tag="p"]')?.textContent).toBe(
    'Each start begins the theme of your product, which you then build stage by stage. Your changes stay in this browser as a draft until you save or download it.',
  )
  // each start an action of the primary weak tone; the import, a way in from a file, an outline
  for (const label of ['Start from this colour', 'Start from business', 'Start from editorial'])
    expect([button(label).getAttribute('variant'), button(label).getAttribute('tone')]).toEqual(['primary', 'weak'])
  expect([button('Import a preset').getAttribute('variant'), button('Import a preset').getAttribute('tone')]).toEqual(['dark', 'outline'])
  // two cards a row only where the section holds them, in rows as tall as the tallest; one under
  // the other each card keeps its height
  const grid = region.querySelector('mds-card')!.parentElement!.className.split(' ')
  expect(grid).toContain('@min-two-cards/starts:grid-cols-2')
  expect(grid).toContain('@min-two-cards/starts:auto-rows-fr')
  expect(grid).not.toContain('auto-rows-fr')
  // the draft is never a start: no card of its own, no action that resumes it
  expect([...region.querySelectorAll('mds-button')].map(textOf)).not.toContain('Resume the draft')
})

test("with a draft, Magma's preset opens from its card, and the toast that follows brings the draft back", () => {
  motion(true)
  const studio = startStudio()
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  const opened = intro(studio)
  expect(starts().querySelector('header mds-text[tag="p"]')?.textContent).toBe(
    'Each start begins another work: the toast that follows brings your draft back.',
  )
  expect(labels(cardOf("Magma's preset"))).toEqual(["Open Magma's preset", 'Import a preset'])
  const open = cardOf("Magma's preset").querySelector<HTMLElement>('mds-card-footer mds-button')!
  expect([open.getAttribute('variant'), open.getAttribute('tone')]).toEqual(['primary', 'weak'])
  open.click()
  expect(studio.config.value).toEqual(bundled())
  expect(studio.lastOpening.value).not.toBeNull()
  expect(opened).toEqual([colours])
})

test('a ready theme shows its colours by role as swatches, and opens a theme of the product', () => {
  motion(true)
  const studio = startStudio()
  const opened = intro(studio)
  const editorial = cardOf('editorial')
  // two rows of mds-swatch under their captions, each named by its role, its value the colour
  const rows = [...editorial.querySelectorAll('mds-card-content > div')].map((row) => ({
    caption: row.querySelector('mds-text[typography="label"]')?.textContent,
    roles: [...row.querySelectorAll('mds-swatch')].map((one) => one.getAttribute('label')),
  }))
  expect(rows).toEqual([
    { caption: 'Backgrounds and text', roles: ['surface-overlay', 'surface-default', 'surface-sunken', 'text-muted', 'text-default'] },
    { caption: 'Accents', roles: ['accent-emphasis', 'accent-surface', 'ai-emphasis', 'ai-surface'] },
  ])
  for (const swatch of editorial.querySelectorAll('mds-swatch')) {
    expect(swatch.getAttribute('color')).toMatch(/^#[0-9a-f]{6}$/i)
    expect([swatch.getAttribute('shape'), swatch.getAttribute('size'), swatch.hasAttribute('tooltip')]).toEqual(['square', 'lg', true])
    // a row of swatches, at the distance of the markers
    expect(swatch.parentElement?.className).toContain('gap-between-markers')
  }
  button('Start from editorial').click()
  expect(studio.selectedName.value).toBe('tone.myeditorial')
  expect(studio.themeChoices.value.names).toEqual({ myeditorial: 'my-editorial' })
  expect(opened).toEqual([colours])
})

test('a brand colour opens a theme of the product from the colour, on Colours', async () => {
  motion(true)
  const studio = startStudio()
  const opened = intro(studio)
  const field = cardOf('A brand colour').querySelector('mds-input[type="color"]')!
  expect(field.closest('mds-input-field')?.getAttribute('label')).toBe('Brand colour')
  field.dispatchEvent(new CustomEvent('mdsInputChange', { detail: { value: '#aa3311' } }))
  await act(() => undefined)
  button('Start from this colour').click()
  const brand = studio.selectedName.value
  expect(brand).toMatch(/^brand\./)
  expect(studio.config.value.colors.find(({ name }) => name === brand)?.color).toBe('#aa3311')
  expect(opened).toEqual([colours])
})

test('the preset of a project opens from its file; one the schema refuses stays, the section says why', async () => {
  motion(true)
  const studio = startStudio()
  const opened = intro(studio)
  const picker = starts().querySelector<HTMLInputElement>('input[type="file"]')!
  const clicked = vi.spyOn(picker, 'click').mockImplementation(() => undefined)
  button('Import a preset').click()
  expect(clicked).toHaveBeenCalled()
  const pick = async (text: string) => {
    // a file as the state reads it: its name and its text (jsdom's File has no text())
    Object.defineProperty(picker, 'files', {
      configurable: true,
      value: [{ name: 'product.json', text: async () => text }],
    })
    await act(async () => {
      picker.dispatchEvent(new Event('change'))
      await new Promise((done) => setTimeout(done, 0))
    })
  }
  const product = { ...bundled(), smooth: true }
  await pick(JSON.stringify(product))
  await vi.waitFor(() => expect(opened).toEqual([colours]))
  expect(studio.config.value).toEqual(product)
  await pick('{ "colors": [] }')
  await vi.waitFor(() =>
    expect(starts().querySelector('mds-banner[variant="error"]')?.textContent).toMatch(/^Could not load product.json/),
  )
  expect(opened).toEqual([colours])
})

test('opened at its starts, the page brings the section to its top', async () => {
  motion(true)
  const brought: Element[] = []
  const scroll = vi.fn(function (this: Element) {
    brought.push(this)
  })
  Element.prototype.scrollIntoView = scroll
  try {
    intro(startStudio(), 'en', 'starts')
    // the effect runs once the page painted
    await vi.waitFor(() => expect(brought[0]?.id).toBe(STARTS_ID))
    expect(scroll).toHaveBeenCalledWith({ block: 'start' })
  } finally {
    delete (Element.prototype as Partial<Element>).scrollIntoView
  }
})

// the parts of the theme, in the order of the stages, from Colours to the full review
// (studio.object-model.md, section 5; the opening went in #1649), each with what it is in the theme
// and the link that opens its view, in the primary weak tone (vittorio, 2026-11-27): the section
// tells the architecture of the theme, and that any part opens alone (vittorio, 2026-12-10)
test('the parts of the theme in order, each with what it is and the link that opens it', () => {
  intro()
  const work = within(root).getByRole('region', { name: 'The parts of the theme' })
  const rows = within(work).getAllByRole('listitem')
  const row = (one: Element) => ({
    caption: one.querySelector('mds-text[typography="caption"]')?.textContent,
    name: one.querySelector('mds-text[tag="h3"]')?.textContent,
    link: [textOf(one.querySelector('mds-button')), one.querySelector('mds-button')?.getAttribute('href')],
  })
  expect(rows.map(row)).toEqual([
    { caption: 'Part 1', name: 'Colors', link: ['Shape the colours', '#/colours'] },
    { caption: 'Part 2', name: 'Weights', link: ['Balance the weights', '#/weights'] },
    { caption: 'Part 3', name: 'Themes', link: ['Edit the themes', '#/themes'] },
    { caption: 'Part 4', name: 'Exceptions', link: ['Decide the exceptions', '#/exceptions'] },
    { caption: 'The whole theme', name: 'Full review', link: ['Check the whole theme', '#/full-review'] },
  ])
  // each link named by the work it opens on its part, not by the view (vittorio, 2026-12-10)
  expect(rows.some((one) => textOf(one.querySelector('mds-button'))?.startsWith('Open'))).toBe(false)
  expect(work.querySelector('header mds-text[tag="p"]')?.textContent).toBe(
    'The theme your product takes from Magma is made of parts, each built on the one before. Open the one you need: if your colours already suit you, work on the weights alone, or go straight to the exceptions.',
  )
  // the rows close with a rule under the last, as each opens with one (vittorio, 2026-12-10)
  expect([...work.querySelector('ol')!.classList]).toEqual(expect.arrayContaining(['border-b', 'border-border-muted', 'pb-inline']))
  expect(rows.every((one) => one.classList.contains('border-t'))).toBe(true)
  // the stages are those of the table of the pages, in its order
  expect(FLOW.map(({ route }) => hrefOf(route))).toEqual(STAGES.map(({ route }) => hrefOf(route)))
  // each says what it does; its link an action, in the primary weak tone; its icon in an
  // mds-avatar of the primary weak tone, a colour and a ground of its own (a bare mds-icon came
  // out black, vittorio, 2026-12-10)
  for (const [index, one] of rows.entries()) {
    expect(one.querySelector('mds-text[typography="detail"]')?.textContent).toBeTruthy()
    const link = one.querySelector('mds-button')!
    expect([link.getAttribute('variant'), link.getAttribute('tone')]).toEqual(['primary', 'weak'])
    const icon = one.querySelector('mds-avatar')!
    expect([icon.getAttribute('icon'), icon.getAttribute('variant'), icon.getAttribute('tone')]).toEqual([
      FLOW[index].icon, 'primary', 'weak',
    ])
  }
  expect(work.querySelector('li mds-icon')).toBeNull()
})

// a part in one row from --container-stage-row of the section (its criterion in tailwind.css);
// narrower, the name and the sentence one under the other beside the icon, the link under them at
// the distance of an action from its text: at 320px the link of the last stage overflowed by 27px.
// The links all as wide as the widest, on one level (vittorio, 2026-12-10): each row a subgrid of
// the list, the column of the links one for all the rows, each link stretched over it
test('a part stands in one row only where the section holds it, its link as wide as the others', () => {
  intro()
  const work = within(root).getByRole('region', { name: 'The parts of the theme' })
  expect(work.classList).toContain('@container/stages')
  const list = work.querySelector('ol')!
  expect(list.classList).toContain('grid-cols-[auto_auto_minmax(0,1fr)]')
  expect(list.classList).toContain('@min-stage-row/stages:grid-cols-[auto_auto_minmax(0,1fr)_auto]')
  for (const row of list.querySelectorAll('li')) {
    expect([...row.classList]).toEqual(expect.arrayContaining(['col-span-full', 'grid-cols-subgrid']))
    // narrower: the icon beside three rows, the name and the sentence over two columns, the link
    // in the column of the links, at content-actions from the sentence
    expect(row.querySelector('mds-avatar')!.classList).toContain('row-span-3')
    expect(row.querySelector('mds-text[typography="part"]')!.parentElement!.classList).toContain('col-span-2')
    const sentence = row.querySelector('mds-text[typography="detail"]')!
    expect([...sentence.classList]).toEqual(expect.arrayContaining(['col-span-2', 'mt-title-content']))
    const link = row.querySelector('mds-button')!
    expect([...link.classList]).toEqual(expect.arrayContaining(['justify-self-stretch', 'mt-content-actions']))
  }
})

// what else the bar holds, beside the stages: Groups, the Theme section, the rules; each a link,
// since on a narrow screen the bar folds them into its menu (#1649)
test('the line under the parts names what else the bar holds, each a link to its page', () => {
  intro()
  const work = within(root).getByRole('region', { name: 'The parts of the theme' })
  const line = work.querySelector(':scope > mds-text[typography="detail"]')!
  expect(line.textContent).toBe(
    'Also in the bar: Groups, with the settings of the preset and of its groups; the Theme section, where you judge the theme on a page of a product; the rules of Magma, read only.',
  )
  expect([...line.querySelectorAll('mds-link')].map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Groups', '#/groups'],
    ['the Theme section', '#/theme'],
    ['rules', '#/behavior/design-language'],
  ])
})

test('the introduction speaks Italian from its own catalogue, the names of the stages from the studio', () => {
  motion(true)
  intro(startStudio(), 'it')
  const heroIt = within(root).getByRole('region', { name: 'Il tema del tuo prodotto, leggibile da tutti' })
  expect(textOf(heroIt.querySelector('mds-button'))).toBe('Apri il preset di Magma')
  const startsIt = within(root).getByRole('region', { name: 'Scegli da dove partire' })
  expect(cardTitles(startsIt)).toEqual(['Un colore di brand', 'business', 'editorial', 'Il preset di Magma'])
  expect(startsIt.querySelectorAll('mds-card-content > mds-text[typography="detail"]')[2]?.textContent).toBe(
    'Comincia il tuo tema da un tema pronto dagli sfondi più caldi, in chiaro e scuro: lavori su una sua copia.',
  )
  expect(textOf(button('Parti da editorial'))).toBe('Parti da editorial')
  expect(textOf(button('Importa un preset'))).toBe('Importa un preset')
  expect(within(startsIt).getAllByText('Sfondi e testo')).toHaveLength(2)
  const work = within(root).getByRole('region', { name: 'Le parti del tema' })
  const names = within(work).getAllByRole('listitem').map((one) => textOf(one.querySelector('mds-button')))
  expect(names).toEqual([
    'Regola i colori', 'Bilancia i pesi', 'Modifica i temi', 'Decidi le eccezioni', 'Verifica il tema intero',
  ])
  expect(work.querySelector(':scope > mds-text[typography="detail"]')?.textContent).toBe(
    'Nella barra anche: Gruppi, con le impostazioni del preset e dei suoi gruppi; la sezione Tema, dove giudichi il tema su una pagina di prodotto; le regole di Magma, in sola lettura.',
  )
})
