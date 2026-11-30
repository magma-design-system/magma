import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type Page } from 'playwright'
import { afterAll, beforeAll, expect, test } from 'vitest'

import { writeSite } from '../build/site.ts'

// The studio as a static site (site.ts), served as GitHub Pages serves it: files only, no Vite,
// under the path of the project site. Each page opens with the icons and the fonts of Magma and
// asks for nothing the site does not hold, the API of the command included. Written from the
// build `nx run studio:test` makes first, in the Playwright Chromium.

const root = fileURLToPath(new URL('..', import.meta.url))
const built = existsSync(path.join(root, 'dist'))

/** The path of https://magma-design-system.github.io/magma/studio/ */
const BASE = '/magma/studio/'

/** The content types a static host gives by extension: a module script needs its own. */
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
}

let out: string
let server: Server
let browser: Browser
let origin: string

beforeAll(async () => {
  if (!built) return
  out = mkdtempSync(path.join(tmpdir(), 'studio-site-'))
  writeSite(root, out)
  server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://site').pathname)
    const file = pathname.startsWith(BASE)
      ? path.join(out, pathname.slice(BASE.length) || 'index.html')
      : undefined
    if (!file?.startsWith(out + path.sep) || !existsSync(file) || statSync(file).isDirectory()) {
      res.statusCode = 404
      res.end()
      return
    }
    res.setHeader('content-type', TYPES[path.extname(file)] ?? 'application/octet-stream')
    res.end(readFileSync(file))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  browser = await chromium.launch()
}, 60_000)

afterAll(async () => {
  await browser?.close()
  server?.close()
  if (out) rmSync(out, { recursive: true, force: true })
})

