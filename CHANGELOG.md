# Changelog

## 0.2.0

- New: `GlassMenu` (a button that grows into its menu), `GlassSearch` (a field that opens into its results)
  and `GlassStepper` (quantity).
- `GlassTravelPill` moves more like a drop: it thins as it stretches, lands with a small overshoot and
  squashes against the ends of the bar instead of leaving it.
- `GlassCartBar`, `GlassCheckoutDock` and `GlassTabBar` take `tint` and `blur`.
- Browsers without `:has()` no longer stop the glass from drawing.

## 0.1.0

First release: `GlassButton`, `GlassCard`, `GlassCartBar`, `GlassCheckoutDock`, `GlassAccountNav`,
`GlassTabBar`, `GlassTravelPill`, and `LiquidGlassLayer` / `LiquidGlassLens` for elements you already have.
