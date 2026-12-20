# medusa-liquidglass

Liquid glass for the **mobile** side of a Medusa storefront: cart, checkout, account dashboard and
bottom navigation. Works with Next.js, TanStack Start or plain Vite. No Tailwind, no CSS import.

- The WebGL engine is a separate chunk, loaded only below 1024 px. Desktop visitors never download it.
- Visual only: it never calculates prices, calls Medusa or changes your checkout logic.
- Without WebGL2, or if the chunk fails to load, every component keeps a plain CSS look and still works.

## Install

```bash
npm install medusa-liquidglass
```

Needs React 19.

## Use it on the buttons you already have

Add `data-glass-host` to the element and put the layer **first** inside it:

```tsx
import { LiquidGlassLayer } from "medusa-liquidglass"

<button data-glass-host className="my-checkout-button" onClick={pay}>
  <LiquidGlassLayer material="tinted" />
  Pay now
</button>
```

`tinted` takes the element's own background colour. `clear` bends what lies behind the element.
For bars and cards add `swell={false} pull={false}`, so only buttons move under the finger.

## Components

### Cart

```tsx
<GlassCartBar
  label="Total"
  total={formatMoney(cart.total, cart.currency_code)}
  offset={80} // height of your tab bar, if any
  action={<GlassButton asChild><Link to="/checkout">Checkout</Link></GlassButton>}
/>
```

### Checkout

```tsx
<GlassCheckoutDock summary={<><span>Total</span><strong>{total}</strong></>}>
  <GlassButton type="submit" loading={isPending}>Continue</GlassButton>
</GlassCheckoutDock>
```

### Account

```tsx
<GlassAccountNav
  aria-label="Account"
  value={section}
  onValueChange={setSection}
  items={[{ value: "orders", label: "Orders", badge: orders.length }, { value: "profile", label: "Profile" }]}
/>
<GlassCard>Loyalty points: {points}</GlassCard>
```

### Bottom navigation

```tsx
<GlassTabBar
  aria-label="Main"
  activeId={active}
  items={[
    { id: "home", label: "Home", icon: <Home />, render: (props, children) => <Link to="/" {...props}>{children}</Link> },
    { id: "cart", label: "Cart", icon: <Bag />, badge: count, onClick: openCart },
  ]}
/>
```

Have a bar already? Put `<GlassTravelPill activeKey={active} />` in it and mark the active item with
`data-mlg-active="true"`. The bar needs `data-glass-host` (or `position: relative; isolation: isolate`).

## Theming

Set these on any ancestor:
`--mlg-accent`, `--mlg-accent-ink`, `--mlg-ink`, `--mlg-muted`, `--mlg-surface`, `--mlg-line`,
`--mlg-focus`, `--mlg-radius`, `--mlg-z`. Dark colours apply inside `.dark` or `[data-theme=dark]`.

`<LiquidGlassProvider enabled={flag} media="(max-width: 767px)">` switches the glass off, or changes where it draws.

## Accessibility

Links stay links with `aria-current`; account sections are real tabs with arrow keys. Reduced motion stops the
movement. With reduced transparency or forced colours the glass does not draw at all.

## Notes

- Next.js: the entry is marked `"use client"`; import it from any component.
- Clear glass pictures the page behind it. Cross-origin images without CORS headers cannot be read by WebGL,
  so they do not show through the glass.
- If you use a strict CSP or want the CSS earlier, `medusa-liquidglass/styles.css` is there to import.

## Credits

The glass is drawn by [Liquid Glass UI](https://liquidglass.onemorethink.dev) by Bilal Abdullah Gürşen (MIT).
See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). This package: MIT.