// the studio on its first page, the Start page, whose hero paints a page of a product in an
// iframe, and on the Theme section, which shows the scene in an iframe, and the pages those
// frames show; each with the documents it loads (the folder of the site is the studio, as the
// links of the docs site give it)
test.skipIf(!built).each([
  ['', ['', 'hero.html']],
  ['#/theme', ['', 'scene.html']],
  ['scene.html', ['scene.html']],
  ['groups.html', ['groups.html']],
])(
  'the page %s opens with the icons and the fonts of Magma, nothing missing',
  async (page, pages) => {
    const context = await browser.newContext()
    const tab = await context.newPage()
    const problems: string[] = []
    const served: string[] = []
    tab.on('response', (response) => {
      if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`)
      else served.push(new URL(response.url()).pathname)
    })
    tab.on('requestfailed', (request) =>
      problems.push(`${request.failure()?.errorText} ${request.url()}`),
    )
    tab.on('console', (message) => {
      if (message.type() === 'error') problems.push(`console: ${message.text()}`)
    })
    tab.on('pageerror', (error) => problems.push(`page: ${error.message}`))
    await tab.goto(`${origin}${BASE}${page}`, { waitUntil: 'networkidle' })
    // mds-icon asks for an icon only once its component has rendered and IndexedDB has said it
    // holds no copy: on a runner with a slow disk that answer comes after the network has been
    // idle for 500 ms, and counted at networkidle the icons were none (#1312: IndexedDB delayed
    // by a second reproduces it). The test waits for the first one instead
    await expect
      .poll(() => served.some((one) => one.startsWith(`${BASE}svg/`)), { timeout: 30_000 })
      .toBe(true)
    const fonts = await tab.evaluate(async () => {
      await document.fonts.ready
      return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family)
    })
    await context.close()

    expect(problems).toEqual([])
    for (const one of pages) expect(served).toContain(`${BASE}${one}`)
    expect(served.filter((one) => one.startsWith(`${BASE}svg/`)).length).toBeGreaterThan(0)
    expect(
      served.filter((one) => one.startsWith(`${BASE}node_modules/@fontsource/`)).length,
    ).toBeGreaterThan(0)
    expect(fonts.length).toBeGreaterThan(0)
  },
  60_000,
)

// The stage Colours (the layout of 2026-11-30): the list of the families, then the whole palette
// in place of the family, or the controls of the family and its scene, each a region of its own.
// Under the desktop of Magma one region at a time, chosen from the tab bar at the bottom.
const LIST = '#colours-list'
const REGION = (id: string) => `[data-colours-region="${id}"]`
const TAB = (id: string) => `mds-tab-bar-item[data-region="${id}"]`

/**
 * The stages with a list beside, by their address and their title: Colours (the whole palette, its
 * first state), Themes and the full review (#1403, #1404).
 */
const PAGES_OF_COLORS = [
  { hash: '#/colours', label: 'Colors' },
  { hash: '#/themes', label: 'Themes' },
  { hash: '#/full-review', label: 'Full review' },
]

/** A page of Colors in the tab, once its title is the one of the page and its components are up. */
async function openColors (tab: Page, hash: string): Promise<void> {
  const label = PAGES_OF_COLORS.find((page) => page.hash === hash)!.label
  await tab.evaluate((next) => { location.hash = next }, hash)
  await tab.waitForFunction((title) => {
    const heading = document.querySelector('main mds-text[tag="h1"]')
    const section = heading?.closest('main')?.parentElement
    return (
      heading?.textContent?.trim() === title &&
      !heading.closest('[hidden]') &&
      [...(section?.querySelectorAll('*') ?? [])].every(
        (el) => !el.localName.includes('-') || el.hasAttribute('hydrated'),
      )
    )
  }, label)
  await tab.evaluate(() => document.fonts.ready)
}

/** Whether the element the selector names is drawn: it and its ancestors take a box. */
const drawn = (tab: Page, selector: string) => tab.locator(selector).isVisible()

/** The elements of the page that scroll sideways, but a block of code and the matrix of the palette. */
const scrollingSideways = (tab: Page) =>
  tab.evaluate(() =>
    [...document.querySelector('.studio-section')!.querySelectorAll('*')]
      .filter(
        (el) =>
          el.localName !== 'pre' &&
          !el.hasAttribute('data-scrolls') &&
          ['auto', 'scroll'].includes(getComputedStyle(el).overflowX) &&
          el.scrollWidth > el.clientWidth + 1,
      )
      // named by its tags, attributes and all, without its content
      .map((el) => {
        const tags = (el.cloneNode(false) as Element).outerHTML
        return `${tags} ${el.scrollWidth}/${el.clientWidth}`
      }),
  )

// The stages with a list beside on a phone (#1311): none scrolls sideways, a block of code and the
// matrix of the palette scrolling inside their own frame (WCAG 1.4.10 lets a table of two
// dimensions scroll), nor does the document. Colours shows one region at a time: the palette
// first, the list hidden; a family opened from the palette shows its controls, the tab bar the
// scene and the list.
test.skipIf(!built)(
  'on a phone no page of Colors scrolls sideways, and the tab bar of Colours shows one region at a time',
  async () => {
    const context = await browser.newContext({ viewport: { width: 320, height: 700 } })
    const tab = await context.newPage()
    await tab.goto(`${origin}${BASE}`, { waitUntil: 'networkidle' })
    const sideways: Record<string, string[]> = {}
    for (const { hash } of PAGES_OF_COLORS) {
      await openColors(tab, hash)
      sideways[hash] = await scrollingSideways(tab)
    }
    expect(sideways).toEqual(Object.fromEntries(PAGES_OF_COLORS.map(({ hash }) => [hash, []])))

    await openColors(tab, '#/colours')
    expect(await drawn(tab, REGION('palette'))).toBe(true)
    expect(await drawn(tab, LIST)).toBe(false)
    expect(await drawn(tab, 'mds-tab-bar')).toBe(true)
    await tab.click(`${REGION('palette')} tr[data-family="status.info"] th mds-link`)
    await tab.waitForFunction(
      () => document.querySelector('#palette-color-title')?.textContent?.trim() === 'status.info',
    )
    const shown = async () => {
      const regions: string[] = []
      for (const one of ['list', 'edit', 'scene']) if (await drawn(tab, REGION(one))) regions.push(one)
      return regions
    }
    expect(await shown()).toEqual(['edit'])
    expect(await scrollingSideways(tab)).toEqual([])
    await tab.click(TAB('scene'))
    await tab.locator(REGION('scene')).waitFor({ state: 'visible' })
    expect(await shown()).toEqual(['scene'])
    expect(await scrollingSideways(tab)).toEqual([])
    await tab.click(TAB('list'))
    await tab.locator(LIST).waitFor({ state: 'visible' })
    expect(await shown()).toEqual(['list'])
    expect(await tab.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await context.close()
  },
  120_000,
)

test.skipIf(!built)('on a desktop Colours stands in three regions: the list, the controls, the scene', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const tab = await context.newPage()
  await tab.goto(`${origin}${BASE}`, { waitUntil: 'networkidle' })
  await openColors(tab, '#/colours')
  const boxes = (selectors: string[]) =>
    tab.evaluate(
      (all) =>
        all.map((one) => {
          const box = document.querySelector(one)!.getBoundingClientRect()
          return { left: box.left, right: box.right, top: box.top, width: box.width }
        }),
      selectors,
    )
  // the whole palette beside the list, as wide as the controls and the scene
  const [list, palette] = await boxes([LIST, REGION('palette')])
  expect(await drawn(tab, 'mds-tab-bar')).toBe(false)
  expect(list.left).toBe(0)
  expect(palette.left).toBe(list.right)
  expect(palette.top).toBe(list.top)
  // a family: its controls, then its scene, the widest
  await tab.click(`${LIST} mds-button[label="info"]`)
  await tab.waitForFunction(
    () => document.querySelector('#palette-color-title')?.textContent?.trim() === 'status.info',
  )
  const [, edit, scene] = await boxes([LIST, REGION('edit'), REGION('scene')])
  expect(edit.left).toBe(list.right)
  expect(scene.left).toBe(edit.right)
  expect(scene.top).toBe(list.top)
  expect(scene.width).toBeGreaterThan(edit.width)
  await context.close()
}, 60_000)
