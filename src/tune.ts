import { GLOW, GLOW_SMALL, LIGHT } from "./vendor/liquid-glass/engine"

/**
 * The engine lights a pressed button so strongly that a dark accent turns pastel and a white label
 * on it can no longer be read. Kept to a glimmer: "Pay now" must stay legible while pressed.
 * (A function that is called, not a bare side effect: bundlers may drop those.)
 */
export function calmPressLight() {
  for (const glow of [GLOW, GLOW_SMALL]) Object.assign(glow, { amount: 0.4, stack: 1 })
  LIGHT.strength = 0.16
}
