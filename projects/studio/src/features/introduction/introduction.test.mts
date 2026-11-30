import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { h, render } from 'preact'
import { act, isInaccessible, within } from '@testing-library/preact'
import committedConfig from '@maggioli-design-system/design-tokens/.magma-design-tokensrc.json'
import { DEFAULT_TARGETS } from '@maggioli-design-system/design-tokens/src/lib/contrast-gate.js'
import { TEXT_ROLES } from '@maggioli-design-system/design-tokens/src/lib/text-role.mjs'

import { LangProvider } from '../../shared/i18n/i18n.js'
import { hrefOf, STAGES, type Route } from '../../shared/routes/routes.js'
import { bundled, updateConfig, type StudioState } from '../../state/studio.js'
import { inStudio, startStudio } from '../../../test/studio.mjs'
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
import { textOf } from '../../../test/text.mjs'

// The introduction (introduction.tsx; the Start page until #1402), the home of the studio: a hero
// whose play, once, is the engine of the studio on the configuration of Magma drawn pale, its text
// pinned to pale steps and the ramp of its accent faded, then brought back, told by three trays
// around the banner it paints, and its main action, the draft resumed or Magma's preset opened;
// then the starts of the work (starts.tsx, the opening until 2026-11-30); then the stages in
// order, each with what it does and its link.
// jsdom does not upgrade the Magma components: the tests read the markup the page writes, the
// native elements by their role and name, the Magma ones by their tag and attributes.

const root = document.createElement('div')
document.body.append(root)
// the state the page is drawn in, and the addresses it leads to once a start opened the work
let studio: StudioState
let opened: Route[] = []
beforeEach(() => {
  // not served by a command: the studio starts from the configuration it bundles
  vi.stubGlobal('fetch', () => Promise.reject(new Error('no server')))
  localStorage.clear()
  studio = startStudio()
  opened = []
})
afterEach(() => {
  render(null, root)
  studio.dispose()
  vi.unstubAllGlobals()
})

/** The introduction in the studio of the test, as the shell draws it. */
const page = (props: { at?: 'starts' } = {}) =>
  inStudio(studio, h(IntroductionPage, { onOpen: (route: Route) => void opened.push(route), ...props }))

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
  render(page(), root)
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

test('with less motion asked, the play does not run by itself: the banner stands fixed, with Replay', async () => {
  motion(true)
  showHero()
  await vi.waitFor(() => expect(verdict()).toBe('All contrasts are OK'))
  expect(open()).toEqual(['fixed'])
  expect(phase()).toBe('fixed')
  // the one control of the play; the other of the hero is its way out, a link
  expect([...stage().querySelectorAll('mds-button, input, button')]).toEqual([replay()])
  // beside it, in the hero, its main action alone (starts.tsx)
  expect([...hero().querySelectorAll('mds-button:not([href]), input, button')].map((one) => textOf(one))).toEqual([
    "Open Magma's preset",
    'Replay',
  ])
  await new Promise((done) => setTimeout(done, 600))
  expect(open()).toEqual(['fixed'])
})

// written with Magma wherever Magma has the component: a list of text is an mds-list; the stages
// stay a list of the platform, since an mds-list-item holds text only and a stage holds a title, a
// sentence and a link
test('the introduction uses the lists of Magma where they hold what it writes', () => {
  motion(true)
  render(page(), root)
  expect(root.querySelectorAll('ul, a')).toHaveLength(0)
  // what the studio offers, lines of text: the items of an mds-list
  const features = FEATURES.map((feature) => within(root).getByText(feature))
  expect(features.map((one) => [one.localName, one.parentElement?.localName])).toEqual(
    FEATURES.map(() => ['mds-list-item', 'mds-list']),
  )
})

// the main action of the hero (decided on 2026-11-30): the draft resumed at the stage it was on,
// with how many changes and where, when the work has one; else Magma's preset, opened on Colours
test('the hero opens Magma\'s preset when the work has no draft, and resumes the draft when it has one', () => {
  motion(true)
  render(page(), root)
  const action = () => [...hero().querySelectorAll<HTMLElement>('header mds-button')]
  expect(action().map((one) => textOf(one))).toEqual(["Open Magma's preset"])
  expect(hero().querySelector('[data-draft]')).toBeNull()
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  action()[0].click()
  expect(studio.config.value).toEqual(bundled())
  expect(opened).toEqual([{ section: 'colours' }])

  // a draft: one change, on Weights
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  studio.workPlace.value = '#/weights'
  render(null, root)
  render(page(), root)
  expect(action().map((one) => textOf(one))).toEqual(['Resume the draft'])
  expect(hero().querySelector('[data-draft] mds-text')?.textContent).toBe('1 change, you were on Weights')
  action()[0].click()
  expect(opened.at(-1)).toEqual({ section: 'weights' })
  // the work is not touched
  expect(studio.config.value.smooth).toBe(true)
})

