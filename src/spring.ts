import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react"

export type Edge = { at: number; speed: number }
export type Spring = { stiffness: number; damping: number }

export function step(edge: Edge, to: number, { stiffness, damping }: Spring, seconds: number) {
  // Small fixed steps keep the spring stable when a phone drops frames.
  for (let rest = seconds; rest > 0; rest -= 1 / 240) {
    const dt = Math.min(rest, 1 / 240)
    edge.speed += (stiffness * (to - edge.at) - damping * edge.speed) * dt
    edge.at += edge.speed * dt
  }
}
export const settled = (edge: Edge, to: number) => Math.abs(edge.at - to) < 0.3 && Math.abs(edge.speed) < 4
type Drive = (step: () => boolean) => (() => void) | undefined
let engineDrive: Drive = () => undefined
/** Called once the engine has loaded: from then on it runs the steps at the start of its own frame. */
export const driveWith = (drive: Drive) => void (engineDrive = drive)

/**
 * Calls `step` on every frame until it returns false. The engine runs it, so that the glass is drawn
 * at the size it was just given: with a frame of our own it would trail one frame behind its box.
 * Frames the engine leaves out (not loaded, no WebGL, context lost) are run here.
 */
export function animate(step: () => boolean) {
  let frame = 0
  let done = false
  const stop = () => {
    done = true
    cancelAnimationFrame(frame)
    release?.()
  }
  const run = () => {
    if (!done && !step()) stop()
    return !done
  }
  let driven = false
  const release = engineDrive(() => {
    driven = true
    return run()
  })
  driven = !!release // give it its first frame
  const watch = () => {
    if (!driven) run()
    driven = false
    if (!done) frame = requestAnimationFrame(watch)
  }
  frame = requestAnimationFrame(watch)
  return stop
}
/** Seconds between two frames, capped so that a hidden tab does not leap. */
export const elapsed = (now: number, last: number) => Math.min(0.064, Math.max(0, (now - last) / 1000))
export const prefersStill = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
export const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

// Wide and tall out of phase: the glass opens like a drop, not like a box.
const WIDE: Spring = { stiffness: 330, damping: 27 }
const TALL: Spring = { stiffness: 230, damping: 23 }
const CLOSE: Spring = { stiffness: 420, damping: 40 }

/** Room between the panel and the bottom of what is visible; with less than `LEAST` the page scrolls to the panel (px). */
const MARGIN = 12
const LEAST = 160

/**
 * Grows a glass host to the size of what is inside it, and back to `rest` when it closes.
 * Sets `--mlg-room` on it: how tall the content may get above the fold or the on-screen keyboard.
 * Returns whether it is moving (the glass must then picture the page on every frame).
 */
export function useGrow(
  host: RefObject<HTMLElement | null>,
  content: RefObject<HTMLElement | null>,
  open: boolean,
  rest: { width?: number; height: number },
  onClosed?: () => void,
) {
  const size = useRef<{ width: Edge; height: Edge } | null>(null)
  const closed = useRef(onClosed)
  closed.current = onClosed
  const [moving, setMoving] = useState(false)
  const { width: restWidth, height: restHeight } = rest

  useBrowserLayoutEffect(() => {
    const el = host.current
    if (!el) return
    let stop: (() => void) | null = null
    let last = 0
    const now = (size.current ??= { width: { at: restWidth ?? 0, speed: 0 }, height: { at: restHeight, speed: 0 } })
    const target = () => {
      const inside = open ? content.current : null
      return { width: inside?.offsetWidth ?? restWidth ?? 0, height: inside?.offsetHeight ?? restHeight }
    }
    const draw = () => {
      if (restWidth !== undefined) el.style.width = `${Math.max(0, now.width.at)}px`
      el.style.height = `${Math.max(0, now.height.at)}px`
      el.dispatchEvent(new Event("glass-measure"))
    }
    const finish = () => {
      const to = target()
      stop = null
      now.width = { at: to.width, speed: 0 }
      now.height = { at: to.height, speed: 0 }
      draw()
      setMoving(false)
      if (!open) closed.current?.()
    }
    const tick = () => {
      const to = target()
      const time = performance.now()
      const dt = elapsed(time, last)
      last = time
      if (restWidth !== undefined) step(now.width, to.width, open ? WIDE : CLOSE, dt)
      step(now.height, to.height, open ? TALL : CLOSE, dt)
      if ((restWidth === undefined || settled(now.width, to.width)) && settled(now.height, to.height)) {
        finish()
        return false
      }
      draw()
      return true
    }
    const go = () => {
      if (stop) return
      const to = target()
      // (Also when it is reversed before its first frame: `finish` ends the movement.)
      if ((restWidth === undefined || now.width.at === to.width) && now.height.at === to.height) return finish()
      if (prefersStill()) return finish()
      last = performance.now()
      setMoving(true)
      stop = animate(tick)
    }
    const view = window.visualViewport
    const room = () => Math.floor((view ? view.offsetTop + view.height : window.innerHeight) - el.getBoundingClientRect().top - MARGIN)
    // Never more than there is: what hangs below the fold could not be scrolled into view.
    const fit = () => el.style.setProperty("--mlg-room", `${Math.max(restHeight, room())}px`)
    const place = () => {
      if (room() < LEAST) el.scrollIntoView?.({ block: "start" })
      fit()
    }
    // The on-screen keyboard came or went: it may be there for another field, which must stay in view.
    const resized = () => (el.contains(document.activeElement) ? place() : fit())
    if (open) {
      place()
      view?.addEventListener("resize", resized)
      view?.addEventListener("scroll", fit)
      window.addEventListener("scroll", fit, { capture: true, passive: true })
    }
    go()
    // Results that arrive, or a longer label, change the size while it is open.
    const observer = typeof ResizeObserver === "undefined" || !open ? null : new ResizeObserver(go)
    if (content.current) observer?.observe(content.current)
    return () => {
      stop?.()
      observer?.disconnect()
      view?.removeEventListener("resize", resized)
      view?.removeEventListener("scroll", fit)
      window.removeEventListener("scroll", fit, true)
    }
  }, [open, restWidth, restHeight, host, content])
  return moving
}
