# medusa-liquidglass

Liquid glass for the **mobile** side of a Medusa storefront: cart, checkout, account dashboard and
bottom navigation. Works with Next.js, TanStack Start or plain Vite. No Tailwind, no CSS import.

- The WebGL engine is a separate chunk, loaded only below 1024 px. Desktop visitors never download it.
- Visual only: it never calculates prices, calls Medusa or changes your checkout logic.
- Without WebGL2, or if the chunk fails to load, every component keeps a plain CSS look and still works.

<img src="https://raw.githubusercontent.com/opencue/medusa-liquidglass/main/docs/cart.gif" width="480" alt="The cart bar: the pointer rests on Checkout, presses it and pulls the glass, then the page scrolls behind the bar">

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

Shown above. Below 1024 px only: keep your normal checkout button on desktop.

```tsx
<GlassCartBar
  label="Total"
  total={formatMoney(cart.total, cart.currency_code)}
  offset={80} // height of your tab bar, if any
  action={<GlassButton asChild><Link to="/checkout">Checkout</Link></GlassButton>}
/>
```

### Checkout

<img src="https://raw.githubusercontent.com/opencue/medusa-liquidglass/main/docs/checkout.gif" width="480" alt="The checkout dock: the pointer rests on Back, then presses and pulls Pay now">

Fixed to the bottom on mobile; on desktop the same buttons are a plain row where you put them.

```tsx
<GlassCheckoutDock summary={<><span>Total</span><strong>{total}</strong></>}>
  <GlassButton type="submit" loading={isPending}>Continue</GlassButton>
</GlassCheckoutDock>
```

### Account

<img src="https://raw.githubusercontent.com/opencue/medusa-liquidglass/main/docs/account-nav.gif" width="480" alt="Account sections: a click sends the highlight to another tab, a drag moves a glass lens over them">

<img src="https://raw.githubusercontent.com/opencue/medusa-liquidglass/main/docs/card.png" width="480" alt="A glass card with a name and loyalty points over a coloured background">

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

<img src="https://raw.githubusercontent.com/opencue/medusa-liquidglass/main/docs/tabbar.gif" width="480" alt="The tab bar: the glass selection travels from tab to tab">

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
- Want the CSS earlier? Import `medusa-liquidglass/styles.css`. The glass also adds its own `<style>` elements,
  so a CSP must allow inline styles.

## Credits

The glass is drawn by [Liquid Glass UI](https://liquidglass.onemorethink.dev) by Bilal Abdullah Gürşen (MIT).
See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md). This package: MIT.
