import { Children, cloneElement, isValidElement, type ComponentPropsWithRef, type MouseEvent, type ReactElement, type ReactNode } from "react"
import { GlassSheet, LiquidGlassLayer, cx } from "../glass"

export type GlassButtonProps = {
  /** `primary`: glass in your accent colour. `clear`: see-through glass. */
  variant?: "primary" | "clear"
  /** Shows a spinner, announces busy and blocks further presses. */
  loading?: boolean
  /** Put the glass on the single child (a router `<Link>`) instead of a `<button>`. */
  asChild?: boolean
} & ComponentPropsWithRef<"button">

export function GlassButton({ variant = "primary", loading = false, asChild = false, className, children, disabled, type = "button", ...rest }: GlassButtonProps) {
  const classes = cx("mlg mlg-btn", `mlg-btn--${variant}`, className)
  const off = disabled || loading
  const inside = (label: ReactNode) => (
    <>
      <LiquidGlassLayer material={variant === "primary" ? "tinted" : "clear"} swell={!off} pull={!off} />
      {loading && <span className="mlg-spin" aria-hidden="true" />}
      {label}
    </>
  )
  if (asChild) {
    const child = Children.only(children)
    if (!isValidElement(child)) return null
    const link = child as ReactElement<Record<string, any>>
    const { style, onClick, ...others } = rest
    return (
      <>
        <GlassSheet />
        {cloneElement(
          link,
          {
            ...others,
            "data-glass-host": "",
            className: cx(classes, link.props.className),
            style: { ...style, ...link.props.style },
            "aria-busy": loading || undefined,
            "aria-disabled": off || undefined,
            onClick: (event: MouseEvent<HTMLButtonElement>) => {
              if (off) return event.preventDefault()
              link.props.onClick?.(event)
              onClick?.(event)
            },
          },
          inside(link.props.children),
        )}
      </>
    )
  }
  return (
    <>
      <GlassSheet />
      <button {...rest} type={type} data-glass-host="" className={classes} disabled={off} aria-busy={loading || undefined}>
        {inside(children)}
      </button>
    </>
  )
}
