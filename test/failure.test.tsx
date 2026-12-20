import { act, render, screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { GlassButton } from "../src"

vi.mock("../src/vendor/liquid-glass/glass-layer", () => { throw new Error("chunk failed") })

test("a chunk that does not load leaves a working button", async () => {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("max-width"), addEventListener() {}, removeEventListener() {} }))
  render(<GlassButton>Pay</GlassButton>)
  await act(async () => { await new Promise((done) => setTimeout(done, 50)) })
  expect(screen.getByRole("button", { name: "Pay" })).toBeEnabled()
})
