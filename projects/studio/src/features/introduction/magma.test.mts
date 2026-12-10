import { afterEach, expect, test, vi } from 'vitest'

import { startMagma } from './magma.js'

// The magma behind the band of the introduction (magma.ts): with no WebGL it stands aside, and the
// band keeps its own fill. Its drawing is seen on the render, in a browser (jsdom draws no WebGL).

afterEach(() => {
  vi.restoreAllMocks()
})

test('with no WebGL the magma stands aside, and the band keeps its fill', () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  const band = document.createElement('section')
  const canvas = document.createElement('canvas')
  band.append(canvas)
  expect(startMagma(canvas, band)).toBeNull()
})
