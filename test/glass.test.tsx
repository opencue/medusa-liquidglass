import { act, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import {
  GlassAccountNav, GlassButton, GlassCard, GlassCartBar, GlassCheckoutDock, GlassMenu, GlassSearch, GlassStepper, GlassTabBar, LiquidGlassProvider,
} from "../src"
import { animate, driveWith } from "../src/spring"

vi.mock("../src/vendor/liquid-glass/glass-layer", () => ({
  GlassLayer: ({ material, live }: { material: string; live?: boolean }) => <i data-testid="glass" data-material={material} data-live={live || undefined} />,
}))
vi.mock("../src/vendor/liquid-glass/glass-lens", () => ({ GlassLens: () => <i data-testid="lens" /> }))

const MOBILE = "(max-width: 1023.98px)"
let matching: Set<string>
let listeners: Set<() => void>
const setMedia = (...queries: string[]) => {
  matching = new Set(queries)
  listeners.forEach((notify) => notify())
}
const observers: { disconnect: ReturnType<typeof vi.fn> }[] = []

beforeEach(() => {
  matching = new Set([MOBILE])
  listeners = new Set()
  observers.length = 0
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() { return matching.has(query) },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }))
  vi.stubGlobal("ResizeObserver", class {
    observe = vi.fn()
    disconnect = vi.fn()
    constructor() { observers.push(this) }
  })
})
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

test("server markup has no glass and hydrates without a mismatch", async () => {
  const app = <div><GlassButton>Pay</GlassButton><GlassTabBar aria-label="Main" activeId="a" items={[{ id: "a", label: "A", icon: "i", href: "/a" }]} /></div>
  const html = renderToString(app)
  expect(html).not.toContain("<canvas")
  expect(html).not.toContain('data-testid="glass"')
  const root = document.createElement("div")
  document.body.append(root)
  root.innerHTML = html
  const errors: unknown[] = []
  const mounted = await act(async () => hydrateRoot(root, app, { onRecoverableError: (e) => errors.push(e) }))
  expect(errors).toEqual([])
  await screen.findAllByTestId("glass") // the engine's chunk has loaded
  await act(async () => mounted.unmount())
  root.remove()
})

test("draws on mobile, as the host's first child, and stops when the screen grows", async () => {
  render(<GlassButton>Pay</GlassButton>)
  const glass = await screen.findByTestId("glass")
  expect(glass).toHaveAttribute("data-material", "tinted")
  expect(screen.getByRole("button").firstElementChild).toBe(glass)
  act(() => setMedia())
  expect(screen.queryByTestId("glass")).toBeNull()
  expect(screen.getByRole("button")).toHaveTextContent("Pay")
})

test.each([
  ["desktop", []],
  ["reduced transparency", [MOBILE, "(prefers-reduced-transparency: reduce)"]],
  ["forced colours", [MOBILE, "(forced-colors: active)"]],
])("plain look: %s", async (_, queries) => {
  setMedia(...(queries as string[]))
  render(<GlassCard>Order</GlassCard>)
  await act(async () => {})
  expect(screen.queryByTestId("glass")).toBeNull()
  expect(screen.getByText("Order")).toBeInTheDocument()
})

test("the provider can switch the glass off", async () => {
  render(<LiquidGlassProvider enabled={false}><GlassCard>Order</GlassCard></LiquidGlassProvider>)
  await act(async () => {})
  expect(screen.queryByTestId("glass")).toBeNull()
})

test("asChild keeps the link, its handler and its classes", async () => {
  const onClick = vi.fn((e) => e.preventDefault())
  render(<GlassButton asChild className="wide"><a href="/checkout" className="mine" onClick={onClick}>Checkout</a></GlassButton>)
  await screen.findByTestId("glass")
  const link = screen.getByRole("link", { name: "Checkout" })
  expect(link).toHaveAttribute("href", "/checkout")
  expect(link).toHaveClass("wide", "mine", "mlg-btn")
  expect(link.firstElementChild).toHaveAttribute("data-testid", "glass")
  fireEvent.click(link)
  expect(onClick).toHaveBeenCalledOnce()
})

test("loading blocks presses, on buttons and on links", () => {
  const onClick = vi.fn()
  const { rerender } = render(<GlassButton loading onClick={onClick}>Pay</GlassButton>)
  fireEvent.click(screen.getByRole("button"))
  expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true")
  rerender(<GlassButton asChild loading onClick={onClick}><a href="/pay">Pay</a></GlassButton>)
  expect(fireEvent.click(screen.getByRole("link"))).toBe(false)
  expect(onClick).not.toHaveBeenCalled()
})