// the stages in order, from Colours to the full review (studio.object-model.md, section 5; the
// opening went on 2026-11-30, its starts stand above), each with what it does and the link that
// opens it, in the primary weak tone (vittorio, 2026-11-27)
test('the stages in order, each with what it does and the link that opens it', () => {
  render(page(), root)
  const work = within(root).getByRole('region', { name: 'How the work goes' })
  const rows = within(work).getAllByRole('listitem')
  const row = (one: Element) => ({
    caption: one.querySelector('mds-text[typography="caption"]')?.textContent,
    name: one.querySelector('mds-text[tag="h3"]')?.textContent,
    link: [textOf(one.querySelector('mds-button')), one.querySelector('mds-button')?.getAttribute('href')],
  })
  expect(rows.map(row)).toEqual([
    { caption: 'Stage 1', name: 'Colors', link: ['Open Colors', '#/colours'] },
    { caption: 'Stage 2', name: 'Weights', link: ['Open Weights', '#/weights'] },
    { caption: 'Stage 3', name: 'Themes', link: ['Open Themes', '#/themes'] },
    { caption: 'Stage 4', name: 'Exceptions', link: ['Open Exceptions', '#/exceptions'] },
    { caption: 'After the stages', name: 'Full review', link: ['Open Full review', '#/full-review'] },
  ])
  // the stages are those of the table of the pages, in its order
  expect(FLOW.map(({ route }) => hrefOf(route))).toEqual(STAGES.map(({ route }) => hrefOf(route)))
  // each says what it does; its link an action, in the primary weak tone
  for (const one of rows) {
    expect(one.querySelector('mds-text[typography="detail"]')?.textContent).toBeTruthy()
    const link = one.querySelector('mds-button')!
    expect([link.getAttribute('variant'), link.getAttribute('tone')]).toEqual(['primary', 'weak'])
  }
})

test('the introduction speaks Italian from its own catalogue, the names of the stages from the studio', () => {
  motion(true)
  render(h(LangProvider, { value: 'it' }, page()), root)
  const heroIt = within(root).getByRole('region', { name: 'Il tema del tuo prodotto, leggibile da tutti' })
  expect(textOf(heroIt.querySelector('header mds-button'))).toBe('Apri il preset di Magma')
  const starts = within(root).getByRole('region', { name: 'Da dove parti' })
  expect(titles(starts)).toEqual(['Il preset di Magma', 'Un colore di brand', 'business', 'editorial'])
  expect(button('Parti da editorial')).toBeDefined()
  expect(button('Importa un preset')).toBeDefined()
  expect(starts.querySelector('mds-card-content mds-text[typography="label"]')?.textContent).toBe('Fondo e testo')
  const work = within(root).getByRole('region', { name: 'Come si lavora' })
  const names = within(work).getAllByRole('listitem').map((one) => textOf(one.querySelector('mds-button')))
  expect(names).toEqual([
    'Apri Colori', 'Apri Pesi', 'Apri Temi', 'Apri Eccezioni', 'Apri Giro completo',
  ])
})

// ---- the starts of the work, under the hero (2026-11-30: the view Opening until then) ----

/** The region of the starts, the cards in it and their titles. */
const startsRegion = () => within(root).getByRole('region', { name: 'Where you start' })
// each start an mds-card, its title in its header
const cardsOf = (scope: HTMLElement) => [...scope.querySelectorAll('mds-card')]
const titleOf = (card: Element) => card.querySelector('mds-card-header mds-text[tag="h3"]')?.textContent
const titles = (scope: HTMLElement) => cardsOf(scope).map(titleOf)
const button = (label: string) =>
  [...root.querySelectorAll<HTMLElement>('mds-button')].find((one) => textOf(one) === label)!
const card = (title: string) => cardsOf(startsRegion()).find((one) => titleOf(one) === title)!
// the actions of a start, in the footer of its card
const actions = (title: string) =>
  [...card(title).querySelectorAll('mds-card-footer mds-button')].map((one) => textOf(one))

