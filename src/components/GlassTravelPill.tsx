import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { GlassSheet, LiquidGlassLayer, cx } from "../glass"

export type GlassTravelPillProps = {
  /** Change it when another item becomes active; `null` hides the pill. */
  activeKey: string | number | null
  /** Finds the active item inside the pill's parent. */
  itemSelector?: string
  className?: string
  style?: CSSProperties
}

type Edge = { at: number; speed: number }
type Box = { left: number; right: number; top: number; height: number }

// The edge in front is pulled harder than the one behind, so the pill stretches as it leaves
// and gathers itself again as it lands.
const LEAD = { stiffness: 420, damping: 32 }
const TRAIL = { stiffness: 210, damping: 25 }
const PILL_OPTICS = { tintColor: "#ffffff", borderColor: "#ffffff", borderAlpha: 0.3, shadow: 0 }

function step(edge: Edge, to: number, { stiffness, damping }: typeof LEAD, dt: number) {
  edge.speed += (stiffness * (to - edge.at) - damping * edge.speed) * dt
  edge.at += edge.speed * dt
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect

/**
 * The glass selection of a navigation bar. It lies behind the items and travels to the one that
 * matches `itemSelector`. Purely visual: links keep their own semantics (`aria-current`).
 * The parent must be positioned and isolate its stacking (`data-glass-host` does both).
 */
export function GlassTravelPill({
  activeKey,
  itemSelector = '[data-mlg-active="true"]',
  className,
  style,
}: GlassTravelPillProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const placed = useRef(false)
  const edges = useRef<{ left: Edge; right: Edge }>({ left: { at: 0, speed: 0 }, right: { at: 0, speed: 0 } })
  const [travelling, setTravelling] = useState(false)

  useBrowserLayoutEffect(() => {
    const pill = ref.current
    const parent = pill?.parentElement
    if (!pill || !parent) return
    let frame = 0

    // offset* and not getBoundingClientRect: the bar itself may be scaled.
    const measure = (): Box | null => {
      const item = activeKey === null ? null : parent.querySelector<HTMLElement>(itemSelector)
      if (!item || !item.offsetWidth) return null
      return { left: item.offsetLeft, right: item.offsetLeft + item.offsetWidth, top: item.offsetTop, height: item.offsetHeight }
    }
    const draw = (box: Box) => {
      const { left, right } = edges.current
      pill.style.visibility = "visible"
      pill.style.height = `${box.height}px`
      pill.style.width = `${Math.max(0, right.at - left.at)}px`
      pill.style.transform = `translate(${left.at}px, ${box.top}px)`
      pill.dispatchEvent(new Event("glass-measure"))
    }
    const jump = () => {
      frame = 0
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
      const tick = (now: number) => {
        // Small fixed steps keep the spring stable when a phone drops frames.
        let rest = Math.min(0.064, Math.max(0, (now - last) / 1000))
        last = now
        while (rest > 0) {
          const dt = Math.min(rest, 1 / 240)
          step(left, box.left, forward ? TRAIL : LEAD, dt)
          step(right, box.right, forward ? LEAD : TRAIL, dt)
          rest -= dt
        }
        const still =
          Math.abs(left.at - box.left) < 0.3 && Math.abs(right.at - box.right) < 0.3 &&
          Math.abs(left.speed) < 4 && Math.abs(right.speed) < 4
        if (still) {
          jump()
          setTravelling(false)
          return
        }
        draw(box)
        frame = requestAnimationFrame(tick)
      }
      setTravelling(true)
      frame = requestAnimationFrame(tick)
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
    if (placed.current && !reduced) travel()
    else jump()

    // A resize (rotation, a font that loads) moves the items: follow at once, unless on the way.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (!frame) jump() })
    observer?.observe(parent)
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      setTravelling(false)
    }
  }, [activeKey, itemSelector])

  return (
    <>
      <GlassSheet />
      <span ref={ref} aria-hidden="true" data-glass-host="" className={cx("mlg-pill", className)} style={style}>
        <LiquidGlassLayer material="clear" tint={0.16} live={travelling} swell={false} pull={false} optics={PILL_OPTICS} />
      </span>
    </>
  )
}
