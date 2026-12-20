import { useMemo, useRef, useState, type CSSProperties } from "react"
import { GlassSheet, LiquidGlassLayer, cx } from "../glass"
import { animate, elapsed, prefersStill, settled, step, useBrowserLayoutEffect, type Edge } from "../spring"

export type GlassTravelPillProps = {
  /** Change it when another item becomes active; `null` hides the pill. */
  activeKey: string | number | null
  /** Finds the active item inside the pill's parent. */
  itemSelector?: string
  /** Colour of the glass, e.g. your accent. Default white. */
  tintColor?: string
  /** How much of that colour covers what lies behind (0-1). */
  tint?: number
  className?: string
  style?: CSSProperties
}

type Box = { left: number; right: number; top: number; height: number }

// The edge in front is pulled harder than the one behind, so the pill stretches as it leaves
// and gathers itself again as it lands.
// Both are a little underdamped: it lands like a drop, with one small overshoot.
const LEAD = { stiffness: 360, damping: 26 }
const TRAIL = { stiffness: 170, damping: 19 }
/** Stretched glass gets thinner: this share of the stretch, up to `most` of its height. */
const THIN = { share: 0.2, most: 0.18 }
/** The pill never comes closer to the bar's ends than this (px): it squashes against them. */
const END = 3
// The items lie above the pill: left in its picture, their labels would show twice at its rim.
// (Browsers without :has() would throw on it inside the engine: there the labels stay in.)
const ITEMS = ":has(> .mlg-pill) > :not(.mlg-pill, canvas)"
const except = () => (typeof CSS !== "undefined" && CSS.supports?.("selector(:has(a))") ? ITEMS : undefined)

/**
 * The glass selection of a navigation bar. It lies behind the items and travels to the one that
 * matches `itemSelector`. Purely visual: links keep their own semantics (`aria-current`).
 * The parent must be positioned and isolate its stacking (`data-glass-host` does both).
 */
export function GlassTravelPill({
  activeKey,
  itemSelector = '[data-mlg-active="true"]',
  tintColor = "#ffffff",
  tint = 0.12,
  className,
  style,
}: GlassTravelPillProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)
  const edges = useRef<{ left: Edge; right: Edge }>({ left: { at: 0, speed: 0 }, right: { at: 0, speed: 0 } })
  const [travelling, setTravelling] = useState(false)
  const optics = useMemo(() => ({ tintColor, borderColor: "#ffffff", borderAlpha: 0.3, shadow: 0 }), [tintColor])

  useBrowserLayoutEffect(() => {
    const pill = ref.current
    const parent = pill?.parentElement
    if (!pill || !parent) return
    let stop: (() => void) | null = null

    // offset* and not getBoundingClientRect: the bar itself may be scaled.
    const measure = (): Box | null => {
      const item = activeKey === null ? null : parent.querySelector<HTMLElement>(itemSelector)
      if (!item || !item.offsetWidth) return null
      return { left: item.offsetLeft, right: item.offsetLeft + item.offsetWidth, top: item.offsetTop, height: item.offsetHeight }
    }
    const draw = (box: Box) => {
      const from = Math.max(edges.current.left.at, Math.min(END, box.left))
      const to = Math.min(edges.current.right.at, Math.max(parent.clientWidth - END, box.right))
      const width = Math.max(0, to - from)
      const stretch = Math.max(0, width / Math.max(1, box.right - box.left) - 1)
      const height = box.height * (1 - Math.min(THIN.most, stretch * THIN.share))
      pill.style.visibility = "visible"
      pill.style.height = `${height}px`
      pill.style.width = `${width}px`
      pill.style.transform = `translate(${from}px, ${box.top + (box.height - height) / 2}px)`
      pill.dispatchEvent(new Event("glass-measure"))
    }
    const jump = () => {
      stop = null
      const box = measure()
      placed.current = !!box
      if (!box) {
        pill.style.visibility = "hidden"
        return
      }
      edges.current = { left: { at: box.left, speed: 0 }, right: { at: box.right, speed: 0 } }
      draw(box)
    }
    const travel = () => {
      const box = measure()
      if (!box) return jump()
      const { left, right } = edges.current
      const forward = box.left >= left.at
      let last = performance.now()
      const tick = () => {
        const now = performance.now()
        const dt = elapsed(now, last)
        last = now
        step(left, box.left, forward ? TRAIL : LEAD, dt)
        step(right, box.right, forward ? LEAD : TRAIL, dt)
        const still = settled(left, box.left) && settled(right, box.right)
        if (still) {
          jump()
          setTravelling(false)
          return false
        }
        draw(box)
        return true
      }
      setTravelling(true)
      stop = animate(tick)
    }

    if (placed.current && !prefersStill()) travel()
    else jump()

    // A resize (rotation, a font that loads) moves the items: follow at once, unless on the way.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (!stop) jump() })
    observer?.observe(parent)
    return () => {
      stop?.()
      observer?.disconnect()
      setTravelling(false)
    }
  }, [activeKey, itemSelector])

  return (
    <>
      <GlassSheet />
      <span ref={ref} aria-hidden="true" data-glass-host="" className={cx("mlg-pill", className)} style={style}>
        <LiquidGlassLayer material="clear" tint={tint} except={except()} live={travelling} swell={false} pull={false} optics={optics} />
      </span>
    </>
  )
}
