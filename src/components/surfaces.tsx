import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react"
import { GlassSheet, LiquidGlassLayer, cx, offsetVar } from "../glass"

type Div = ComponentPropsWithRef<"div">

export type GlassCardProps = Div & {
  /** How much of the surface colour covers what lies behind (0-1). Keep it high under text. */
  tint?: number
  /** Frost, in px. */
  blur?: number
}

/** A panel of glass: order status, loyalty points, an address. */
export function GlassCard({ tint = 0.85, blur = 3, className, children, ...rest }: GlassCardProps) {
  return (
    <>
      <GlassSheet />
      <div {...rest} data-glass-host="" className={cx("mlg mlg-card", className)}>
        <LiquidGlassLayer material="clear" tint={tint} blur={blur} swell={false} pull={false} />
        {children}
      </div>
    </>
  )
}

export type GlassCartBarProps = Omit<Div, "children"> & {
  label: ReactNode
  /** Already formatted. The package never calculates or formats money. */
  total: ReactNode
  /** The checkout button, usually a GlassButton. */
  action: ReactNode
  /** Distance above the bottom edge, e.g. the height of a tab bar. */
  offset?: number | string
  /** Keep it on screens of 1024 px and wider too. */
  alwaysVisible?: boolean
}

/** The floating total + checkout button of a mobile cart. */
export function GlassCartBar({ label, total, action, offset, alwaysVisible, className, style, ...rest }: GlassCartBarProps) {
  return (
    <>
      <GlassSheet />
      <div
        role="region"
        aria-label={typeof label === "string" ? label : undefined}
        {...rest}
        data-glass-host=""
        className={cx("mlg mlg-cartbar", !alwaysVisible && "mlg-mobile", className)}
        style={{ ...offsetVar(offset), ...style } as CSSProperties}
      >
        <LiquidGlassLayer material="clear" tint={0.72} blur={4} swell={false} pull={false} />
        <span className="mlg-cartbar__text">
          <span className="mlg-cartbar__label">{label}</span>
          <span className="mlg-cartbar__total">{total}</span>
        </span>
        {action}
      </div>
    </>
  )
}

export type GlassCheckoutDockProps = Div & {
  /** A line above the button, e.g. the order total. */
  summary?: ReactNode
  /** A back button beside the main one. */
  back?: ReactNode
  alwaysVisible?: boolean
}

/** The fixed bottom dock of a checkout step, with a spacer so it never covers the form. */
export function GlassCheckoutDock({ summary, back, alwaysVisible, className, children, ...rest }: GlassCheckoutDockProps) {
  const mobile = !alwaysVisible && "mlg-mobile"
  return (
    <>
      <GlassSheet />
      <div
        aria-hidden="true"
        data-mlg-spacer=""
        className={cx(mobile)}
        style={{ height: `calc(${summary ? 104 : 76}px + env(safe-area-inset-bottom, 0px))` }}
      />
      <div {...rest} data-glass-host="" className={cx("mlg mlg-dock", mobile, className)}>
        <LiquidGlassLayer material="clear" tint={0.78} blur={4} swell={false} pull={false} />
        {summary && <div className="mlg-dock__summary">{summary}</div>}
        <div className="mlg-dock__row">
          {back}
          {children}
        </div>
      </div>
    </>
  )
}