test("asChild fills the child's ref and its own", () => {
  const own = { current: null }, child = { current: null }
  const { unmount } = render(<GlassButton asChild ref={own}><a href="/pay" ref={child}>Pay</a></GlassButton>)
  expect(own.current).toBe(screen.getByRole("link"))
  expect(child.current).toBe(own.current)
  unmount()
  expect([own.current, child.current]).toEqual([null, null])
})

test("the dock's submit button is never hidden on desktop", () => {
  setMedia()
  render(<GlassCheckoutDock><button>Pay</button></GlassCheckoutDock>)
  expect(screen.getByRole("button").closest(".mlg-mobile")).toBeNull()
})

test("cart bar shows the total exactly as given; dock reserves its space", () => {
  const { container } = render(<>
    <GlassCartBar label="Összesen" total="12 990 Ft" action={<button>Go</button>} offset={76} />
    <GlassCheckoutDock summary="Total"><button>Pay</button></GlassCheckoutDock>
  </>)
  const bar = screen.getByRole("region", { name: "Összesen" })
  expect(bar.querySelector(".mlg-cartbar__total")!.textContent).toBe("12 990 Ft")
  expect(bar.style.getPropertyValue("--mlg-offset")).toBe("76px")
  expect(container.querySelector("[data-mlg-spacer]")).toHaveAttribute("aria-hidden", "true")
})

test("account tabs: roving focus and keys", () => {
  function Account() {
    const [value, setValue] = useState("orders")
    return <GlassAccountNav aria-label="Account" value={value} onValueChange={setValue} panelId={(v) => `p-${v}`}
      items={[{ value: "orders", label: "Orders", badge: 3 }, { value: "addresses", label: "Addresses" }, { value: "profile", label: "Profile" }]} />
  }
  render(<Account />)
  const tab = (name: RegExp) => screen.getByRole("tab", { name })
  expect(tab(/Orders/)).toHaveAttribute("aria-controls", "p-orders")
  fireEvent.keyDown(tab(/Orders/), { key: "ArrowLeft" })
  expect(tab(/Profile/)).toHaveFocus()
  expect(tab(/Profile/)).toHaveAttribute("aria-selected", "true")
  expect(tab(/Orders/)).toHaveAttribute("tabindex", "-1")
  fireEvent.keyDown(tab(/Profile/), { key: "Home" })
  expect(tab(/Orders/)).toHaveFocus()
})

const tabs = (cart = 0) => [
  { id: "home", label: "Home", icon: "h", href: "/" },
  { id: "shop", label: "Shop", icon: "s", render: (props: any, children: any) => <a href="/shop" data-router {...props}>{children}</a> },
  { id: "cart", label: "Cart", icon: "c", badge: cart },
]
function layout() {
  // jsdom has no layout: 100 px per item.
  const at = (el: Element) => ["Home", "Shop", "Cart"].findIndex((name) => el.textContent?.includes(name))
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) { return at(this) * 100 })
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(56)
}

test("tab bar: current page, badge, router link and a pill that travels", async () => {
  layout()
  const { container, rerender, unmount } = render(<GlassTabBar aria-label="Main" activeId="home" items={tabs(2)} />)
  const pill = container.querySelector<HTMLElement>(".mlg-pill")!
  expect(screen.getByRole("link", { name: /Home/ })).toHaveAttribute("aria-current", "page")
  expect(screen.getByRole("button", { name: /2\s*Cart/ })).toBeInTheDocument()
  expect(screen.getByRole("link", { name: /Shop/ })).toHaveAttribute("data-router")
  expect(pill.style.transform).toBe("translate(0px, 0px)")

  rerender(<GlassTabBar aria-label="Main" activeId="cart" items={tabs()} />)
  expect(screen.getByRole("button", { name: /Cart/ })).toHaveAttribute("aria-current", "page")
  const widths: number[] = []
  await vi.waitFor(() => {
    widths.push(parseFloat(pill.style.width))
    expect(pill.style.transform).toBe("translate(200px, 0px)")
  }, { timeout: 3000, interval: 16 })
  expect(Math.max(...widths)).toBeGreaterThan(110) // it stretched on the way
  expect(pill.style.width).toBe("100px")

  rerender(<GlassTabBar aria-label="Main" activeId={null} items={tabs()} />)
  expect(pill.style.visibility).toBe("hidden")
  unmount()
  expect(observers.every((o) => o.disconnect.mock.calls.length > 0)).toBe(true)
})

