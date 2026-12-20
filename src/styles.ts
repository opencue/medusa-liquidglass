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
.mlg-btn:focus-visible,.mlg-tab:focus-visible,.mlg-menu__button:focus-visible,.mlg-menu__item:focus-visible,.mlg-search__clear:focus-visible,.mlg-tabbar__item:focus-visible{outline:3px solid var(--mlg-focus);outline-offset:2px}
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
.mlg-clip{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.mlg-menu{position:relative;width:48px;height:48px;color:var(--mlg-ink)}
.mlg-menu[data-open],.mlg-search[data-open]{z-index:calc(var(--mlg-z) + 1)}
.mlg-menu__glass{position:absolute;top:0;width:48px;height:48px;border:1px solid var(--mlg-line);border-radius:24px;background:var(--mlg-surface);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mlg-menu[data-align=end] .mlg-menu__glass,.mlg-menu[data-align=end] .mlg-menu__button,.mlg-menu[data-align=end] .mlg-menu__content{right:0}
.mlg-menu[data-align=start] .mlg-menu__glass,.mlg-menu[data-align=start] .mlg-menu__button,.mlg-menu[data-align=start] .mlg-menu__content{left:0}
.mlg-menu__button{position:absolute;top:0;z-index:2;display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.mlg-menu__bars,.mlg-menu__bars::before{display:block;width:18px;height:2px;border-radius:2px;background:currentColor;transition:transform .4s cubic-bezier(.3,1.5,.5,1)}
.mlg-menu__bars{transform:translateY(-3px)}
.mlg-menu__bars::before{content:"";transform:translateY(6px)}
.mlg-menu[data-open] .mlg-menu__bars{transform:rotate(45deg)}
.mlg-menu[data-open] .mlg-menu__bars::before{transform:rotate(-90deg)}
.mlg-menu__content{position:absolute;top:0;display:flex;flex-direction:column;box-sizing:border-box;max-width:calc(100vw - 24px);max-height:var(--mlg-room);padding-bottom:8px;transition:opacity .16s}
.mlg-menu__content[inert]{opacity:0}
.mlg-menu__title{flex:none;display:flex;align-items:center;height:48px;padding:0 20px;font-size:13px;font-weight:600;color:var(--mlg-muted)}
.mlg-menu__list{min-height:0;overflow-y:auto;overscroll-behavior:contain;margin:0;padding:0 8px;list-style:none}
.mlg-menu__list>li{animation:mlg-rise .38s cubic-bezier(.2,.9,.3,1.1) both;animation-delay:calc(60ms + var(--mlg-i)*28ms)}
@keyframes mlg-rise{from{opacity:0;transform:translateY(10px)}}
.mlg-menu__item{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 12px;border:0;border-radius:16px;background:none;color:inherit;font:inherit;font-size:15px;font-weight:500;text-align:start;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mlg-menu__item>svg{width:20px;height:20px;flex:none}
.mlg-menu__label{flex:1;min-width:0}
.mlg-menu__hint{font-size:13px;color:var(--mlg-muted);font-variant-numeric:tabular-nums}
.mlg-menu__item:active,.mlg-menu__item[aria-current=page]{background:color-mix(in srgb,currentColor 12%,transparent)}
@media (hover:hover){.mlg-menu__item:hover{background:color-mix(in srgb,currentColor 12%,transparent)}}
.mlg-search{position:relative;height:52px;color:var(--mlg-ink)}
.mlg-search__glass{position:absolute;inset:0 0 auto;height:52px;margin:0;z-index:1;border:1px solid var(--mlg-line);border-radius:26px;background:var(--mlg-surface);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mlg-search__content{position:absolute;top:0;left:0;right:0;display:flex;flex-direction:column;max-height:var(--mlg-room)}
.mlg-search__row{flex:none;margin:0;display:flex;align-items:center;gap:10px;height:52px;padding:0 6px 0 18px}
.mlg-search__row>svg{flex:none;color:var(--mlg-muted)}
.mlg-search__row>input{flex:1;min-width:0;height:100%;padding:0;border:0;outline:0;background:none;color:inherit;font:inherit;font-size:16px}
.mlg-search__row>input::placeholder{color:var(--mlg-muted);opacity:1}
.mlg-search__glass:focus-within{outline:2px solid var(--mlg-focus);outline-offset:2px}
.mlg-search__glass:focus-within:not(:has(input:focus-visible)){outline:0}
.mlg-search__clear{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--mlg-muted);cursor:pointer}
.mlg-search__results{min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 8px 10px;transition:opacity .14s;animation:mlg-rise .36s cubic-bezier(.2,.9,.3,1.1) both}
.mlg-search__results[inert]{opacity:0}
.mlg-stepper{display:inline-flex;align-items:center;gap:4px;color:var(--mlg-ink)}
.mlg-stepper>.mlg-btn{width:44px;min-height:44px;padding:0;font-size:20px}
.mlg-stepper>output{min-width:34px;text-align:center;font-weight:600;font-variant-numeric:tabular-nums;animation:mlg-rise .3s cubic-bezier(.2,.9,.3,1.2)}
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
@media (prefers-reduced-motion:reduce){.mlg-menu__bars,.mlg-menu__bars::before{transition:none}.mlg-menu__list>li,.mlg-search__results,.mlg-stepper>output{animation:none}.mlg-tabbar__item{transition:none}.mlg-tabbar__item:active{scale:none}.mlg-spin{animation-duration:2s}}
`
