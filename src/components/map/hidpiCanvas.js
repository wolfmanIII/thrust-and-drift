/**
 * HiDPI support for the full-size map canvases.
 * The backing store is CSS size × devicePixelRatio and the context is scaled by
 * the same factor, so all drawing code keeps working in CSS pixels.
 * Logical size is `canvas.offsetWidth/Height` — never `canvas.width/height`.
 */

const getDpr = () => window.devicePixelRatio || 1

/**
 * Size the backing store to the current CSS size and DPR.
 * Assigning width/height resets the context state, so the scale is re-applied here.
 * @param {HTMLCanvasElement} canvas
 */
export function resizeCanvas(canvas) {
  const dpr = getDpr()
  canvas.width  = Math.round(canvas.offsetWidth * dpr)
  canvas.height = Math.round(canvas.offsetHeight * dpr)
  canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

/**
 * Clear the whole backing store, including any fractional-DPR edge pixels.
 * @param {CanvasRenderingContext2D} ctx
 * @param {HTMLCanvasElement} canvas
 */
export function clearCanvas(ctx, canvas) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.restore()
}

/**
 * Set a glow radius in CSS pixels. `shadowBlur` ignores the context transform.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} blur
 */
export function setGlow(ctx, blur) {
  ctx.shadowBlur = blur * getDpr()
}

/**
 * Keep a canvas sized to its CSS box and the current DPR.
 * The ResizeObserver does not fire when only the DPR changes (window moved to
 * another monitor), so a `resolution` media query covers that case.
 * @param {HTMLCanvasElement} canvas
 * @param {() => void} [onResize]  Called after each resize, e.g. to redraw.
 * @returns {() => void} Cleanup.
 */
export function observeCanvasSize(canvas, onResize) {
  const sync = () => {
    resizeCanvas(canvas)
    onResize?.()
  }

  const observer = new ResizeObserver(sync)
  observer.observe(canvas)

  // A resolution query matches one DPR only: re-arm it after every change.
  let query
  const onDprChange = () => {
    watchDpr()
    sync()
  }
  const watchDpr = () => {
    query?.removeEventListener('change', onDprChange)
    query = window.matchMedia?.(`(resolution: ${getDpr()}dppx)`)
    query?.addEventListener('change', onDprChange)
  }
  watchDpr()

  return () => {
    observer.disconnect()
    query?.removeEventListener('change', onDprChange)
  }
}