test("reduced motion: the pill jumps", () => {
  layout()
  setMedia(MOBILE, "(prefers-reduced-motion: reduce)")
  const { container, rerender } = render(<GlassTabBar aria-label="Main" activeId="home" items={tabs()} />)
  rerender(<GlassTabBar aria-label="Main" activeId="shop" items={tabs()} />)
  expect(container.querySelector<HTMLElement>(".mlg-pill")!.style.transform).toBe("translate(100px, 0px)")
})

test("menu: opens, closes on Escape with focus back on its button, and on an outside press", async () => {
  setMedia(MOBILE, "(prefers-reduced-motion: reduce)")
  const onClick = vi.fn()
  render(<><button>Elsewhere</button><GlassMenu label="Menu" activeId="shop" items={[
    { id: "shop", label: "Shop", render: (props, children) => <a href="/shop" data-router {...props}>{children}</a> },
    { id: "out", label: "Log out", onClick },
  ]} /></>)
  const button = screen.getByRole("button", { name: "Menu" })
  expect(button).toHaveAttribute("aria-expanded", "false")
  expect(screen.queryByRole("link")).toBeNull()
  fireEvent.click(button)
  expect(button).toHaveAttribute("aria-expanded", "true")
  expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("aria-current", "page")
  fireEvent.keyDown(document, { key: "Escape" })
  expect(button).toHaveFocus()
  expect(screen.queryByRole("link")).toBeNull()
  fireEvent.click(button)
  fireEvent.pointerDown(screen.getByText("Elsewhere"))
  expect(button).toHaveAttribute("aria-expanded", "false")
  fireEvent.click(button)
  fireEvent.click(screen.getByRole("button", { name: "Log out" }))
  expect(onClick).toHaveBeenCalledOnce()
  expect(screen.queryByRole("link")).toBeNull()
})

test("menu: an animated close also ends without its items", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(260)
  const { container } = render(<GlassMenu label="Menu" items={[{ id: "a", label: "Shop", href: "/shop" }]} />)
  const glass = container.querySelector<HTMLElement>(".mlg-menu__glass")!
  fireEvent.click(screen.getByRole("button", { name: "Menu" }))
  await vi.waitFor(() => expect([glass.style.width, glass.style.height]).toEqual(["260px", "200px"]), { timeout: 3000 })
  fireEvent.click(screen.getByRole("button", { name: "Menu" }))
  await vi.waitFor(() => expect(screen.queryByText("Shop")).toBeNull(), { timeout: 3000 })
  expect([glass.style.width, glass.style.height]).toEqual(["48px", "48px"])
})

test("search: typing, clearing, submitting and results", () => {
  setMedia(MOBILE, "(prefers-reduced-motion: reduce)")
  const onSearch = vi.fn()
  function Search() {
    const [value, setValue] = useState("")
    return <GlassSearch label="Search" clearLabel="Clear" name="q" value={value} onValueChange={setValue} onSearch={onSearch}>{value && <a href="/fern">Fern</a>}</GlassSearch>
  }
  render(<Search />)
  const field = screen.getByRole("textbox", { name: "Search" })
  expect(field).toHaveAttribute("name", "q")
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
  fireEvent.change(field, { target: { value: "fern" } })
  expect(screen.getByRole("link", { name: "Fern" })).toBeInTheDocument()
  fireEvent.submit(screen.getByRole("search"))
  expect(onSearch).toHaveBeenCalledWith("fern")
  fireEvent.click(screen.getByRole("button", { name: "Clear" }))
  expect(field).toHaveValue("")
  expect(field).toHaveFocus()
  expect(screen.queryByRole("link")).toBeNull()
})

test("stepper stays within its limits", () => {
  function Quantity() {
    const [value, setValue] = useState(1)
    return <GlassStepper label="Quantity" decreaseLabel="Less" increaseLabel="More" value={value} onValueChange={setValue} max={2} />
  }
  render(<Quantity />)
  expect(screen.getByRole("button", { name: "Less" })).toBeDisabled()
  fireEvent.click(screen.getByRole("button", { name: "More" }))
  expect(screen.getByRole("group", { name: "Quantity" })).toHaveTextContent("2")
  expect(screen.getByRole("button", { name: "More" })).toBeDisabled()
})

test("menu: closed again before its first frame, it comes to rest", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(260)
  render(<GlassMenu label="Menu" items={[{ id: "a", label: "Shop", href: "/shop" }]} />)
  const glass = await screen.findByTestId("glass")
  vi.stubGlobal("requestAnimationFrame", () => 1)
  vi.stubGlobal("cancelAnimationFrame", () => {})
  const button = screen.getByRole("button", { name: "Menu" })
  fireEvent.click(button)
  expect(glass).toHaveAttribute("data-live")
  fireEvent.click(button)
  expect(glass).not.toHaveAttribute("data-live")
  expect(screen.queryByText("Shop")).toBeNull()
})

