import { useState } from "react"
import { createRoot } from "react-dom/client"
import { Scene } from "./scenes"
import { GlassAccountNav, GlassButton, GlassCard, GlassCartBar, GlassCheckoutDock, GlassTabBar } from "../src"

const icon = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const colours = ["#f97316", "#16a34a", "#2563eb", "#db2777", "#eab308", "#7c3aed", "#0d9488", "#dc2626"]
type View = "account" | "checkout" | "cart"

function App() {
  const [view, setView] = useState<View>("cart")
  const [section, setSection] = useState("orders")
  const items = [
    { id: "account", label: "Account", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6") },
    { id: "checkout", label: "Checkout", icon: icon("M3 6h18v12H3zM3 10h18") },
    { id: "cart", label: "Cart", icon: icon("M6 7h12l-1 13H7L6 7zM9 7V4a3 3 0 0 1 6 0v3"), badge: 8 },
  ].map((item) => ({ ...item, onClick: () => setView(item.id as View) }))
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "16px 14px 180px", fontFamily: "system-ui", "--mlg-accent": "#4d7c0f" } as React.CSSProperties}>
      <style>{"body{margin:0;background:#f4f4ef}"}</style>
      <h1 style={{ fontSize: 24 }}>{items.find((i) => i.id === view)!.label}</h1>
      {view === "account" && (
        <div style={{ margin: "0 -14px 16px", padding: 14, background: "linear-gradient(120deg,#166534,#eab308 60%,#db2777)" }}>
          <GlassCard tint={0.4}><strong>Anna Example</strong><br />420 points</GlassCard>
        </div>
      )}
      {view === "account" && (
        <div style={{ marginBottom: 16 }}>
          <GlassAccountNav aria-label="Account" value={section} onValueChange={setSection} items={[{ value: "orders", label: "Orders", badge: 2 }, { value: "addresses", label: "Addresses" }, { value: "profile", label: "Profile" }]} />
        </div>
      )}
      {colours.concat(colours).map((c, i) => (
        <article key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: 12, marginBottom: 10, borderRadius: 16, background: "#fff" }}>
          <span style={{ width: 64, height: 64, borderRadius: 12, background: c }} />
          <span><strong>Sample product {i + 1}</strong><br />€{(i + 1) * 3}.00</span>
        </article>
      ))}
      {view === "cart" && <GlassCartBar label="Total" total="€408.00" offset={80} action={<GlassButton onClick={() => setView("checkout")}>Checkout</GlassButton>} />}
      {view === "checkout" ? (
        <GlassCheckoutDock summary={<><span>Total</span><strong>€408.00</strong></>} back={<GlassButton variant="clear" onClick={() => setView("cart")}>Back</GlassButton>}>
          <GlassButton>Pay now</GlassButton>
        </GlassCheckoutDock>
      ) : (
        <GlassTabBar aria-label="Main" items={items} activeId={view} />
      )}
    </main>
  )
}
const scene = new URLSearchParams(location.search).get("scene")
createRoot(document.getElementById("root")!).render(scene ? <Scene name={scene} /> : <App />)
