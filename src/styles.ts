/** Single source of the components' CSS: injected by them, and written to dist/styles.css. */
export const STYLE_CSS = `
:where(:root){--mlg-accent:#18181b;--mlg-accent-ink:#fff;--mlg-ink:#18181b;--mlg-muted:#52525b;--mlg-surface:rgba(255,255,255,.86);--mlg-line:rgba(0,0,0,.1);--mlg-focus:#2563eb;--mlg-radius:22px;--mlg-z:60}
:where(.dark,[data-theme=dark]){--mlg-accent:#fafafa;--mlg-accent-ink:#18181b;--mlg-ink:#fafafa;--mlg-muted:#a1a1aa;--mlg-surface:rgba(32,32,34,.86);--mlg-line:rgba(255,255,255,.16)}
.mlg,.mlg *{box-sizing:border-box}
.mlg[data-glass-host]{isolation:isolate}
.mlg-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 24px;border:1px solid transparent;border-radius:999px;font:inherit;font-size:15px;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mlg-btn--primary{background:var(--mlg-accent);color:var(--mlg-accent-ink)}
.mlg-btn--clear{background:var(--mlg-surface);color:var(--mlg-ink);border-color:var(--mlg-line);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.mlg-btn:disabled,.mlg-btn[aria-disabled=true]{cursor:not-allowed;opacity:.55}
.mlg-btn[aria-disabled=true]{pointer-events:none}
.mlg-btn:focus-visible,.mlg-tab:focus-visible,.mlg-tabbar__item:focus-visible{outline:3px solid var(--mlg-focus);outline-offset:2px}
.mlg-spin{width:16px;height:16px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:mlg-spin .8s linear infinite}
@keyframes mlg-spin{to{transform:rotate(1turn)}}
.mlg-card{position:relative;padding:18px;border:1px solid var(--mlg-line);border-radius:var(--mlg-radius);background:var(--mlg-surface);color:var(--mlg-ink);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.mlg-cartbar{position:fixed;left:0;right:0;bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + var(--mlg-offset,0px));z-index:var(--mlg-z);display:flex;align-items:center;gap:12px;width:calc(100% - 24px);max-width:480px;margin-inline:auto;padding:8px 8px 8px 20px;border:1px solid var(--mlg-line);border-radius:999px;background:var(--mlg-surface);color:var(--mlg-ink);box-shadow:0 10px 30px -12px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mlg-cartbar__text{min-width:0;flex:1;line-height:1.2}
.mlg-cartbar__label{display:block;font-size:12px;color:var(--mlg-muted)}
.mlg-cartbar__total{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
.mlg-dock{position:fixed;left:0;right:0;bottom:0;z-index:var(--mlg-z);padding:10px 14px max(12px,env(safe-area-inset-bottom,0px));border-top:1px solid var(--mlg-line);border-radius:var(--mlg-radius) var(--mlg-radius) 0 0;background:var(--mlg-surface);color:var(--mlg-ink);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mlg-dock__summary{display:flex;justify-content:space-between;gap:12px;margin:0 6px 8px;font-size:14px}
.mlg-dock__row{display:flex;align-items:stretch;gap:10px}
.mlg-dock__row>.mlg-btn:last-child{flex:1}
.mlg-tabs{position:relative;display:flex;gap:4px;padding:4px;overflow-x:auto;scrollbar-width:none;border-radius:999px;background:rgba(0,0,0,.06);color:var(--mlg-ink)}
:where(.dark,[data-theme=dark]) .mlg-tabs{background:rgba(255,255,255,.1)}
.mlg-tabs::-webkit-scrollbar{display:none}
.mlg-tab{position:relative;display:inline-flex;flex:1 0 auto;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:none;color:var(--mlg-muted);font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mlg-tab[aria-selected=true]{color:var(--mlg-ink)}
.mlg-tab__pill{position:absolute;inset:0;border-radius:999px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.12)}
:where(.dark,[data-theme=dark]) .mlg-tab__pill{background:#3f3f46}
[data-glass-moving] .mlg-tab__pill{opacity:0}
.mlg-tab>:not(.mlg-tab__pill){position:relative;z-index:20}
.mlg-badge{min-width:18px;padding:0 5px;border-radius:999px;background:var(--mlg-accent);color:var(--mlg-accent-ink);font-size:11px;font-weight:700;line-height:18px;text-align:center;font-variant-numeric:tabular-nums}
.mlg-tabbar{--mlg-bar:rgba(31,32,28,.9);--mlg-bar-ink:#fff;--mlg-bar-muted:rgba(255,255,255,.68);--mlg-pill:rgba(255,255,255,.14);position:fixed;left:0;right:0;bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + var(--mlg-offset,0px));z-index:var(--mlg-z);display:flex;gap:2px;width:calc(100% - 24px);max-width:380px;height:68px;margin-inline:auto;padding:6px;border:1px solid rgba(255,255,255,.1);border-radius:24px;background:var(--mlg-bar);box-shadow:0 16px 38px -16px rgba(31,32,28,.68);-webkit-backdrop-filter:blur(12px) saturate(1.5);backdrop-filter:blur(12px) saturate(1.5)}
.mlg-tabbar[data-tone=light]{--mlg-bar:rgba(255,255,255,.88);--mlg-bar-ink:#18181b;--mlg-bar-muted:#52525b;--mlg-pill:rgba(0,0,0,.07);border-color:rgba(0,0,0,.08)}
.mlg-tabbar[hidden]{display:none}
.mlg-tabbar__item{display:flex;flex:1 1 0;min-width:0;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0 4px;border:0;border-radius:18px;background:none;color:var(--mlg-bar-muted);font:inherit;font-size:11px;font-weight:500;line-height:1;text-decoration:none;cursor:pointer;transition:color .2s,scale .35s cubic-bezier(.3,1.6,.5,1);-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mlg-tabbar__item:active{scale:.93}
.mlg-tabbar__item[data-mlg-active=true]{color:var(--mlg-bar-ink)}
.mlg-tabbar__icon{position:relative;display:inline-flex}
.mlg-tabbar__icon>svg{width:24px;height:24px}
.mlg-tabbar__icon>.mlg-badge{position:absolute;top:-5px;left:calc(100% - 9px)}
.mlg-pill{position:absolute!important;top:0;left:0;z-index:-1;margin:0;visibility:hidden;pointer-events:none}
:where(.mlg-pill){border-radius:18px;background:var(--mlg-pill,rgba(255,255,255,.14))}
@media (min-width:1024px){.mlg-mobile{display:none!important}.mlg-dock--row{position:relative;z-index:auto;padding:0;border:0;border-radius:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none}}
@media (prefers-reduced-motion:reduce){.mlg-tabbar__item{transition:none}.mlg-tabbar__item:active{scale:none}.mlg-spin{animation-duration:2s}}
`
