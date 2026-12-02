import{bt as K}from"./gallery-cache-CTxpyRIt.js";import{f as xe,yt as f}from"./draw-common-CYB3rE7M.js";import{B as ze,S as he,_ as Oe,g as ae,m as ve,t as we,v as j,z as $e}from"./floor-image-job-Cb_BX5O_.js";import{a as ye,d as Me,i as q,o as te,s as C,t as Ce,u as Ee}from"./novel-draw-CDQh92g1.js";import{n as ie,t as Ge}from"./message-toolbar-DqDV3oLB.js";import{i as Ue,n as ke,o as fe,r as ee,t as Te}from"./draw-run-ui-state-apbXn1NT.js";import{getContext as $}from"../../../../../extensions.js";var Le="xb_novel_float_pos",z=8e3,qe="novelai",i={IDLE:"idle",SUBMITTING:"submitting",ACCEPTED:"accepted",UNCERTAIN:"uncertain",QUEUED:"queued",LLM:"llm",GEN:"gen",COOLDOWN:"cooldown",RECONNECTING:"reconnecting",CANCELLING:"cancelling",BACKEND_LEGACY:"backend_legacy",SUCCESS:"success",PARTIAL:"partial",ERROR:"error"},_e=[{value:"default",label:"跟随预设",width:null,height:null},{value:"auto",label:"AI 自动（按构图）",width:null,height:null},{value:"832x1216",label:"832 × 1216  竖图",width:832,height:1216},{value:"1216x832",label:"1216 × 832  横图",width:1216,height:832},{value:"1024x1024",label:"1024 × 1024  方图",width:1024,height:1024},{value:"768x1280",label:"768 x 1280  大竖",width:768,height:1280},{value:"1280x768",label:"1280 x 768  大横",width:1280,height:768}],p=new Map,M=new Map,S=null,l=null,m=null,x=i.IDLE,_=null,u={success:0,total:0,error:null,startTime:0},L=null,Y=null,W=0,g={},ge=!1,ne=null,Be=`
:root {
    --nd-h: 34px;
    --nd-bg: rgba(0, 0, 0, 0.55);
    --nd-bg-solid: rgba(24, 24, 28, 0.98);
    --nd-bg-hover: rgba(0, 0, 0, 0.7);
    --nd-bg-active: rgba(255, 255, 255, 0.1);
    --nd-border: rgba(255, 255, 255, 0.08);
    --nd-border-hover: rgba(255, 255, 255, 0.2);
    --nd-border-subtle: rgba(255, 255, 255, 0.08);
    --nd-text-primary: rgba(255, 255, 255, 0.85);
    --nd-text-secondary: rgba(255, 255, 255, 0.65);
    --nd-text-muted: rgba(255, 255, 255, 0.45);
    --nd-text-dim: rgba(255, 255, 255, 0.25);
    --nd-success: #3ecf8e;
    --nd-warning: #f0b429;
    --nd-error: #f87171;
    --nd-info: #60a5fa;
    --nd-shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
    --nd-radius-sm: 6px;
    --nd-radius-md: 10px;
    --nd-radius-lg: 14px;
}

/* ═══════════════════════════════════════════════════════════════════════════
   楼层按钮样式
   ═══════════════════════════════════════════════════════════════════════════ */
.nd-float {
    position: relative;
    user-select: none;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.nd-capsule {
    width: 74px;
    height: var(--nd-h);
    background: var(--nd-bg);
    border: 1px solid var(--nd-border);
    border-radius: 17px;
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    position: relative;
    overflow: hidden;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}

.nd-float:hover .nd-capsule {
    background: var(--nd-bg-hover);
    border-color: var(--nd-border-hover);
}

.nd-float.working .nd-capsule { border-color: rgba(240, 180, 41, 0.5); }
.nd-float.cooldown .nd-capsule { border-color: rgba(96, 165, 250, 0.6); background: rgba(96, 165, 250, 0.1); }
.nd-float.success .nd-capsule { border-color: rgba(62, 207, 142, 0.6); background: rgba(62, 207, 142, 0.1); }
.nd-float.partial .nd-capsule { border-color: rgba(240, 180, 41, 0.6); background: rgba(240, 180, 41, 0.1); }
.nd-float.error .nd-capsule { border-color: rgba(248, 113, 113, 0.6); background: rgba(248, 113, 113, 0.1); }

.nd-inner {
    display: grid;
    width: 100%;
    height: 100%;
    grid-template-areas: "s";
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    pointer-events: none;
}

.nd-layer {
    grid-area: s;
    min-width: 0;
    min-height: 0;
    display: flex;
    align-items: center;
    width: 100%;
    height: 100%;
    transition: opacity 0.2s, transform 0.2s;
    pointer-events: auto;
}

.nd-layer-idle { opacity: 1; transform: translateY(0); }

.nd-float.working .nd-layer-idle,
.nd-float.cooldown .nd-layer-idle,
.nd-float.success .nd-layer-idle,
.nd-float.partial .nd-layer-idle,
.nd-float.error .nd-layer-idle {
    opacity: 0;
    transform: translateY(-100%);
    pointer-events: none;
}

.nd-btn-draw {
    flex: 1;
    height: 100%;
    border: none;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    color: var(--nd-text-primary);
    transition: background 0.15s;
    font-size: 16px;
}
.nd-btn-draw:hover { background: rgba(255, 255, 255, 0.12); }
.nd-btn-draw:active { transform: scale(0.92); }

.nd-auto-dot {
    position: absolute;
    top: 7px;
    right: 6px;
    width: 6px;
    height: 6px;
    background: var(--nd-success);
    border-radius: 50%;
    box-shadow: 0 0 6px rgba(62, 207, 142, 0.6);
    opacity: 0;
    transform: scale(0);
    transition: all 0.2s;
}
.nd-float.auto-on .nd-auto-dot { opacity: 1; transform: scale(1); }

.nd-sep { width: 1px; height: 12px; background: var(--nd-border); }

.nd-btn-menu {
    width: 24px;
    height: 100%;
    border: none;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--nd-text-dim);
    font-size: 8px;
    opacity: 0.6;
    transition: opacity 0.25s, transform 0.25s;
}
.nd-float:hover .nd-btn-menu { opacity: 1; }
.nd-btn-menu:hover { background: rgba(255, 255, 255, 0.12); color: var(--nd-text-muted); }

.nd-arrow { transition: transform 0.2s; }
.nd-float.expanded .nd-arrow { transform: rotate(180deg); }

.nd-layer-active {
    box-sizing: border-box;
    padding: 0 6px;
    opacity: 0;
    transform: translateY(100%);
    justify-content: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 600;
    color: #fff;
    cursor: pointer;
    pointer-events: none;
}

.nd-float.working .nd-layer-active,
.nd-float.cooldown .nd-layer-active,
.nd-float.success .nd-layer-active,
.nd-float.partial .nd-layer-active,
.nd-float.error .nd-layer-active {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
}

.nd-float.cooldown .nd-layer-active { color: var(--nd-info); }
.nd-float.success .nd-layer-active { color: var(--nd-success); }
.nd-float.partial .nd-layer-active { color: var(--nd-warning); }
.nd-float.error .nd-layer-active { color: var(--nd-error); }

.nd-spin { display: inline-block; animation: nd-spin 1.5s linear infinite; }
.nd-status-icon { flex-shrink: 0; }
.nd-status-text { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@keyframes nd-spin { to { transform: rotate(360deg); } }

.nd-countdown { font-variant-numeric: tabular-nums; min-width: 36px; text-align: center; }

/* 详情弹窗 - 向下展开（楼层按钮用） */
.nd-detail {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    background: rgba(18, 18, 22, 0.98);
    border: 1px solid var(--nd-border);
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 12px;
    color: var(--nd-text-secondary);
    white-space: nowrap;
    box-shadow: var(--nd-shadow-lg);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    opacity: 0;
    visibility: hidden;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 100;
    transform: translateY(-6px) scale(0.96);
    transform-origin: top right;
}

.nd-float.show-detail .nd-detail {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) scale(1);
}

.nd-detail-row { display: flex; align-items: center; gap: 10px; padding: 3px 0; }
.nd-detail-row + .nd-detail-row { margin-top: 6px; padding-top: 8px; border-top: 1px solid var(--nd-border-subtle); }
.nd-detail-icon { opacity: 0.6; font-size: 13px; }
.nd-detail-label { color: var(--nd-text-muted); }
.nd-detail-value { margin-left: auto; font-weight: 600; color: var(--nd-text-primary); }
.nd-detail-value.success { color: var(--nd-success); }
.nd-detail-value.warning { color: var(--nd-warning); }
.nd-detail-value.error { color: var(--nd-error); }

/* 菜单 - 向下展开（楼层按钮用），视觉化画师串预设网格 */
.nd-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 260px;
    height: 380px;
    min-width: 200px;
    max-width: 92vw;
    min-height: 200px;
    max-height: 70vh;
    background: rgba(18, 18, 22, 0.96);
    border: 1px solid var(--nd-border);
    border-radius: 12px;
    padding: 10px;
    box-shadow: var(--nd-shadow-lg);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    opacity: 0;
    visibility: hidden;
    transform: translateY(-6px) scale(0.96);
    transform-origin: top right;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 100;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.nd-float.expanded .nd-menu {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) scale(1);
}

.nd-card {
    background: transparent;
    border: none;
    border-radius: 0;
    overflow: visible;
}

.nd-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 2px;
    min-height: 36px;
}

.nd-label {
    font-size: 11px;
    color: var(--nd-text-muted);
    width: 32px;
    flex-shrink: 0;
    padding: 0;
}

.nd-select {
    flex: 1;
    min-width: 0;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid var(--nd-border-subtle);
    color: var(--nd-text-primary);
    font-size: 11px;
    min-height: 32px;
    border-radius: 6px;
    padding: 6px 8px;
    margin: 0;
    box-sizing: border-box;
    outline: none;
    cursor: pointer;
    text-align: center;
    text-align-last: center;
    transition: border-color 0.2s;
    vertical-align: middle;
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
}
.nd-select:hover { border-color: rgba(255, 255, 255, 0.2); }
.nd-select:focus { border-color: rgba(255, 255, 255, 0.3); }
.nd-select option { background: #1a1a1e; color: #eee; text-align: left; }
.nd-select.size { font-family: "SF Mono", "Menlo", "Consolas", monospace; font-size: 11px; }

.nd-inner-sep { display: none; }

.nd-controls { display: flex; align-items: center; gap: 8px; margin-top: 10px; }

.nd-auto {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--nd-border-subtle);
    border-radius: var(--nd-radius-sm);
    cursor: pointer;
    transition: all 0.15s;
}
.nd-auto:hover { background: rgba(255, 255, 255, 0.08); }
.nd-auto.on { background: rgba(62, 207, 142, 0.08); border-color: rgba(62, 207, 142, 0.3); }

.nd-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    transition: all 0.2s;
}
.nd-auto.on .nd-dot { background: var(--nd-success); box-shadow: 0 0 8px rgba(62, 207, 142, 0.5); }

.nd-auto-text { font-size: 12px; color: var(--nd-text-muted); }
.nd-auto:hover .nd-auto-text { color: var(--nd-text-secondary); }
.nd-auto.on .nd-auto-text { color: rgba(62, 207, 142, 0.95); }

.nd-gear {
    width: 36px;
    height: 36px;
    border: 1px solid var(--nd-border-subtle);
    border-radius: var(--nd-radius-sm);
    background: rgba(255, 255, 255, 0.03);
    color: var(--nd-text-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.15s;
}
.nd-gear:hover { background: rgba(255, 255, 255, 0.08); color: var(--nd-text-secondary); }

/* ═══════════════════════════════════════════════════════════════════════════
   画师串预设网格
   ═══════════════════════════════════════════════════════════════════════════ */
/* 结构与已验证可用的 nai-preset-switcher 对齐：
   普通 block 卡片（不用 button/flex），缩略图直接是 <img> 本身 */
.nd-preset-grid {
    flex: 1;
    min-height: 0;
    margin-top: 10px;
    display: grid;
    /* 固定 4 列：菜单宽 260px，内容约 240px，每列约 54px（原卡片一半） */
    grid-template-columns: repeat(4, 1fr);
    grid-auto-rows: max-content;
    align-items: start;
    gap: 6px;
    align-content: start;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}

.nd-preset-card {
    position: relative;
    border: 1px solid var(--nd-border-subtle);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.03);
    overflow: hidden;
    cursor: pointer;
    -webkit-user-select: none;
    user-select: none;
    transition: border-color 0.15s, background 0.15s, transform 0.1s;
}
.nd-preset-card:hover { border-color: rgba(255, 255, 255, 0.28); background: rgba(255, 255, 255, 0.07); }
.nd-preset-card:active { transform: scale(0.96); }
.nd-preset-card.active {
    border: 1px solid var(--nd-success);
    box-shadow: 0 0 8px rgba(62, 207, 142, 0.35);
    background: rgba(62, 207, 142, 0.08);
}

/* 缩略图固定像素高度：绝不依赖 aspect-ratio 或百分比 padding，
   否则该 WebView 会把高度算成 0，导致卡片被压成细线、全部挤在一起不滚动 */
.nd-preset-thumb {
    width: 100%;
    height: 75px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.05);
    display: block;
    pointer-events: none;
}
.nd-preset-thumb.empty {
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.35);
    font-size: 10px;
    line-height: 1.2;
    text-align: center;
    padding: 2px;
    box-sizing: border-box;
}

.nd-preset-check {
    position: absolute;
    top: 2px;
    right: 2px;
    z-index: 2;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--nd-success);
    color: #0b1712;
    font-size: 9px;
    font-weight: 700;
    display: none;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}
.nd-preset-card.active .nd-preset-check { display: flex; }

.nd-preset-name {
    font-size: 10px;
    line-height: 1.25;
    color: var(--nd-text-secondary);
    padding: 3px 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
}
.nd-preset-card.active .nd-preset-name { color: var(--nd-text-primary); }

.nd-preset-empty {
    grid-column: 1 / -1;
    text-align: center;
    color: var(--nd-text-muted);
    font-size: 11px;
    padding: 24px 0;
}

/* ═══════════════════════════════════════════════════════════════════════════
   悬浮按钮样式（固定定位，可拖拽）
   ═══════════════════════════════════════════════════════════════════════════ */
.nd-floating-global {
    position: fixed;
    z-index: 10000;
    user-select: none;
    will-change: transform;
    transition: transform 0.25s ease;
}

/* 貼邊半藏：膠囊一半移出螢幕；吸附時隱藏跳圖鈕 */
.nd-floating-global.nd-docked-left { transform: translateX(-50%); }
.nd-floating-global.nd-docked-right { transform: translateX(50%); }
.nd-floating-global[class*="nd-docked"] .nd-img-jump { display: none; }

.nd-floating-global .nd-capsule {
    background: var(--nd-bg-solid);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    touch-action: none;
    cursor: grab;
}

/* 跳圖上下鈕：絕對定位在膠囊外，不影響膠囊尺寸與拖曳 */
.nd-floating-global .nd-img-jump {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: 34px;
    height: 22px;
    border: none;
    border-radius: 11px;
    background: transparent;
    color: #000;
    font-size: 12px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: none;
    z-index: 1;
    padding: 0;
}
.nd-floating-global .nd-img-jump-prev { bottom: calc(100% + 4px); }
.nd-floating-global .nd-img-jump-next { top: calc(100% + 4px); }
.nd-floating-global .nd-img-jump:hover { color: #000; opacity: 0.65; }

.nd-floating-global .nd-capsule:active { cursor: grabbing; }

/* 悬浮按钮的详情和菜单向上展开 */
.nd-floating-global .nd-detail {
    top: auto;
    bottom: calc(100% + 10px);
    transform: translateY(4px) scale(0.96);
    transform-origin: bottom right;
}

.nd-floating-global.show-detail .nd-detail {
    transform: translateY(0) scale(1);
}

.nd-floating-global .nd-detail::after {
    content: '';
    position: absolute;
    top: auto;
    bottom: -6px;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: rgba(18, 18, 22, 0.98);
    border-bottom-color: transparent;
}

.nd-floating-global .nd-menu {
    top: auto;
    bottom: calc(100% + 10px);
    transform: translateY(6px) scale(0.98);
    transform-origin: bottom right;
}

.nd-floating-global.expanded .nd-menu {
    transform: translateY(0) scale(1);
}

/* 悬浮按钮箭头向上 */
.nd-floating-global .nd-arrow { transform: rotate(180deg); }
.nd-floating-global.expanded .nd-arrow { transform: rotate(0deg); }
`;function se(){if(ge)return;ge=!0;const e=document.createElement("style");e.id="nd-float-styles",e.textContent=Be,document.head.appendChild(e)}function s(e,t,n){const o=document.createElement(e);return t&&(o.className=t),n!==void 0&&(o.textContent=n),o}function Q(e){if(!e)return;const t=C(),n=t.paramsPresets||[],o=t.selectedParamsPresetId;e.replaceChildren(),n.forEach(r=>{const a=document.createElement("option");a.value=r.id,a.textContent=r.name||"未命名",r.id===o&&(a.selected=!0),e.appendChild(a)})}function G(e){if(!e)return;const t=C().overrideSize||"default";e.replaceChildren(),_e.forEach(n=>{const o=document.createElement("option");o.value=n.value,o.textContent=n.label,n.value===t&&(o.selected=!0),e.appendChild(o)})}function U(e){if(!e)return;const t=C(),n=t.paramsPresets||[],o=t.selectedParamsPresetId;if(e.replaceChildren(),!n.length){e.appendChild(s("div","nd-preset-empty","暂无画师串预设"));return}n.forEach(r=>{const a=s("div",`nd-preset-card${r.id===o?" active":""}`);a.dataset.presetId=r.id,a.title=r.name||"未命名",a.style.alignSelf="start";const d=()=>{const c=s("div","nd-preset-thumb empty","无预览");return c.style.cssText="width:100%;height:75px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.35);font-size:10px;line-height:1.2;text-align:center;padding:2px;box-sizing:border-box;",c};if(r.thumbnail){const c=document.createElement("img");c.className="nd-preset-thumb",c.alt="",c.loading="lazy",c.decoding="async",c.style.cssText="width:100%;height:75px;object-fit:cover;display:block;background:rgba(255,255,255,0.05);box-sizing:border-box;",c.src=r.thumbnail,c.addEventListener("error",()=>c.replaceWith(d()),{once:!0}),a.appendChild(c)}else a.appendChild(d());a.appendChild(s("span","nd-preset-check","✓")),a.appendChild(s("div","nd-preset-name",r.name||"未命名")),e.appendChild(a)})}function Ye(e){return{messageId:e,root:null,state:i.IDLE,result:{success:0,total:0,error:null,startTime:0},autoResetTimer:null,cooldownRafId:null,cooldownEndTime:0,$cache:{},_cleanup:null}}function je(e){const t=C().mode==="auto",n=document.createElement("div");n.className=`nd-float${t?" auto-on":""}`,n.dataset.messageId=e;const o=s("div","nd-capsule"),r=s("div","nd-inner"),a=s("div","nd-layer nd-layer-idle"),d=s("button","nd-btn-draw");d.title="点击生成配图",d.appendChild(s("span","","🎨")),d.appendChild(s("span","nd-auto-dot"));const c=s("div","nd-sep"),h=s("button","nd-btn-menu");h.title="展开菜单",h.appendChild(s("span","nd-arrow","▼")),a.append(d,c,h);const I=s("div","nd-layer nd-layer-active");I.append(s("span","nd-status-icon","⏳"),s("span","nd-status-text",f.analysis)),r.append(a,I),o.appendChild(r);const A=s("div","nd-detail"),D=s("div","nd-detail-row");D.append(s("span","nd-detail-icon","📊"),s("span","nd-detail-label","结果"),s("span","nd-detail-value nd-result","-"));const R=s("div","nd-detail-row nd-error-row");R.style.display="none",R.append(s("span","nd-detail-icon","💡"),s("span","nd-detail-label","原因"),s("span","nd-detail-value error nd-error","-"));const w=s("div","nd-detail-row");w.append(s("span","nd-detail-icon","⏱"),s("span","nd-detail-label","耗时"),s("span","nd-detail-value nd-time","-")),A.append(D,R,w);const v=s("div","nd-menu"),y=s("select","nd-select size nd-size-select");G(y);const T=s("div","nd-controls"),E=s("div",`nd-auto${t?" on":""} nd-auto-toggle`);E.append(s("span","nd-dot"),s("span","nd-auto-text","自动配图"));const b=s("button","nd-gear nd-settings-btn","⚙");b.title="打开设置",T.append(E,y,b),v.append(T);const F=s("div","nd-preset-grid");return U(F),v.append(F),n.append(o,A,v),n}function We(e){const t=e.root;t&&(e.$cache={statusIcon:t.querySelector(".nd-status-icon"),statusText:t.querySelector(".nd-status-text"),result:t.querySelector(".nd-result"),errorRow:t.querySelector(".nd-error-row"),error:t.querySelector(".nd-error"),time:t.querySelector(".nd-time"),presetSelect:t.querySelector(".nd-preset-select"),sizeSelect:t.querySelector(".nd-size-select"),presetGrid:t.querySelector(".nd-preset-grid"),autoToggle:t.querySelector(".nd-auto-toggle")})}function O(e,t,n={}){const o=p.get(e);if(!o?.root)return;const r=o.root;o.state=t,o.autoResetTimer&&(clearTimeout(o.autoResetTimer),o.autoResetTimer=null),t!==i.COOLDOWN&&o.cooldownRafId&&(cancelAnimationFrame(o.cooldownRafId),o.cooldownRafId=null,o.cooldownEndTime=0),r.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:a,statusText:d}=o.$cache;switch(d&&(d.className="nd-status-text"),t){case i.IDLE:o.result={success:0,total:0,error:null,startTime:0};break;case i.SUBMITTING:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),a&&(a.textContent="↥",a.className="nd-status-icon nd-spin"),d&&(d.textContent=f.submitting);break;case i.ACCEPTED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),a&&(a.textContent=ke(n),a.className="nd-status-icon nd-spin"),d&&(d.textContent=Te(n));break;case i.UNCERTAIN:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),a&&(a.textContent="↻",a.className="nd-status-icon nd-spin"),d&&(d.textContent=f.uncertain);break;case i.QUEUED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),a&&(a.textContent="⌛",a.className="nd-status-icon"),d&&(d.textContent=f.queued),o.result.total=n.total||o.result.total||0;break;case i.LLM:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),a&&(a.textContent="⏳",a.className="nd-status-icon nd-spin"),d&&(d.textContent=xe(n));break;case i.GEN:r.classList.add("working"),a&&(a.textContent="🎨",a.className="nd-status-icon nd-spin"),d&&(d.textContent=`${n.current||0}/${n.total||0}`),o.result.total=n.total||0;break;case i.COOLDOWN:r.classList.add("cooldown"),a&&(a.textContent="⏳",a.className="nd-status-icon nd-spin"),He(o,n);break;case i.RECONNECTING:r.classList.add("working"),a&&(a.textContent="↻",a.className="nd-status-icon nd-spin"),d&&(d.textContent=f.reconnecting);break;case i.CANCELLING:r.classList.add("working"),a&&(a.textContent="⏳",a.className="nd-status-icon nd-spin"),d&&(d.textContent=f.cancelling);break;case i.BACKEND_LEGACY:r.classList.add("working"),a&&(a.textContent="↪",a.className="nd-status-icon"),d&&(d.textContent=f.legacy);break;case i.SUCCESS:r.classList.add("success"),a&&(a.textContent="✓",a.className="nd-status-icon"),d&&(d.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>O(e,i.IDLE),z);break;case i.PARTIAL:r.classList.add("partial"),a&&(a.textContent="⚠",a.className="nd-status-icon"),d&&(d.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>O(e,i.IDLE),z);break;case i.ERROR:r.classList.add("error"),a&&(a.textContent="✗",a.className="nd-status-icon"),d&&(d.textContent=n.unknown?f.unknown:f.error),o.result.error=n.error,o.autoResetTimer=setTimeout(()=>O(e,i.IDLE),z);break}}async function P(e,t={}){const n=te(e);if(n){X(e,n.state,n.data);return}const o=ae(e),r=await Oe(e).catch(()=>null);if(!r||!j(o))return;e=$().chat.indexOf(o.message);const a=te(e);if(a){X(e,a.state,a.data);return}const d=$(),c=String(d?.chatId||""),h=d?.chat?.[Number(e)];if(!c||!h)return;const I=Number.isInteger(h.swipe_id)?h.swipe_id:0,A=Number.isSafeInteger(r.swipeIndex)?r.swipeIndex:I,D=r.provider||t?.provider||qe,R=r.runId||t?.runId||"",w={chatId:c,messageId:e,swipeIndex:A,provider:D,runId:R},v=Ue({detail:t,pending:r.pending,...w}),y=r.backendAccepted&&!ee(v)?{...v,stage:"reattaching"}:v,T=r.cancelling?{...y,...w,phase:"cancelling"}:r.backendAccepted?{...y,...w,phase:"active"}:y,E=p.get(e);if(E){const b=fe({currentState:E.state,pending:r.pending,detail:T,...w});(b!==E.state||b===i.ACCEPTED&&ee(v))&&O(e,b,T)}if(l&&Number(e)===q()){const b=fe({currentState:x,pending:r.pending,detail:T,...w});r.pending&&(_=Number(e)),(b!==x||b===i.ACCEPTED&&ee(v))&&N(b,T)}}function Qe(e={}){const t=$e(e,$());if(!t)return;const n=q();(p.has(t.messageId)||l&&t.messageId===n)&&P(t.messageId,e)}function kt(){const e=q();if(l){const t=e>=0?te(e):null;t?(_=e,N(t.state,t.data)):N(i.IDLE)}e>=0&&P(e)}function Se({cooldownUntil:e,duration:t}={}){const n=Number(e);return Number.isFinite(n)&&n>0?n:Date.now()+Math.max(0,Number(t)||0)}function He(e,t){e.cooldownRafId&&cancelAnimationFrame(e.cooldownRafId),e.cooldownEndTime=Se(t);function n(){if(!e.cooldownEndTime)return;const o=Math.max(0,e.cooldownEndTime-Date.now()),r=e.$cache?.statusText;if(r&&(r.textContent=`${(o/1e3).toFixed(1)}s`,r.className="nd-status-text nd-countdown"),o<=0){e.cooldownRafId=null,e.cooldownEndTime=0;return}e.cooldownRafId=requestAnimationFrame(n)}e.cooldownRafId=requestAnimationFrame(n)}function Xe(e){const t=p.get(e);if(!t?.root)return;const{result:n,errorRow:o,error:r,time:a}=t.$cache,{result:d,state:c}=t,h=d.startTime?((Date.now()-d.startTime)/1e3).toFixed(1):"-";c===i.SUCCESS||c===i.PARTIAL?(n&&(n.textContent=`${d.success}/${d.total} 成功`,n.className=`nd-detail-value ${c===i.SUCCESS?"success":"warning"}`),o&&(o.style.display=c===i.PARTIAL?"flex":"none"),r&&c===i.PARTIAL&&(r.textContent=`${d.total-d.success} 张失败`)):c===i.ERROR&&(n&&(n.textContent=d.error?.label||K.redrawFailed,n.className="nd-detail-value error"),o&&(o.style.display="flex"),r&&(r.textContent=d.error?.desc||"未知错误")),a&&(a.textContent=`${h}s`)}async function Ve(e){const t=p.get(e);if(!(!t||t.state!==i.IDLE))try{await ye({messageId:e,onStateChange:(n,o,r)=>{X(r,n,o)}})}catch(n){if(n.drawTaskReported)return;n instanceof we||he(n)?toastr?.info?.(n.message):(console.error(n),toastr?.error?.(n.message))}}async function Ke(e){const t=ae(e);try{const n=Ce(e,{target:t});n&&j(t)&&(O($().chat.indexOf(t.message),i.CANCELLING),toastr?.info?.("正在中止"));const o=await ve(e,{target:t});if(!n&&o&&j(t)){toastr?.info?.("正在中止");const r=$().chat.indexOf(t.message);P(r,{messageId:r,phase:"cancelling"})}}catch(n){console.error("[NovelDraw] 中止失败:",n),toastr?.error?.(K.cancelFailed)}}function Je(e){const{messageId:t,root:n}=e;n.querySelector(".nd-btn-draw")?.addEventListener("click",r=>{r.stopPropagation(),Ve(t)}),n.querySelector(".nd-btn-menu")?.addEventListener("click",r=>{r.stopPropagation(),n.classList.remove("show-detail"),n.classList.contains("expanded")||(Ze(t),et(t)),n.classList.toggle("expanded")}),n.querySelector(".nd-layer-active")?.addEventListener("click",r=>{r.stopPropagation();const a=e.state;[i.SUBMITTING,i.ACCEPTED,i.UNCERTAIN,i.QUEUED,i.LLM,i.GEN,i.COOLDOWN,i.RECONNECTING,i.BACKEND_LEGACY].includes(a)?Ke(t):[i.SUCCESS,i.PARTIAL,i.ERROR].includes(a)&&(Xe(t),n.classList.toggle("show-detail"))}),e.$cache.presetSelect?.addEventListener("change",async r=>{await H(r.target.value)}),e.$cache.sizeSelect?.addEventListener("change",async r=>{await Re(r.target.value)}),e.$cache.presetGrid?.addEventListener("click",async r=>{const a=r.target.closest(".nd-preset-card");if(!a)return;r.stopPropagation();const d=a.dataset.presetId;d&&d!==C().selectedParamsPresetId&&await H(d),n.classList.remove("expanded")}),e.$cache.autoToggle?.addEventListener("click",async()=>{await Ne()}),n.querySelector(".nd-settings-btn")?.addEventListener("click",r=>{r.stopPropagation(),n.classList.remove("expanded"),Ee()});const o=r=>{n.contains(r.target)||n.classList.remove("expanded","show-detail")};document.addEventListener("click",o,{passive:!0}),e._cleanup=()=>{document.removeEventListener("click",o),e.autoResetTimer&&clearTimeout(e.autoResetTimer),e.autoResetTimer=null,e.cooldownRafId&&cancelAnimationFrame(e.cooldownRafId),e.cooldownRafId=null,e.cooldownEndTime=null}}function Ze(e){const t=p.get(e),n=t?.$cache?.presetSelect;Q(n),U(t?.$cache?.presetGrid)}function et(e){const t=p.get(e)?.$cache?.sizeSelect;G(t)}async function le(e,t,n){const o=await Me(e,t);return o&&typeof n=="function"&&n(),o}async function H(e){return le(t=>{t.selectedParamsPresetId=e},"预设已切换",Fe)}async function Re(e){return le(t=>{t.overrideSize=e},"尺寸已切换",mt)}async function Ne(){const e=C().mode==="auto"?"manual":"auto";return le(t=>{t.mode=e},e==="auto"?"自动配图已开启":"自动配图已关闭",bt)}function oe(e,t){if(p.has(t)){const r=p.get(t);if(r.root?.isConnected)return P(t),r;r._cleanup?.(),p.delete(t)}se();const n=Ye(t),o=je(t);return n.root=o,Ge(t,o,{position:"right",id:`novel-draw-${t}`})?(We(n),Je(n),p.set(t,n),P(t),n):null}function tt(){S||(S=new IntersectionObserver(e=>{const t=[];for(const n of e){if(!n.isIntersecting)continue;const o=n.target,r=Number(o.getAttribute("mesid"));M.has(r)&&(t.push({el:o,mid:r}),M.delete(r),S.unobserve(o))}t.length>0&&requestAnimationFrame(()=>{for(const{el:n,mid:o}of t)oe(n,o)})},{rootMargin:"300px"}))}function nt(e,t,n={}){if(C().showFloorButton===!1)return null;const{force:o=!1}=n;if(se(),p.has(t)){const a=p.get(t);if(a.root?.isConnected)return a;a._cleanup?.(),p.delete(t)}if(o)return oe(e,t);const r=e.getBoundingClientRect();return r.top<window.innerHeight+500&&r.bottom>-500?oe(e,t):(tt(),M.set(t,!0),S.observe(e),null)}function Tt(e,t){S?.unobserve(e),M.delete(t);const n=p.get(t);!n||!e.contains(n.root)||(n.autoResetTimer&&clearTimeout(n.autoResetTimer),n.cooldownRafId&&cancelAnimationFrame(n.cooldownRafId),n._cleanup?.(),ie(t,n.root),p.delete(t))}function X(e,t,n={}){let o=p.get(e);if(!o?.root?.isConnected){const r=document.querySelector(`.mes[mesid="${e}"]`);r&&(o=nt(r,e,{force:!0}))}o&&O(e,t,n),l&&e===q()&&(_=e,N(t,n))}function ot(){try{const t=localStorage.getItem(Le);if(t)return JSON.parse(t)}catch{}const e=document.getElementById("xiaobaix-debug-mini");if(e){const t=e.getBoundingClientRect();return{left:t.left,top:t.bottom+8}}return{left:window.innerWidth-110,top:window.innerHeight-80}}var de=null;function ce(e){l&&(de=e,l.classList.toggle("nd-docked-left",e==="left"),l.classList.toggle("nd-docked-right",e==="right"))}function Ie(){if(!l)return;const e=parseFloat(l.style.left)||0,t=parseFloat(l.style.top)||0;try{localStorage.setItem(Le,JSON.stringify({left:Math.round(e),top:Math.round(t),docked:de||""}))}catch{}}function re(){if(!l)return;const e=ot(),t=l.offsetWidth||77,n=l.offsetHeight||34,o=30;l.style.left=`${Math.max(0,Math.min(e.left,window.innerWidth-t))}px`,l.style.top=`${Math.max(o,Math.min(e.top,window.innerHeight-n-o))}px`,ce(e.docked==="left"||e.docked==="right"?e.docked:null)}function V(){Y&&(cancelAnimationFrame(Y),Y=null),W=0}function rt(e){V(),W=Se(e);function t(){if(!W)return;const n=Math.max(0,W-Date.now()),o=g.statusText;if(o&&(o.textContent=`${(n/1e3).toFixed(1)}s`,o.className="nd-status-text nd-countdown"),n<=0){V();return}Y=requestAnimationFrame(t)}Y=requestAnimationFrame(t)}function N(e,t={}){if(!l)return;x=e,L&&(clearTimeout(L),L=null),e!==i.COOLDOWN&&V(),l.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:n,statusText:o}=g;if(!(!n||!o))switch(o.className="nd-status-text",e){case i.IDLE:_=null,u={success:0,total:0,error:null,startTime:0};break;case i.SUBMITTING:l.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="↥",n.className="nd-status-icon nd-spin",o.textContent=f.submitting;break;case i.ACCEPTED:l.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent=ke(t),n.className="nd-status-icon nd-spin",o.textContent=Te(t);break;case i.UNCERTAIN:l.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="↻",n.className="nd-status-icon nd-spin",o.textContent=f.uncertain;break;case i.QUEUED:l.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="⌛",n.className="nd-status-icon",o.textContent=f.queued;break;case i.LLM:l.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="⏳",n.className="nd-status-icon nd-spin",o.textContent=xe(t);break;case i.GEN:l.classList.add("working"),n.textContent="🎨",n.className="nd-status-icon nd-spin",o.textContent=`${t.current||0}/${t.total||0}`,u.total=t.total||0;break;case i.COOLDOWN:l.classList.add("cooldown"),n.textContent="⏳",n.className="nd-status-icon nd-spin",rt(t);break;case i.RECONNECTING:l.classList.add("working"),n.textContent="↻",n.className="nd-status-icon nd-spin",o.textContent=f.reconnecting;break;case i.CANCELLING:l.classList.add("working"),n.textContent="⏳",n.className="nd-status-icon nd-spin",o.textContent=f.cancelling;break;case i.BACKEND_LEGACY:l.classList.add("working"),n.textContent="↪",n.className="nd-status-icon",o.textContent=f.legacy;break;case i.SUCCESS:l.classList.add("success"),n.textContent="✓",n.className="nd-status-icon",o.textContent=`${t.success}/${t.total}`,u.success=t.success,u.total=t.total,L=setTimeout(()=>N(i.IDLE),z);break;case i.PARTIAL:l.classList.add("partial"),n.textContent="⚠",n.className="nd-status-icon",o.textContent=`${t.success}/${t.total}`,u.success=t.success,u.total=t.total,L=setTimeout(()=>N(i.IDLE),z);break;case i.ERROR:l.classList.add("error"),n.textContent="✗",n.className="nd-status-icon",o.textContent=t.unknown?f.unknown:f.error,u.error=t.error,L=setTimeout(()=>N(i.IDLE),z);break}}function at(){const{detailResult:e,detailErrorRow:t,detailError:n,detailTime:o}=g;if(!e)return;const r=u.startTime?((Date.now()-u.startTime)/1e3).toFixed(1):"-";x===i.SUCCESS||x===i.PARTIAL?(e.textContent=`${u.success}/${u.total} 成功`,e.className=`nd-detail-value ${x===i.SUCCESS?"success":"warning"}`,t.style.display=x===i.PARTIAL?"flex":"none",x===i.PARTIAL&&(n.textContent=`${u.total-u.success} 张失败`)):x===i.ERROR&&(e.textContent=u.error?.label||K.redrawFailed,e.className="nd-detail-value error",t.style.display="flex",n.textContent=u.error?.desc||"未知错误"),o.textContent=`${r}s`}function it(e){if(e.button===0){if(de){ce(null),Ie(),e.preventDefault();return}m={startX:e.clientX,startY:e.clientY,startLeft:l.getBoundingClientRect().left,startTop:l.getBoundingClientRect().top,pointerId:e.pointerId,moved:!1,originalTarget:e.target};try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}e.preventDefault()}}function st(e){if(!m||m.pointerId!==e.pointerId)return;const t=e.clientX-m.startX,n=e.clientY-m.startY;if(!m.moved&&(Math.abs(t)>3||Math.abs(n)>3)&&(m.moved=!0),m.moved){const o=l.offsetWidth||88,r=l.offsetHeight||36,a=30;l.style.left=`${Math.max(0,Math.min(m.startLeft+t,window.innerWidth-o))}px`,l.style.top=`${Math.max(a,Math.min(m.startTop+n,window.innerHeight-r-a))}px`}e.preventDefault()}function me(e){if(!m||m.pointerId!==e.pointerId)return;const{moved:t,originalTarget:n}=m;try{e.currentTarget.releasePointerCapture(e.pointerId)}catch{}if(m=null,t){const o=parseFloat(l.style.left)||0,r=l.offsetWidth||88,a=28;let d=null;o<=a?d="left":o>=window.innerWidth-r-a&&(d="right"),ce(d),Ie()}else dt(n)}function lt(){return[...document.querySelectorAll("#chat .mes .mes_text .xb-nd-img")].filter(e=>e.offsetHeight>0&&e.offsetWidth>0&&e.querySelector("img"))}function be(e){const t=window.innerHeight/2;let n=null,o=1/0;for(const r of lt()){const a=r.getBoundingClientRect();if(e<0&&a.bottom<t-1){const d=t-a.bottom;d<o&&(o=d,n=r)}else if(e>0&&a.top>t+1){const d=a.top-t;d<o&&(o=d,n=r)}}n&&n.scrollIntoView({behavior:"smooth",block:"center"})}function dt(e){e.closest(".nd-btn-draw")?ct():e.closest(".nd-btn-menu")?(l.classList.remove("show-detail"),l.classList.contains("expanded")||(pt(),ft()),l.classList.toggle("expanded")):e.closest(".nd-layer-active")&&([i.SUBMITTING,i.ACCEPTED,i.UNCERTAIN,i.QUEUED,i.LLM,i.GEN,i.COOLDOWN,i.RECONNECTING,i.BACKEND_LEGACY].includes(x)?ut():[i.SUCCESS,i.PARTIAL,i.ERROR].includes(x)&&(at(),l.classList.toggle("show-detail")))}async function ct(){if(x!==i.IDLE)return;const e=q();if(e<0){toastr?.warning?.("没有可配图的AI消息");return}_=e;try{await ye({messageId:e,onStateChange:(t,n,o)=>{X(o,t,n)}})}catch(t){if(t.drawTaskReported)return;t instanceof we||he(t)?toastr?.info?.(t.message):(console.error(t),toastr?.error?.(t.message))}}async function ut(){const e=_,t=ae(e);try{const n=e>=0&&Ce(e,{target:t});n&&j(t)&&(N(i.CANCELLING),toastr?.info?.("正在中止"));const o=e>=0&&await ve(e,{target:t});if(!n&&o&&j(t)){toastr?.info?.("正在中止");const r=$().chat.indexOf(t.message);P(r,{messageId:r,phase:"cancelling"})}}catch(n){console.error("[NovelDraw] 中止失败:",n),toastr?.error?.(K.cancelFailed)}}function pt(){Q(g.presetSelect),U(g.presetGrid)}function ft(){G(g.sizeSelect)}function gt(){l&&(g={capsule:l.querySelector(".nd-capsule"),statusIcon:l.querySelector(".nd-status-icon"),statusText:l.querySelector(".nd-status-text"),detailResult:l.querySelector(".nd-result"),detailErrorRow:l.querySelector(".nd-error-row"),detailError:l.querySelector(".nd-error"),detailTime:l.querySelector(".nd-time"),presetSelect:l.querySelector(".nd-preset-select"),sizeSelect:l.querySelector(".nd-size-select"),presetGrid:l.querySelector(".nd-preset-grid"),autoToggle:l.querySelector(".nd-auto-toggle")})}function Ae(e){l&&!l.contains(e.target)&&l.classList.remove("expanded","show-detail")}function De(){if(l)return;const e=C();if(e.showFloatingButton!==!0)return;se();const t=e.mode==="auto";l=document.createElement("div"),l.className=`nd-float nd-floating-global${t?" auto-on":""}`,l.id="nd-floating-global";const n=s("div","nd-detail"),o=s("div","nd-detail-row");o.append(s("span","nd-detail-icon","📊"),s("span","nd-detail-label","结果"),s("span","nd-detail-value nd-result","-"));const r=s("div","nd-detail-row nd-error-row");r.style.display="none",r.append(s("span","nd-detail-icon","💡"),s("span","nd-detail-label","原因"),s("span","nd-detail-value error nd-error","-"));const a=s("div","nd-detail-row");a.append(s("span","nd-detail-icon","⏱"),s("span","nd-detail-label","耗时"),s("span","nd-detail-value nd-time","-")),n.append(o,r,a);const d=s("div","nd-menu"),c=s("select","nd-select size nd-size-select");G(c);const h=s("div","nd-controls"),I=s("div",`nd-auto${t?" on":""} nd-auto-toggle`);I.append(s("span","nd-dot"),s("span","nd-auto-text","自动配图"));const A=s("button","nd-gear nd-settings-btn","⚙");A.title="打开设置",h.append(I,c,A),d.append(h);const D=s("div","nd-preset-grid");U(D),d.append(D);const R=s("div","nd-capsule"),w=s("div","nd-inner"),v=s("div","nd-layer nd-layer-idle"),y=s("button","nd-btn-draw");y.title="点击为最后一条AI消息生成配图",y.appendChild(s("span","","🎨")),y.appendChild(s("span","nd-auto-dot"));const T=s("div","nd-sep"),E=s("button","nd-btn-menu");E.title="展开菜单",E.appendChild(s("span","nd-arrow","▲")),v.append(y,T,E);const b=s("div","nd-layer nd-layer-active");b.append(s("span","nd-status-icon","⏳"),s("span","nd-status-text",f.analysis)),w.append(v,b),R.appendChild(w);const F=s("button","nd-img-jump nd-img-jump-prev","▲");F.title="跳到上一张图片";const J=s("button","nd-img-jump nd-img-jump-next","▼");J.title="跳到下一张图片",F.addEventListener("click",k=>{k.stopPropagation(),be(-1)}),J.addEventListener("click",k=>{k.stopPropagation(),be(1)}),l.append(n,d,F,R,J),document.body.appendChild(l),gt(),re();const B=g.capsule;B&&(B.addEventListener("pointerdown",it,{passive:!1}),B.addEventListener("pointermove",st,{passive:!1}),B.addEventListener("pointerup",me,{passive:!1}),B.addEventListener("pointercancel",me,{passive:!1})),g.presetSelect?.addEventListener("change",async k=>{await H(k.target.value)}),g.sizeSelect?.addEventListener("change",async k=>{await Re(k.target.value)}),g.presetGrid?.addEventListener("click",async k=>{const pe=k.target.closest(".nd-preset-card");if(!pe)return;k.stopPropagation();const Z=pe.dataset.presetId;Z&&Z!==C().selectedParamsPresetId&&await H(Z),l.classList.remove("expanded")}),g.autoToggle?.addEventListener("click",async()=>{await Ne()}),l.querySelector(".nd-settings-btn")?.addEventListener("click",()=>{l.classList.remove("expanded"),Ee()}),document.addEventListener("click",Ae,{passive:!0}),window.addEventListener("resize",re);const ue=q();ue>=0&&P(ue)}function Pe(){V(),L&&(clearTimeout(L),L=null),window.removeEventListener("resize",re),document.removeEventListener("click",Ae),l?.remove(),l=null,m=null,x=i.IDLE,g={}}function Fe(){p.forEach(e=>{Q(e.$cache?.presetSelect),U(e.$cache?.presetGrid)}),Q(g.presetSelect),U(g.presetGrid)}function mt(){p.forEach(e=>{G(e.$cache?.sizeSelect)}),G(g.sizeSelect)}function bt(){const e=C().mode==="auto";p.forEach(t=>{t.root&&(t.root.classList.toggle("auto-on",e),t.$cache.autoToggle?.classList.toggle("on",e))}),l&&(l.classList.toggle("auto-on",e),g.autoToggle?.classList.toggle("on",e))}function Lt(){Fe()}function St(e,t){t&&!l?De():!t&&l&&Pe(),e||(p.forEach((n,o)=>{n.autoResetTimer&&clearTimeout(n.autoResetTimer),n.cooldownRafId&&cancelAnimationFrame(n.cooldownRafId),n._cleanup?.(),n.root&&ie(o,n.root)}),p.clear(),M.clear(),S?.disconnect(),S=null)}function Rt(){const e=C();ne??=ze(Qe),e.showFloatingButton===!0&&De()}function Nt(){ne?.(),ne=null,p.forEach((e,t)=>{e.autoResetTimer&&clearTimeout(e.autoResetTimer),e.cooldownRafId&&cancelAnimationFrame(e.cooldownRafId),e._cleanup?.(),e.root&&ie(t,e.root)}),p.clear(),M.clear(),S?.disconnect(),S=null,Pe()}export{i as FloatState,_e as SIZE_OPTIONS,De as createFloatingButton,Pe as destroyFloatingButton,Nt as destroyFloatingPanel,nt as ensureNovelDrawPanel,Rt as initFloatingPanel,kt as refreshDrawRunUiState,Lt as refreshPresetSelect,Lt as refreshPresetSelectAll,Tt as releaseNovelDrawPanel,N as setFloatingState,X as setStateForMessage,Fe as updateAllPresetSelects,mt as updateAllSizeSelects,bt as updateAutoModeUI,St as updateButtonVisibility};
