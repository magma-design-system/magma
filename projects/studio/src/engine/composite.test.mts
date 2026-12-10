import { expect, test } from 'vitest'

import { lightness, measureCell, over, parseColor, ratio, type Rgba } from './composite.js'

// A colour the browser computes, laid over its ground and measured (#1472, composite.ts): what the
// page Band and track writes under each cell (features/band-and-track/), with no document.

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
})
