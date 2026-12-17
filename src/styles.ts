// CSS injected into the host page. Every rule is gated by a class on <html>,
// so turning a feature off is just removing the class.
export const PAGE_CSS = `
html.pw-spacing-1 body *:not(#padiway-root){line-height:1.6!important;letter-spacing:.03em!important;word-spacing:.08em!important}
html.pw-spacing-2 body *:not(#padiway-root){line-height:1.9!important;letter-spacing:.06em!important;word-spacing:.16em!important}
html.pw-font body *:not(#padiway-root):not(i):not([class*="icon"]):not([class*="fa-"]):not([class*="material"]){font-family:Verdana,Tahoma,"Segoe UI",Arial,sans-serif!important}
html.pw-contrast-high body,html.pw-contrast-high body *:not(#padiway-root):not(img):not(video):not(svg):not(svg *){background-color:#000!important;color:#fff!important;border-color:#fff!important}
html.pw-contrast-high body a,html.pw-contrast-high body a *{color:#ff0!important}
html.pw-contrast-light body,html.pw-contrast-light body *:not(#padiway-root):not(img):not(video):not(svg):not(svg *){background-color:#fff!important;color:#000!important}
html.pw-contrast-light body a,html.pw-contrast-light body a *{color:#0033cc!important}
html.pw-contrast-dark{filter:invert(1) hue-rotate(180deg)!important;background:#fff!important}
html.pw-contrast-dark img,html.pw-contrast-dark video,html.pw-contrast-dark picture,html.pw-contrast-dark iframe,html.pw-contrast-dark #padiway-root{filter:invert(1) hue-rotate(180deg)!important}
html.pw-easy body a{text-decoration:underline!important;text-underline-offset:.2em!important;font-weight:600!important}
html.pw-easy body button,html.pw-easy body [role="button"],html.pw-easy body select,html.pw-easy body input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]),html.pw-easy body textarea{min-height:48px!important;font-size:max(1em,16px)!important}
html.pw-easy body input[type="checkbox"],html.pw-easy body input[type="radio"]{width:24px!important;height:24px!important}
html.pw-easy body :focus-visible,html.pw-easy body :focus{outline:3px solid #ff8a00!important;outline-offset:2px!important}
html.pw-motion *,html.pw-motion *::before,html.pw-motion *::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important}
html.pw-cursor body,html.pw-cursor body *:not(#padiway-root){cursor:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24'%3E%3Cpath d='M5 3l14 8-6 1.5L10 19z' fill='%23000' stroke='%23fff' stroke-width='1.5'/%3E%3C/svg%3E") 4 2,auto!important}
html.pw-align body *:not(#padiway-root){text-align:start!important}
html.pw-sat-1{filter:saturate(.35)}
html.pw-sat-2{filter:grayscale(1)}
html.pw-contrast-dark.pw-sat-1{filter:invert(1) hue-rotate(180deg) saturate(.35)!important}
html.pw-contrast-dark.pw-sat-2{filter:invert(1) hue-rotate(180deg) grayscale(1)!important}
html.pw-data body *:not(#padiway-root){background-image:none!important}
html.pw-reading body *:not(#padiway-root){cursor:help}
.pw-speaking{outline:3px solid #ff8a00!important;outline-offset:2px!important;background-color:rgba(255,200,0,.25)!important}
.pw-skip{position:absolute!important;left:8px!important;top:-100px!important;z-index:2147483647!important;padding:12px 16px!important;background:#111!important;color:#fff!important;font:600 16px/1.2 system-ui,sans-serif!important;border-radius:6px!important;text-decoration:underline!important}
.pw-skip:focus{top:8px!important}
.pw-img-btn{display:inline-flex!important;align-items:center!important;gap:6px!important;min-height:44px!important;max-width:100%!important;padding:8px 12px!important;border:2px dashed #888!important;border-radius:8px!important;background:#f3f3f3!important;color:#222!important;font:14px/1.3 system-ui,sans-serif!important;cursor:pointer!important;text-align:start!important}
`;

