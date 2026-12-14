import { describe, it, expect, vi, afterEach } from 'vitest'
import { resizeCanvas, clearCanvas, setGlow, observeCanvasSize } from './hidpiCanvas.js'

function fakeCanvas(offsetWidth = 800, offsetHeight = 600) {
  const ctx = { setTransform: vi.fn(), clearRect: vi.fn(), save: vi.fn(), restore: vi.fn() }
  return { offsetWidth, offsetHeight, width: 300, height: 150, ctx, getContext: () => ctx }
}

/** Minimal matchMedia: records listeners so a DPR change can be fired by hand. */
function stubMatchMedia() {
  const queries = []
  vi.stubGlobal('matchMedia', (media) => {
    const listeners = new Set()
    const query = {
      media,
      listeners,
      addEventListener: (_, fn) => listeners.add(fn),
      removeEventListener: (_, fn) => listeners.delete(fn),
    }
    queries.push(query)
    return query
  })
  return queries
}

const disconnect = vi.fn()
class FakeResizeObserver {
  observe() {}
  disconnect() { disconnect() }
}

afterEach(() => {
  vi.unstubAllGlobals()
  disconnect.mockClear()
})

describe('resizeCanvas', () => {
  it('sizes the backing store by devicePixelRatio and scales the context', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    const canvas = fakeCanvas()
    resizeCanvas(canvas)
    expect(canvas.width).toBe(1600)
    expect(canvas.height).toBe(1200)
    expect(canvas.ctx.setTransform).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0)
  })

  it('rounds fractional ratios to whole device pixels', () => {
    vi.stubGlobal('devicePixelRatio', 1.25)
    const canvas = fakeCanvas(801, 601)
    resizeCanvas(canvas)
    expect(canvas.width).toBe(1001)
    expect(canvas.height).toBe(751)
  })
})

describe('clearCanvas', () => {
  it('clears the full backing store in device pixels', () => {
    const canvas = fakeCanvas()
    clearCanvas(canvas.ctx, canvas)
    expect(canvas.ctx.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0)
    expect(canvas.ctx.clearRect).toHaveBeenCalledWith(0, 0, 300, 150)
    expect(canvas.ctx.restore).toHaveBeenCalledOnce()
  })
})

describe('setGlow', () => {
  it('scales the blur radius by devicePixelRatio', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    const ctx = {}
    setGlow(ctx, 8)
    expect(ctx.shadowBlur).toBe(16)
  })
})

describe('observeCanvasSize', () => {
  it('resizes, redraws and re-arms the query when only the DPR changes', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
    vi.stubGlobal('devicePixelRatio', 1)
    const queries = stubMatchMedia()
    const canvas = fakeCanvas()
    const onResize = vi.fn()

    const cleanup = observeCanvasSize(canvas, onResize)
    expect(queries[0].media).toBe('(resolution: 1dppx)')

    vi.stubGlobal('devicePixelRatio', 2)
    queries[0].listeners.forEach((fn) => fn())

    expect(canvas.width).toBe(1600)
    expect(onResize).toHaveBeenCalledOnce()
    expect(queries[0].listeners.size).toBe(0)
    expect(queries[1].media).toBe('(resolution: 2dppx)')

    cleanup()
    expect(queries[1].listeners.size).toBe(0)
    expect(disconnect).toHaveBeenCalledOnce()
  })
})