test('the starts stand under the hero, as cards: Magma\'s preset, a brand colour, the ready themes', () => {
  motion(true)
  render(page(), root)
  const starts = startsRegion()
  // right under the hero, before the stages
  expect(hero().compareDocumentPosition(starts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(starts.compareDocumentPosition(within(root).getByRole('region', { name: 'How the work goes' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(titles(starts)).toEqual(["Magma's preset", 'A brand colour', 'business', 'editorial'])
  // cards of one height, each with its icon in its header
  expect(cardsOf(starts).map((one) => [one.querySelector('mds-card-header mds-icon')?.getAttribute('name'), one.classList.contains('h-full')])).toEqual([
    ['mi/baseline/inventory-2', true],
    ['mi/baseline/colorize', true],
    ['mi/baseline/theater-comedy', true],
    ['mi/baseline/theater-comedy', true],
  ])
  expect(cardsOf(starts)[0].parentElement?.classList.contains('auto-rows-fr')).toBe(true)
  // with no draft the hero opens Magma's preset: its card keeps the import alone, and no card is
  // the draft
  expect(actions("Magma's preset")).toEqual(['Import a preset'])
  expect(starts.textContent).not.toContain('draft back')
})

test('with a draft the card of Magma\'s preset opens it too, and the draft is in the hero alone', () => {
  motion(true)
  updateConfig(studio, (draft) => {
    draft.smooth = true
  })
  render(page(), root)
  expect(actions("Magma's preset")).toEqual(["Open Magma's preset", 'Import a preset'])
  expect(titles(startsRegion())).not.toContain('Your draft')
  button("Open Magma's preset").click()
  expect(studio.config.value).toEqual(bundled())
  expect(opened).toEqual([{ section: 'colours' }])
})

test('a ready theme shows its colours by role and opens a theme of the product on Colours', () => {
  motion(true)
  render(page(), root)
  const editorial = card('editorial')
  expect(editorial.querySelector('mds-card-content mds-text[tag="p"]')?.textContent).toBe(
    'bisque, accent secondary; light and dark',
  )
  // its grounds and texts, its accents: data painted inline, each named by its role
  const rows = [...editorial.querySelectorAll('[role="list"]')]
  expect(rows.map((row) => row.previousElementSibling?.textContent)).toEqual(['Backgrounds and text', 'Accents'])
  expect([...rows[0].querySelectorAll('[data-role]')].map((one) => one.getAttribute('data-role'))).toEqual([
    'surface-overlay', 'surface-default', 'surface-sunken', 'text-muted', 'text-default',
  ])
  for (const one of editorial.querySelectorAll<HTMLElement>('[data-role]')) expect(one.style.background).not.toBe('')
  button('Start from editorial').click()
  expect(studio.selectedName.value).toBe('tone.myeditorial')
  expect(studio.themeChoices.value.names).toEqual({ myeditorial: 'my-editorial' })
  expect(opened).toEqual([{ section: 'colours' }])
})

test('a brand colour opens a theme of the product from the colour, on Colours', async () => {
  motion(true)
  render(page(), root)
  const field = card('A brand colour').querySelector('mds-input[type="color"]')!
  expect(field.closest('mds-input-field')?.getAttribute('label')).toBe('Brand colour')
  field.dispatchEvent(new CustomEvent('mdsInputChange', { detail: { value: '#aa3311' } }))
  await act(() => undefined)
  button('Start from this colour').click()
  const brand = studio.selectedName.value
  expect(brand).toMatch(/^brand\./)
  expect(studio.config.value.colors.find(({ name }) => name === brand)?.color).toBe('#aa3311')
  expect(opened).toEqual([{ section: 'colours' }])
})

test('the preset of a project opens from its file; one the schema refuses stays, the starts say why', async () => {
  motion(true)
  render(page(), root)
  const picker = root.querySelector<HTMLInputElement>('input[type="file"]')!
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
  await vi.waitFor(() => expect(opened).toEqual([{ section: 'colours' }]))
  expect(studio.config.value).toEqual(product)
  await pick('{ "colors": [] }')
  await vi.waitFor(() =>
    expect(startsRegion().querySelector('mds-banner[variant="error"]')?.textContent).toMatch(/^Could not load product.json/),
  )
  expect(opened).toEqual([{ section: 'colours' }])
})

// `#/introduction/starts`, and `#/opening`, the address of the view that went, which the router
// takes there: the page opens at its starts
test('opened at its starts, the introduction brings them to the top of the page', async () => {
  motion(true)
  const scrolled = vi.fn()
  const was = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = scrolled
  try {
    render(page(), root)
    await act(() => undefined)
    expect(scrolled).not.toHaveBeenCalled()
    render(page({ at: 'starts' }), root)
    await vi.waitFor(() => expect(scrolled).toHaveBeenCalledTimes(1))
    expect(scrolled.mock.contexts[0]).toBe(startsRegion())
  } finally {
    Element.prototype.scrollIntoView = was
  }
})
