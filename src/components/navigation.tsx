import { Fragment, useRef, type ComponentPropsWithRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react"
import { GlassSheet, LiquidGlassLayer, LiquidGlassLens, cx, offsetVar } from "../glass"
import type { Frost } from "./surfaces"
import { GlassTravelPill } from "./GlassTravelPill"

export type GlassAccountNavItem<T extends string = string> = { value: T; label: ReactNode; icon?: ReactNode; badge?: ReactNode }

export type GlassAccountNavProps<T extends string = string> = {
  items: readonly GlassAccountNavItem<T>[]
  value: T
  onValueChange: (value: T) => void
  "aria-label": string
  /** The id of each tab's panel, for `aria-controls`. */
  panelId?: (value: T) => string
  alwaysVisible?: boolean
  className?: string
  style?: CSSProperties
}

/** The sections of an account dashboard as tabs, under a travelling glass lens. */
export function GlassAccountNav<T extends string>({ items, value, onValueChange, panelId, alwaysVisible, className, style, ...aria }: GlassAccountNavProps<T>) {
  const root = useRef<HTMLDivElement>(null)
  const onKeyDown = (event: KeyboardEvent) => {
    const at = items.findIndex((item) => item.value === value)
    const moves: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: items.length - 1 }
    if (!(event.key in moves) || !items.length) return
    event.preventDefault()
    const to = (moves[event.key] + items.length) % items.length
    onValueChange(items[to].value)
    root.current?.querySelectorAll<HTMLElement>('[role="tab"]')[to]?.focus()
  }
  return (
    <>
      <GlassSheet />
      <div
        ref={root}
        role="tablist"
        aria-label={aria["aria-label"]}
        data-glass-host=""
        onKeyDown={onKeyDown}
        className={cx("mlg mlg-tabs", !alwaysVisible && "mlg-mobile", className)}
        style={style}
      >
        <LiquidGlassLens value={value} orientation="horizontal" />
        {items.map((item) => {
          const selected = item.value === value
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId?.(item.value)}
              tabIndex={selected ? 0 : -1}
              onClick={() => onValueChange(item.value)}
              className="mlg-tab"
            >
              {selected && <span aria-hidden="true" data-glass-highlight="" className="mlg-tab__pill" />}
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge !== null && <span className="mlg-badge">{item.badge}</span>}
            </button>
          )
        })}
      </div>
    </>
  )
}

export type GlassTabBarItemProps = {
  className: string
  "aria-current": "page" | undefined
  "data-mlg-active": "true" | undefined
  onClick?: () => void
}

export type GlassTabBarItem = {
  id: string
  label: ReactNode
  icon: ReactNode
  activeIcon?: ReactNode
  href?: string
  onClick?: () => void
  /** Hidden when 0, null or undefined. */
  badge?: number | string | null
  /** Render your router's link: spread `props` on it and put `children` inside. */
  render?: (props: GlassTabBarItemProps, children: ReactNode) => ReactNode
}

export type GlassTabBarProps = Omit<ComponentPropsWithRef<"nav">, "children"> & Frost & {
  items: readonly GlassTabBarItem[]
  activeId: string | null
  "aria-label": string
  tone?: "dark" | "light"
  offset?: number | string
  alwaysVisible?: boolean
}

const BAR_OPTICS = {
  dark: { tintColor: "#1f201c", borderColor: "#ffffff", borderAlpha: 0.14 },
  light: { tintColor: "#ffffff", borderColor: "#000000", borderAlpha: 0.08 },
}

/** A floating bottom navigation of glass, whose selection travels from tab to tab. */
export function GlassTabBar({ items, activeId, tone = "dark", offset, alwaysVisible, tint = 0.86, blur = 4, className, style, ...rest }: GlassTabBarProps) {
  return (
    <>
      <GlassSheet />
      <nav
        {...rest}
        data-glass-host=""
        data-tone={tone}
        className={cx("mlg mlg-tabbar", !alwaysVisible && "mlg-mobile", className)}
        style={{ ...offsetVar(offset), ...style } as CSSProperties}
      >
        <LiquidGlassLayer material="clear" tint={tint} blur={blur} swell={false} pull={false} optics={BAR_OPTICS[tone]} />
        <GlassTravelPill activeKey={activeId} />
        {items.map(({ id, label, icon, activeIcon, href, onClick, badge, render }) => {
          const active = id === activeId
          const props: GlassTabBarItemProps = {
            className: "mlg-tabbar__item",
            "aria-current": active ? "page" : undefined,
            "data-mlg-active": active ? "true" : undefined,
            onClick,
          }
          const inside = (
            <>
              <span className="mlg-tabbar__icon">
                {active ? (activeIcon ?? icon) : icon}
                {!!badge && <span className="mlg-badge">{badge}</span>}
              </span>
              <span>{label}</span>
            </>
          )
          if (render) return <Fragment key={id}>{render(props, inside)}</Fragment>
          return href ? (
            <a key={id} href={href} {...props}>{inside}</a>
          ) : (
            <button key={id} type="button" {...props}>{inside}</button>
          )
        })}
      </nav>
    </>
  )
}
