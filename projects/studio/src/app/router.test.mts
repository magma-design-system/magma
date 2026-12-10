import { expect, test } from 'vitest'

import { HOME } from '../shared/routes/routes.js'
import { createRouter, memoryLocation } from './router.js'

// The router follows a location: in memory here, as for a host that owns the address of its page
// (#695)
test('the router opens the page of the address, else the first page, its address written in place', () => {
  const themes = memoryLocation('#/themes/editorial')
  expect(createRouter({ location: themes }).route.value).toEqual({ section: 'themes', theme: 'editorial' })
  expect(themes.entries).toEqual(['#/themes/editorial'])

  for (const start of ['', '#', '#/colors/nothing']) {
    const location = memoryLocation(start)
    expect(createRouter({ location }).route.value).toEqual(HOME)
    // replaced, not added: back does not lead to an address that names nothing
    expect(location.entries).toEqual(['#/introduction'])
  }
})

test('navigate opens a page as its link does; replace writes its address in place', () => {
  const location = memoryLocation('#/introduction')
  const router = createRouter({ location })
  router.navigate({ section: 'scale', formula: 'wcag3', name: 'tone' })
  expect(router.route.value).toEqual({ section: 'scale', formula: 'wcag3', name: 'tone' })
  expect(location.entries).toEqual(['#/introduction', '#/colours/scale/wcag3/tone'])

  // a choice made in the Theme section: no page to go back to
  router.navigate({ section: 'theme' })
  router.navigate({ section: 'theme', theme: 'editorial', mode: 'dark' }, { replace: true })
  expect(router.route.value).toEqual({ section: 'theme', theme: 'editorial', mode: 'dark' })
  expect(location.entries).toEqual(['#/introduction', '#/colours/scale/wcag3/tone', '#/theme/editorial/dark'])

  // the page shown again writes nothing
  router.navigate({ section: 'theme', theme: 'editorial', mode: 'dark' })
  expect(location.entries).toHaveLength(3)
})

test('the router follows the address from outside, and leaves alone a hash that is no address', () => {
  const location = memoryLocation('#/colors/palette')
  const router = createRouter({ location })
  // a link followed, back or forward
  location.go('#/behavior/patterns')
  expect(router.route.value).toEqual({ section: 'behavior', page: 'patterns' })

  // the anchor of a heading of the page that hosts the studio (Starlight): the page stays, and
  // so does the anchor
  location.go('#the-colors-of-a-theme')
  expect(router.route.value).toEqual({ section: 'behavior', page: 'patterns' })
  expect(location.read()).toBe('#the-colors-of-a-theme')

  // an address of the studio that names no page opens the first page, in place
  location.go('#/colors/nothing')
  expect(router.route.value).toEqual(HOME)
  expect(location.read()).toBe('#/introduction')

  // once disposed, it follows nothing
  router.dispose()
  location.go('#/colors/groups')
  expect(router.route.value).toEqual(HOME)
})

// #1402: the Start page is the introduction (GLOSSARY.md, decision 13); its address of before
// opens it, and the address of the introduction takes its place
test('an alias opens its page and writes the address of the page in its place', () => {
  const location = memoryLocation('#/start')
  const router = createRouter({ location })
  expect(router.route.value).toEqual({ section: 'introduction' })
  expect(location.entries).toEqual(['#/introduction'])
  location.go('#/themes')
  location.go('#/start')
  expect(router.route.value).toEqual({ section: 'introduction' })
  // in place: back leads to the page before it, not to the alias
  expect(location.entries).toEqual(['#/introduction', '#/themes', '#/introduction'])
  // 2026-11-30: the address of the opening opens the introduction at its starts, which took its
  // place
  location.go('#/opening')
  expect(router.route.value).toEqual({ section: 'introduction', at: 'starts' })
  expect(location.read()).toBe('#/introduction/starts')
  // #1403: the address of the Palette opens Colours, which took its place
  location.go('#/colors/palette')
  expect(router.route.value).toEqual({ section: 'colours' })
  expect(location.read()).toBe('#/colours')
  // and the address of Contrast scales opens the page of the default scale
  location.go('#/colors/contrast-scales')
  expect(router.route.value).toEqual({ section: 'scale', formula: 'wcag3', name: 'default' })
  expect(location.read()).toBe('#/colours/scale/wcag3/default')
  // #1404: the addresses of Themes and Contrast check open the stage Themes and the full review
  location.go('#/colors/themes')
  expect(router.route.value).toEqual({ section: 'themes' })
  expect(location.read()).toBe('#/themes')
  location.go('#/colors/contrast-check')
  expect(router.route.value).toEqual({ section: 'full-review' })
  expect(location.read()).toBe('#/full-review')
})