// CSS inside the shadow root (the toolbar itself). Page styles cannot reach it.
export const UI_CSS = `
:host{all:initial}
*{box-sizing:border-box}
.wrap{position:fixed;inset:0;pointer-events:none;font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Tahoma,"Noto Sans","Noto Sans Arabic",sans-serif;color:#14181f}
.trigger{pointer-events:auto;position:fixed;bottom:var(--pw-y,20px);width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:var(--pw-color,#1f4fd1);color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.trigger:focus-visible,button:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #ff8a00;outline-offset:2px}
.left{left:var(--pw-x,20px)}.right{right:var(--pw-x,20px)}
.panel{pointer-events:auto;position:fixed;bottom:calc(var(--pw-y,20px) + 68px);width:min(380px,calc(100vw - 24px));max-height:calc(100vh - 110px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);border:1px solid #d6dae1}
.panel[hidden]{display:none}
.panel.left{left:12px}.panel.right{right:12px}
.head{position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;background:var(--pw-color,#1f4fd1);color:#fff}
.head h2{margin:0;font-size:18px;font-weight:700}
.x{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:50%;width:40px;height:40px;font-size:22px;cursor:pointer}
.body{padding:12px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.tile{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:6px;min-height:84px;padding:10px 12px;border:2px solid #d6dae1;border-radius:12px;background:#f7f8fa;color:#14181f;font:inherit;font-size:15px;font-weight:600;text-align:start;cursor:pointer}
.btn[aria-pressed="true"]{border-color:var(--pw-color,#1f4fd1);background:#eaf0ff}
.tile[aria-pressed="true"]{border-color:var(--pw-color,#1f4fd1);background:#eaf0ff}
.tile small{font-size:12px;font-weight:500;color:#4a5160}
.dots{display:flex;gap:4px}.dots i{width:16px;height:4px;border-radius:2px;background:#cfd4dc}.dots i.on{background:var(--pw-color,#1f4fd1)}
.ico{width:24px;height:24px}
.row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
.btn{flex:1;min-height:44px;padding:8px 12px;border-radius:10px;border:2px solid #d6dae1;background:#fff;font:inherit;font-size:15px;font-weight:600;color:#14181f;cursor:pointer}
.btn.primary{background:var(--pw-color,#1f4fd1);border-color:var(--pw-color,#1f4fd1);color:#fff}
.sec{margin-top:14px}
.sec h3{margin:0 0 6px;font-size:14px;color:#4a5160;font-weight:700}
.outline{list-style:none;margin:0;padding:0;max-height:200px;overflow:auto;border:1px solid #d6dae1;border-radius:10px}
.outline button{display:block;width:100%;text-align:start;padding:10px 12px;border:0;border-bottom:1px solid #eceff3;background:#fff;font:inherit;font-size:14px;cursor:pointer;color:#14181f}
.outline .l2{padding-inline-start:24px}.outline .l3{padding-inline-start:36px}
select{min-height:44px;padding:6px 10px;border-radius:10px;border:2px solid #d6dae1;font:inherit;background:#fff;color:#14181f}
.foot{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 16px;border-top:1px solid #eceff3;font-size:13px}
.foot a{color:#1f4fd1}.brand{display:inline-flex;align-items:center;gap:8px;color:#14181f!important;text-decoration:none}.brand:hover b,.brand:focus-visible b{text-decoration:underline}.brand small{color:#5b6472;font-size:12px}.mark{width:20px;height:20px;flex:none}
.note{font-size:13px;color:#8a1c1c;margin:6px 0 0}
.guide{position:fixed;left:0;right:0;height:44px;margin-top:-22px;border-top:3px solid #ff8a00;border-bottom:3px solid #ff8a00;background:rgba(255,200,0,.12);pointer-events:none}
.guide[hidden],.pill[hidden]{display:none}
.pill{pointer-events:auto;position:fixed;top:12px;left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center;padding:8px 8px 8px 14px;border-radius:999px;background:#14181f;color:#fff;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,.3)}
.pill button{min-height:36px;border:0;border-radius:999px;padding:6px 14px;background:#ff8a00;color:#14181f;font:inherit;font-weight:700;cursor:pointer}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:no-preference){.panel{animation:pw-in .15s ease-out}@keyframes pw-in{from{opacity:0;transform:translateY(8px)}}}
`;
