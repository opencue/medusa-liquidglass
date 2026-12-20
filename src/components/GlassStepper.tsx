import type { CSSProperties } from "react"
import { GlassSheet, cx } from "../glass"
import { GlassButton } from "./GlassButton"

export type GlassStepperProps = {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  /** The accessible name of the group, e.g. "Quantity". */
  label: string
  decreaseLabel: string
  increaseLabel: string
  disabled?: boolean
  className?: string
  style?: CSSProperties
}

/** Quantity of a cart line: two drops of glass around a number. */
export function GlassStepper({ value, onValueChange, min = 1, max = Infinity, label, decreaseLabel, increaseLabel, disabled, className, style }: GlassStepperProps) {
  return (
    <>
      <GlassSheet />
      <div role="group" aria-label={label} className={cx("mlg mlg-stepper", className)} style={style}>
        <GlassButton variant="clear" aria-label={decreaseLabel} disabled={disabled || value <= min} onClick={() => onValueChange(value - 1)}>−</GlassButton>
        <output key={value}>{value}</output>
        <GlassButton variant="clear" aria-label={increaseLabel} disabled={disabled || value >= max} onClick={() => onValueChange(value + 1)}>+</GlassButton>
      </div>
    </>
  )
}
