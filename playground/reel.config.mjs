// The README's recordings: https://github.com/opencue/pagereel
const glassReady = `document.querySelector("[data-glass-host]") && [...document.querySelectorAll("[data-glass-host]:not(.mlg-tabs)")].every((host) => "glassReady" in host.dataset)`

const scene = (name, length, start, run) => ({
  path: `?scene=${name}`,
  ready: glassReady,
  prepare: ({ page }) => page.evaluate(() => window.scrollTo(150, 0)),
  // The words behind the glass drift there and back once.
  onFrame: ({ page, progress }) => page.evaluate((x) => window.scrollTo(x, 0), 150 + 70 * (1 - Math.cos(2 * Math.PI * progress))),
  length,
  start,
  run,
})
const below = (on, x, y) => ({ on, x, y })

export default {
  serve: "../demo",
  out: "../docs",
  width: 560,
  height: 252,
  outputWidth: 1000,
  fps: 50,
  quality: 72,
  // The engine's picture of the page leaves this out.
  cursor: { attributes: { "data-glass-skip": "" } },
  scenes: {
    cart: scene("cart", 4600, [300, 232], async ({ move, drag, wait }) => {
      const button = ".mlg-cartbar .mlg-btn"
      await move(button)
      await wait(380)
      await drag(button, below(button, 22, 54), 460)
      await wait(620)
    }),
    checkout: scene("checkout", 5400, [60, 232], async ({ move, drag, wait }) => {
      await move(".mlg-dock .mlg-btn--clear")
      await wait(320)
      const pay = ".mlg-dock .mlg-btn--primary"
      await move(pay)
      await wait(260)
      await drag(pay, below(pay, 70, 60), 460)
      await wait(560)
    }),
    tabbar: scene("tabbar", 6400, [280, 226], async ({ click, wait }) => {
      for (const tab of [4, 2, 3, 1]) {
        await click(`.mlg-tabbar__item:nth-of-type(${tab})`, 460)
        await wait(640)
      }
    }),
    account: scene("account", 6400, [280, 226], async ({ click, drag, wait }) => {
      await click(".mlg-tab >> nth=2")
      await wait(760)
      await drag(".mlg-tab >> nth=2", ".mlg-tab >> nth=0", 1100)
      await wait(760)
    }),
    card: scene("card", 4400, undefined, undefined),
    menu: scene("menu", 6000, [470, 210], async ({ click, move, wait }) => {
      await click(".mlg-menu__button")
      await wait(820)
      await move(".mlg-menu__item >> nth=2", 460)
      await wait(160)
      await move(".mlg-menu__item >> nth=1", 320)
      await wait(260)
      await click(".mlg-menu__button")
      await wait(820)
    }),
    search: scene("search", 6800, [300, 220], async ({ click, type, wait, page }) => {
      await click([200, 56])
      await wait(260)
      await type("monst", { delay: 150 })
      await wait(1000)
      await click(".mlg-search__clear")
      await wait(760)
      await page.evaluate(() => document.activeElement.blur())
    }),
    stepper: scene("stepper", 5600, [300, 226], async ({ click, wait }) => {
      for (const button of ["One more", "One less"]) {
        await click(`[aria-label="${button}"]`, 460)
        await wait(300)
        await click()
        await wait(420)
      }
    }),
  },
}
