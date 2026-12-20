import { Children, useRef, useState, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react"
import { GlassSheet, LiquidGlassLayer, cx } from "../glass"
import { useGrow } from "../spring"
import type { Frost } from "./surfaces"

export type GlassSearchProps = Frost &
  Omit<ComponentPropsWithRef<"input">, "value" | "defaultValue" | "onChange" | "children" | "className" | "style" | "type"> & {
    value: string
    onValueChange: (value: string) => void
    /** The accessible name of the field. */
    label: string
    /** The accessible name of the button that empties it. */
    clearLabel: string
    /** Enter, or the search key of a phone's keyboard. Without it the form submits natively to `action`, as `name` (default `q`). */
    onSearch?: (value: string) => void
    action?: string
    /** Results. The glass opens downwards to hold them, and closes when there are none. */
    children?: ReactNode
    className?: string
    style?: CSSProperties
  }

const REST = { height: 52 }

/** A search field of glass that opens into its results. */
export function GlassSearch({ value, onValueChange, label, clearLabel, onSearch, action, children, tint = 0.8, blur = 6, className, style, onFocus, ...input }: GlassSearchProps) {
  const host = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const open = Children.toArray(children).some((child) => child !== "")
  // The last results stay while the glass closes over them.
  const last = useRef<ReactNode>(null)
  if (open) last.current = children
  const [, redraw] = useState(0)
  const moving = useGrow(host, content, open, REST, () => {
    if (last.current === null) return
    last.current = null
    redraw((n) => n + 1)
  })
  const [focuses, setFocuses] = useState(0)
  return (
    <>
      <GlassSheet />
      <div className={cx("mlg mlg-search", className)} style={style} data-open={open || undefined}>
        <div ref={host} data-glass-host="" className="mlg-search__glass">
          <LiquidGlassLayer material="clear" tint={tint} blur={blur} live={moving} pull={false} swell={!open} pulse={focuses} restHeight={REST.height} />
          <div className="mlg-clip">
            <div ref={content} className="mlg-search__content">
              {/* The results stay outside the form: their buttons are not its submit button. */}
              <form
                role="search"
                action={action}
                className="mlg-search__row"
                onSubmit={(event) => {
                  if (!onSearch) return
                  event.preventDefault()
                  onSearch(value)
                }}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.2 16.2L20.5 20.5" /></svg>
                <input
                  enterKeyHint="search"
                  autoComplete="off"
                  name="q"
                  {...input}
                  type="text"
                  aria-label={label}
                  value={value}
                  onChange={(event) => onValueChange(event.target.value)}
                  onFocus={(event) => {
                    setFocuses((n) => n + 1)
                    onFocus?.(event)
                  }}
                />
                {value && !input.disabled && !input.readOnly && (
                  <button
                    type="button"
                    className="mlg-search__clear"
                    aria-label={clearLabel}
                    onClick={() => {
                      onValueChange("")
                      host.current?.querySelector("input")?.focus()
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                )}
              </form>
              {last.current !== null && <div className="mlg-search__results" inert={!open}>{open ? children : last.current}</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
