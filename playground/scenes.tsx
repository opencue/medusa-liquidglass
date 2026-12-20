import { useState, type CSSProperties, type ReactNode } from "react"
import { GlassAccountNav, GlassButton, GlassCard, GlassCartBar, GlassCheckoutDock, GlassMenu, GlassSearch, GlassStepper, GlassTabBar } from "../src"

// The stages the README's recordings are made on: `?scene=cart|checkout|account|card|tabbar`,
// in a 560 x 252 window. The big words scroll sideways behind the glass.
const icon = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const tabs = [
  { id: "home", label: "Home", icon: icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z") },
  { id: "shop", label: "Shop", icon: icon("M4 9h16v11H4zM4 9l2-5h12l2 5M9 13h6") },
  { id: "saved", label: "Saved", icon: icon("M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z") },
  { id: "cart", label: "Cart", icon: icon("M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"), badge: 2 },
]
const centred = { maxWidth: 440, bottom: 66, borderRadius: 30, marginInline: "auto" }

const CSS = `
.mlg{--mlg-focus:rgba(255,255,255,.55)}
html,body{margin:0;background:#000;color-scheme:dark}
::-webkit-scrollbar{display:none}
#root{width:2600px;height:100vh}
body{width:2600px;height:100vh;overflow-y:hidden;font-family:Geist,Inter,system-ui,sans-serif}
.grid{position:fixed;inset:0;background-image:linear-gradient(to right,rgba(255,255,255,.09) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.09) 1px,transparent 1px);background-size:56px 56px;background-position:-1px -1px}
.light{position:fixed;left:0;right:0;top:0;bottom:0;background-image:radial-gradient(circle 150px at 24% 54%,rgba(0,112,243,.42),rgba(0,112,243,0)),radial-gradient(circle 150px at 52% 44%,rgba(121,40,202,.38),rgba(121,40,202,0)),radial-gradient(circle 150px at 78% 56%,rgba(255,0,128,.34),rgba(255,0,128,0))}
.words{position:absolute;left:0;top:50%;margin-top:-74px;font-size:124px;line-height:148px;font-weight:700;letter-spacing:-7px;white-space:nowrap;color:#ededed}
`

export function Scene({ name }: { name: string }) {
  const [tab, setTab] = useState("home")
  const [section, setSection] = useState("orders")
  const [query, setQuery] = useState("")
  const [count, setCount] = useState(1)
  const found = ["Monstera deliciosa", "Monstera adansonii", "Moss pole, 60 cm"].filter((n) => query.length > 1 && n.toLowerCase().includes(query.toLowerCase()))
  document.documentElement.className = "dark"
  const stages: Record<string, [string, ReactNode]> = {
    cart: ["Your cart, in glass. Your cart, in glass.", <GlassCartBar tint={0.5} blur={3} label="Total" total="€408.00" style={{ bottom: 93 }} action={<GlassButton>Checkout</GlassButton>} />],
    checkout: ["Almost yours. Almost yours. Almost yours.", (
      <GlassCheckoutDock tint={0.55} blur={3} style={centred} summary={<><span>Total</span><strong>€408.00</strong></>} back={<GlassButton variant="clear">Back</GlassButton>}>
        <GlassButton>Pay now</GlassButton>
      </GlassCheckoutDock>
    )],
    tabbar: ["Medusa storefront. Medusa storefront.", <GlassTabBar tint={0.55} blur={3} aria-label="Main" style={{ bottom: 92 }} activeId={tab} items={tabs.map((t) => ({ ...t, onClick: () => setTab(t.id) }))} />],
    account: ["", (
      <div style={{ position: "fixed", left: 80, right: 80, top: 100 }}>
        <GlassAccountNav aria-label="Account" value={section} onValueChange={setSection}
          items={[{ value: "orders", label: "Orders", badge: 2 }, { value: "addresses", label: "Addresses" }, { value: "profile", label: "Profile" }]} />
      </div>
    )],
    menu: ["Shop everything. Shop everything.", (
      <div style={{ position: "fixed", right: 150, top: 14 }}>
        <GlassMenu tint={0.55} blur={4} label="Menu" title="Menu" activeId="shop"
          items={[{ id: "shop", label: "Shop", icon: tabs[1].icon, hint: 128 }, { id: "saved", label: "Saved", icon: tabs[2].icon, hint: 4 }, { id: "cart", label: "Cart", icon: tabs[3].icon, hint: 2 }]} />
      </div>
    )],
    search: ["Find it fast. Find it fast. Find it fast.", (
      <div style={{ position: "fixed", left: 90, right: 90, top: 30 }}>
        <GlassSearch tint={0.6} blur={4} value={query} onValueChange={setQuery} label="Search" clearLabel="Clear" placeholder="Search plants">
          {found.length > 0 && found.map((n) => <div key={n} style={{ padding: "10px 12px", fontSize: 15 }}>{n}</div>)}
        </GlassSearch>
      </div>
    )],
    stepper: ["Just one more. Just one more. Just one more.", (
      <div style={{ position: "fixed", left: 90, right: 90, top: 80 }}>
        <GlassCard tint={0.62} blur={4} style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 20px 20px 24px" }}>
          <div style={{ flex: 1 }}><strong style={{ fontSize: 17 }}>Monstera deliciosa</strong><div style={{ marginTop: 4, color: "#d4d4d8" }}>€24.00</div></div>
          <GlassStepper value={count} onValueChange={setCount} label="Quantity" decreaseLabel="One less" increaseLabel="One more" />
        </GlassCard>
      </div>
    )],
    card: ["420 points. 420 points. 420 points.", (
      <div style={{ position: "fixed", left: 120, right: 120, top: 76 }}>
        <GlassCard tint={0.5} blur={2} style={{ padding: "24px 26px" }}>
          <strong style={{ fontSize: 19 }}>Anna Example</strong>
          <div style={{ marginTop: 6, color: "#d4d4d8" }}>420 points · Gold member</div>
        </GlassCard>
      </div>
    )],
  }
  const [words, glass] = stages[name] ?? stages.cart
  return (
    <>
      <style>{CSS}</style>
      <div className="grid" /><div className="light" />
      <div className="words" aria-hidden>{words}</div>
      {glass}
    </>
  )
}
