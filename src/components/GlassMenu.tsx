import { Fragment, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { GlassSheet, LiquidGlassLayer, cx } from "../glass"
import { useGrow } from "../spring"
import type { Frost } from "./surfaces"

export type GlassMenuItemProps = {
  className: string
  "aria-current": "page" | undefined
  onClick: () => void
}

export type GlassMenuItem = {
  id: string
  label: ReactNode
  icon?: ReactNode
  /** Shown at the end of the row: a count, a shortcut. */
  hint?: ReactNode
  href?: string
  onClick?: () => void
  /** Render your router's link: spread `props` on it and put `children` inside. */
  render?: (props: GlassMenuItemProps, children: ReactNode) => ReactNode
}

export type GlassMenuProps = Frost & {
  items: readonly GlassMenuItem[]
  /** The accessible name of the round button. */
  label: string
  /** Shown beside the button once open. */
  title?: ReactNode
  activeId?: string | null
  /** Which side the button stands on; the menu grows away from it. */
  align?: "start" | "end"
  /** Width of the open menu, in px. */
  width?: number
  className?: string
  style?: CSSProperties
}

const REST = { width: 48, height: 48 }

/** A round glass button that grows into its menu and gathers itself back into the button. */
export function GlassMenu({ items, label, title, activeId, align = "end", width = 260, tint = 0.8, blur = 6, className, style }: GlassMenuProps) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const id = useId()
  const moving = useGrow(host, content, open, REST, () => setShown(false))

  useEffect(() => {
    if (!open) return
    const outside = (event: Event) => {
      if (root.current && !event.composedPath().includes(root.current)) setOpen(false)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      root.current?.querySelector("button")?.focus()
    }
    // While capturing: a page that stops the event further down must not keep the menu open.
    document.addEventListener("pointerdown", outside, true)
    document.addEventListener("focusin", outside, true)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", outside, true)
      document.removeEventListener("focusin", outside, true)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  const toggle = () => {
    if (!open) setShown(true)
    setOpen(!open)
  }
  return (
    <>
      <GlassSheet />
      <div ref={root} className={cx("mlg mlg-menu", className)} style={style} data-align={align} data-open={open || undefined}>
        <div ref={host} data-glass-host="" className="mlg-menu__glass">
          <LiquidGlassLayer material="clear" tint={tint} blur={blur} live={moving} swell={!shown} pull={!shown} />
          <button type="button" className="mlg-menu__button" aria-label={label} aria-expanded={open} aria-controls={shown ? id : undefined} onClick={toggle}>
            <span className="mlg-menu__bars" aria-hidden="true" />
          </button>
          {shown && (
            <div className="mlg-clip">
              <div ref={content} id={id} className="mlg-menu__content" style={{ width }} inert={!open}>
                <div className="mlg-menu__title">{title}</div>
                <ul className="mlg-menu__list">
                  {items.map((item, index) => {
                    const props: GlassMenuItemProps = {
                      className: "mlg-menu__item",
                      "aria-current": item.id === activeId ? "page" : undefined,
                      onClick: () => {
                        setOpen(false)
                        item.onClick?.()
                      },
                    }
                    const inside = (
                      <>
                        {item.icon}
                        <span className="mlg-menu__label">{item.label}</span>
                        {item.hint !== undefined && item.hint !== null && <span className="mlg-menu__hint">{item.hint}</span>}
                      </>
                    )
                    return (
                      <li key={item.id} style={{ "--mlg-i": index } as CSSProperties}>
                        {item.render ? (
                          <Fragment>{item.render(props, inside)}</Fragment>
                        ) : item.href ? (
                          <a href={item.href} {...props}>{inside}</a>
                        ) : (
                          <button
                            type="button"
                            {...props}
                            onClick={() => {
                              // The item is about to go: leave the focus on the menu's button, for `onClick` to move on.
                              root.current?.querySelector("button")?.focus()
                              props.onClick()
                            }}
                          >
                            {inside}
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