test("menu: an outside press counts when the page stops it, and an action leaves the focus on the button", () => {
  setMedia(MOBILE, "(prefers-reduced-motion: reduce)")
  render(<><p onPointerDown={(e) => e.nativeEvent.stopImmediatePropagation()}>Elsewhere</p><GlassMenu label="Menu" items={[{ id: "out", label: "Log out" }]} /></>)
  const button = screen.getByRole("button", { name: "Menu" })
  fireEvent.click(button)
  fireEvent.pointerDown(screen.getByText("Elsewhere"))
  expect(button).toHaveAttribute("aria-expanded", "false")
  fireEvent.click(button)
  fireEvent.click(screen.getByRole("button", { name: "Log out" }))
  expect(button).toHaveFocus()
})

test("search: results are outside the form, empty ones close it, and a locked field has no clear button", () => {
  setMedia(MOBILE, "(prefers-reduced-motion: reduce)")
  const search = (hits: string[], disabled = false) => (
    <GlassSearch label="Search" clearLabel="Clear" value="fe" onValueChange={() => {}} disabled={disabled}>{hits.map((hit) => <button key={hit}>{hit}</button>)}</GlassSearch>
  )
  const { rerender, container } = render(search(["Fern"]))
  expect(screen.getByRole("textbox")).toHaveAttribute("name", "q")
  expect(screen.getByRole("search")).not.toContainElement(screen.getByRole("button", { name: "Fern" }))
  rerender(search([]))
  expect(container.querySelector(".mlg-search__results")).toBeNull()
  rerender(search([], true))
  expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
})

test("search: the panel is never taller than the room above the keyboard", () => {
  vi.stubGlobal("visualViewport", { offsetTop: 0, height: 300, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ top: 200 } as DOMRect)
  const { container } = render(<GlassSearch label="Search" clearLabel="Clear" value="fe" onValueChange={() => {}}><a href="/fern">Fern</a></GlassSearch>)
  expect(container.querySelector<HTMLElement>(".mlg-search__glass")!.style.getPropertyValue("--mlg-room")).toBe("88px")
  expect(container.querySelector(".mlg-search")).toHaveAttribute("data-open")
})

test("search: a keyboard that opens later brings the panel into view, and scrolling measures again", () => {
  const view = Object.assign(new EventTarget(), { offsetTop: 0, height: 800 })
  let top = 240
  vi.stubGlobal("visualViewport", view)
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({ top }) as DOMRect)
  const reveal = vi.fn(() => { top = 0 })
  HTMLElement.prototype.scrollIntoView = reveal
  const { container } = render(<GlassSearch label="Search" clearLabel="Clear" value="fe" onValueChange={() => {}}><a href="/fern">Fern</a></GlassSearch>)
  const room = () => container.querySelector<HTMLElement>(".mlg-search__glass")!.style.getPropertyValue("--mlg-room")
  expect(room()).toBe("548px")
  expect(reveal).not.toHaveBeenCalled()
  view.height = 300
  view.dispatchEvent(new Event("resize")) // the keyboard of another field
  expect(reveal).not.toHaveBeenCalled()
  expect(room()).toBe("52px")
  screen.getByRole("textbox").focus()
  view.dispatchEvent(new Event("resize"))
  expect(reveal).toHaveBeenCalledOnce()
  expect(room()).toBe("288px")
  top = 50
  fireEvent.scroll(window)
  expect(room()).toBe("238px")
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView")
})

test("motion: the engine runs the steps, and the page's own frames take over when it stops", () => {
  let frames: (() => void)[] = []
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => frames.push(f))
  vi.stubGlobal("cancelAnimationFrame", () => {})
  const frame = () => { const due = frames; frames = []; due.forEach((f) => f()) }
  let engineStep: (() => boolean) | undefined
  const release = vi.fn()
  driveWith((step) => { engineStep = step; return release })
  let steps = 0
  animate(() => ++steps < 4)
  engineStep!(); frame()
  engineStep!(); frame()
  expect(steps).toBe(2) // never twice on one frame
  frame() // the engine has gone
  frame()
  expect(steps).toBe(4)
  expect(release).toHaveBeenCalled()
  expect(engineStep!()).toBe(false)
  expect(steps).toBe(4)
  driveWith(() => undefined)
})
