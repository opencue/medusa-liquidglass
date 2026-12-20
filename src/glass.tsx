import {
  Suspense,
  createContext,
  lazy,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react"
import type { GlassLayerProps } from "./vendor/liquid-glass/glass-layer"
import type { GlassLensProps } from "./vendor/liquid-glass/glass-lens"
import { STYLE_CSS } from "./styles"

export const MOBILE_MEDIA = "(max-width: 1023.98px)"
/** Visitors who asked their system for less transparency, or for forced colours, keep the plain look. */
const OPT_OUT = ["(prefers-reduced-transparency: reduce)", "(forced-colors: active)"]

type Config = { enabled: boolean; media: string }
const GlassContext = createContext<Config>({ enabled: true, media: MOBILE_MEDIA })

export type LiquidGlassProviderProps = {
  children?: ReactNode
  /** Turn every glass effect below off (a feature flag, a user setting). Default `true`. */
  enabled?: boolean
  /** Where the glass draws. Default: phones and tablets, below 1024 px. */
  media?: string
}

/** Optional: only needed to change the defaults. */
export function LiquidGlassProvider({ children, enabled = true, media = MOBILE_MEDIA }: LiquidGlassProviderProps) {
  const value = useMemo(() => ({ enabled, media }), [enabled, media])
  return <GlassContext value={value}>{children}</GlassContext>
}

const canMatch = () => typeof window !== "undefined" && typeof window.matchMedia === "function"

/** Whether glass draws here. `false` on the server and while hydrating, so the markup always matches. */
export function useLiquidGlass(): boolean {
  const { enabled, media } = useContext(GlassContext)
  const subscribe = useCallback(
    (notify: () => void) => {
      if (!canMatch()) return () => {}
      const queries = [media, ...OPT_OUT].map((q) => window.matchMedia(q))
      queries.forEach((q) => q.addEventListener("change", notify))
      return () => queries.forEach((q) => q.removeEventListener("change", notify))
    },
    [media],
  )
  const read = () =>
    enabled && canMatch() && window.matchMedia(media).matches && !OPT_OUT.some((q) => window.matchMedia(q).matches)
  return useSyncExternalStore(subscribe, read, () => false)
}

// The engine is its own chunk: desktop visitors never download it. A chunk that fails to
// load (offline, a new deploy) leaves the plain CSS look, never an error on a checkout page.
const Nothing = () => null
/** iOS 15 has WebGL2 but no `roundRect()`, which the engine draws with: it keeps the plain look. */
const drawable = () => typeof CanvasRenderingContext2D === "undefined" || "roundRect" in CanvasRenderingContext2D.prototype
const load = async <M,>(part: Promise<M>): Promise<M> => {
  if (!drawable()) throw new Error("no roundRect")
  const [module, { calmPressLight, connectMotion }] = await Promise.all([part, import("./tune")])
  calmPressLight()
  connectMotion()
  return module
}
const Layer = lazy(() =>
  load(import("./vendor/liquid-glass/glass-layer")).then(
    (m) => ({ default: m.GlassLayer as ComponentType<GlassLayerProps> }),
    () => ({ default: Nothing as ComponentType<GlassLayerProps> }),
  ),
)
const Lens = lazy(() =>
  load(import("./vendor/liquid-glass/glass-lens")).then(
    (m) => ({ default: m.GlassLens as ComponentType<GlassLensProps> }),
    () => ({ default: Nothing as ComponentType<GlassLensProps> }),
  ),
)

/**
 * Turns an element you already have into liquid glass. Make it the FIRST child and put
 * `data-glass-host` on the element:
 *
 *   <button data-glass-host className="my-cta"><LiquidGlassLayer material="tinted" />Checkout</button>
 */
export function LiquidGlassLayer(props: GlassLayerProps) {
  if (!useLiquidGlass()) return null
  return (
    <Suspense fallback={null}>
      <Layer {...props} />
    </Suspense>
  )
}

/** The travelling lens for a real tablist or radiogroup (options need `role="tab"` or `role="radio"`). */
export function LiquidGlassLens(props: GlassLensProps) {
  if (!useLiquidGlass()) return null
  return (
    <Suspense fallback={null}>
      <Lens {...props} />
    </Suspense>
  )
}

/** The components' own CSS. React 19 hoists it into <head> once per page. */
export function GlassSheet() {
  return (
    <style href="medusa-liquidglass" precedence="low">
      {STYLE_CSS}
    </style>
  )
}

export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ")

/** `--mlg-offset` for bars that float above something else. */
export const offsetVar = (offset?: number | string) =>
  offset === undefined ? undefined : { "--mlg-offset": typeof offset === "number" ? `${offset}px` : offset }
