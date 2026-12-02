import{bt as W}from"./gallery-cache-CTxpyRIt.js";import{d as A,f as st,yt as p}from"./draw-common-CYB3rE7M.js";import{B as Lt,S as it,_ as kt,g as tt,m as lt,t as ct,v as M,z as Rt}from"./floor-image-job-Cb_BX5O_.js";import{a as X,c as dt,i as ut,l as Nt,o as S,t as ft}from"./comfy-draw-UEFRYVIF.js";import{n as et,t as It}from"./message-toolbar-DqDV3oLB.js";import{i as Dt,n as pt,o as rt,r as H,t as gt}from"./draw-run-ui-state-apbXn1NT.js";import{getContext as I}from"../../../../../extensions.js";var mt="xb_comfy_float_pos",R=8e3,At="comfyui",a={IDLE:"idle",SUBMITTING:"submitting",ACCEPTED:"accepted",UNCERTAIN:"uncertain",QUEUED:"queued",LLM:"llm",GEN:"gen",COOLDOWN:"cooldown",RECONNECTING:"reconnecting",CANCELLING:"cancelling",SUCCESS:"success",PARTIAL:"partial",ERROR:"error"},Pt=[{value:"default",label:"跟随预设",width:null,height:null},{value:"832x1216",label:"832 × 1216  竖图",width:832,height:1216},{value:"1216x832",label:"1216 × 832  横图",width:1216,height:832},{value:"1024x1024",label:"1024 × 1024  方图",width:1024,height:1024},{value:"768x1280",label:"768 x 1280  大竖",width:768,height:1280},{value:"1280x768",label:"1280 x 768  大横",width:1280,height:768}],d=new Map,D=new Map,T=null,s=null,g=null,x=a.IDLE,P=null,u={success:0,total:0,error:null,startTime:0},C=null,O=null,_=0,b={},J=!1,V=null,Ft=`
:root {
    --nd-h: 34px;
    --nd-bg: rgba(0, 0, 0, 0.55);
    --nd-bg-solid: rgba(24, 24, 28, 0.98);
    --nd-bg-hover: rgba(0, 0, 0, 0.7);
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
}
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
.nd-menu {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    width: 190px;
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
}
.nd-float.expanded .nd-menu {
    opacity: 1;
    visibility: visible;
    transform: translateY(0) scale(1);
}
.nd-card { background: transparent; border: none; border-radius: 0; overflow: visible; }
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
    box-sizing: border-box;
    outline: none;
    cursor: pointer;
    text-align: center;
    text-align-last: center;
    transition: border-color 0.2s;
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
.nd-floating-global {
    position: fixed;
    z-index: 10000;
    user-select: none;
    will-change: transform;
}
.nd-floating-global .nd-capsule {
    background: var(--nd-bg-solid);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    touch-action: none;
    cursor: grab;
}
.nd-floating-global .nd-capsule:active { cursor: grabbing; }
.nd-floating-global .nd-detail {
    top: auto;
    bottom: calc(100% + 8px);
    right: 0;
    transform: translateY(6px) scale(0.96);
    transform-origin: bottom right;
}
.nd-floating-global.show-detail .nd-detail {
    transform: translateY(0) scale(1);
}
.nd-floating-global .nd-menu {
    top: auto;
    bottom: calc(100% + 8px);
    right: 0;
    transform: translateY(6px) scale(0.96);
    transform-origin: bottom right;
}
.nd-floating-global.expanded .nd-menu {
    transform: translateY(0) scale(1);
}
.nd-floating-global .nd-arrow { transform: rotate(180deg); }
.nd-floating-global.expanded .nd-arrow { transform: rotate(0deg); }
`;function nt(){if(J)return;J=!0;const t=document.createElement("style");t.id="xiaobaix-comfy-floating-style",t.textContent=Ft,document.head.appendChild(t)}function l(t,e,n){const o=document.createElement(t);return e&&(o.className=e),n!==void 0&&(o.textContent=n),o}function z(t){if(!t)return;const e=S(),n=e.presets||[],o=e.selectedPresetId;t.replaceChildren(),n.forEach(r=>{const i=document.createElement("option");i.value=r.id,i.textContent=r.name||"未命名",r.id===o&&(i.selected=!0),t.appendChild(i)})}function U(t){if(!t)return;const e=S().overrideSize||"default";t.replaceChildren(),Pt.forEach(n=>{const o=document.createElement("option");o.value=n.value,o.textContent=n.label,n.value===e&&(o.selected=!0),t.appendChild(o)})}function Ot(t){return{messageId:t,root:null,state:a.IDLE,result:{success:0,total:0,error:null,startTime:0},autoResetTimer:null,cooldownRafId:null,cooldownEndTime:0,cache:{},_cleanup:null}}function Mt(t){const e=S().mode==="auto",n=document.createElement("div");n.className=`nd-float${e?" auto-on":""}`,n.dataset.messageId=String(t);const o=l("div","nd-capsule"),r=l("div","nd-inner"),i=l("div","nd-layer nd-layer-idle"),c=l("button","nd-btn-draw");c.title="点击生成配图",c.append(l("span","","🎨"),l("span","nd-auto-dot"));const f=l("div","nd-sep"),m=l("button","nd-btn-menu");m.title="展开菜单",m.append(l("span","nd-arrow","▼")),i.append(c,f,m);const w=l("div","nd-layer nd-layer-active");w.append(l("span","nd-status-icon","⏳"),l("span","nd-status-text",p.analysis)),r.append(i,w),o.appendChild(r);const v=bt(),h=xt(e);return n.append(o,v,h),n}function bt(){const t=l("div","nd-detail"),e=l("div","nd-detail-row");e.append(l("span","nd-detail-icon","📊"),l("span","nd-detail-label","结果"),l("span","nd-detail-value nd-result","-"));const n=l("div","nd-detail-row nd-error-row");n.style.display="none",n.append(l("span","nd-detail-icon","💡"),l("span","nd-detail-label","原因"),l("span","nd-detail-value error nd-error","-"));const o=l("div","nd-detail-row");return o.append(l("span","nd-detail-icon","⏱"),l("span","nd-detail-label","耗时"),l("span","nd-detail-value nd-time","-")),t.append(e,n,o),t}function xt(t=!1){const e=l("div","nd-menu"),n=l("div","nd-card"),o=l("div","nd-row");o.appendChild(l("span","nd-label","预设"));const r=l("select","nd-select nd-preset-select");z(r),o.appendChild(r);const i=l("div","nd-inner-sep"),c=l("div","nd-row");c.appendChild(l("span","nd-label","尺寸"));const f=l("select","nd-select size nd-size-select");U(f),c.appendChild(f),n.append(o,i,c);const m=l("div","nd-controls"),w=l("div",`nd-auto${t?" on":""} nd-auto-toggle`);w.append(l("span","nd-dot"),l("span","nd-auto-text","自动配图"));const v=l("button","nd-gear nd-settings-btn","⚙");return v.title="打开设置",m.append(w,v),e.append(n,m),e}function zt(t){const e=t.root;e&&(t.cache={statusIcon:e.querySelector(".nd-status-icon"),statusText:e.querySelector(".nd-status-text"),result:e.querySelector(".nd-result"),errorRow:e.querySelector(".nd-error-row"),error:e.querySelector(".nd-error"),time:e.querySelector(".nd-time"),presetSelect:e.querySelector(".nd-preset-select"),sizeSelect:e.querySelector(".nd-size-select"),autoToggle:e.querySelector(".nd-auto-toggle")})}function q(t){t.cooldownRafId&&(cancelAnimationFrame(t.cooldownRafId),t.cooldownRafId=null),t.cooldownEndTime=0}async function k(t,e={}){const n=X(t);if(n){G(t,n.state,n.data);return}const o=tt(t),r=await kt(t).catch(()=>null);if(!r||!M(o))return;t=I().chat.indexOf(o.message);const i=X(t);if(i){G(t,i.state,i.data);return}const c=I(),f=String(c?.chatId||""),m=c?.chat?.[Number(t)];if(!f||!m)return;const w=Number.isInteger(m.swipe_id)?m.swipe_id:0,v=Number.isSafeInteger(r.swipeIndex)?r.swipeIndex:w,h=r.provider||e?.provider||At,$=r.runId||e?.runId||"",y={chatId:f,messageId:t,swipeIndex:v,provider:h,runId:$},F=Dt({detail:e,pending:r.pending,...y}),Q=r.backendAccepted&&!H(F)?{...F,stage:"reattaching"}:F,B=r.cancelling?{...Q,...y,phase:"cancelling"}:r.backendAccepted?{...Q,...y,phase:"active"}:Q,j=d.get(t);if(j){const L=rt({currentState:j.state,pending:r.pending,detail:B,...y});(L!==j.state||L===a.ACCEPTED&&H(F))&&N(t,L,B)}if(s&&Number(t)===A()){const L=rt({currentState:x,pending:r.pending,detail:B,...y});r.pending&&(P=Number(t)),(L!==x||L===a.ACCEPTED&&H(F))&&E(L,B)}}function Ut(t={}){const e=Rt(t,I());if(!e)return;const n=A();(d.has(e.messageId)||s&&e.messageId===n)&&k(e.messageId,t)}function xe(){const t=A();if(s){const e=t>=0?X(t):null;e?(P=t,E(e.state,e.data)):E(a.IDLE)}t>=0&&k(t)}function wt({cooldownUntil:t,duration:e}={}){const n=Number(t);return Number.isFinite(n)&&n>0?n:Date.now()+Math.max(0,Number(e)||0)}function qt(t,e){q(t),t.cooldownEndTime=wt(e);function n(){if(!t.cooldownEndTime)return;const o=Math.max(0,t.cooldownEndTime-Date.now()),r=t.cache?.statusText;if(r&&(r.textContent=`${(o/1e3).toFixed(1)}s`,r.className="nd-status-text nd-countdown"),o<=0){q(t);return}t.cooldownRafId=requestAnimationFrame(n)}t.cooldownRafId=requestAnimationFrame(n)}function N(t,e,n={}){const o=d.get(t);if(!o?.root)return;const r=o.root;o.state=e,o.autoResetTimer&&(clearTimeout(o.autoResetTimer),o.autoResetTimer=null),e!==a.COOLDOWN&&q(o),r.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:i,statusText:c}=o.cache;switch(c&&(c.className="nd-status-text"),e){case a.IDLE:o.result={success:0,total:0,error:null,startTime:0};break;case a.SUBMITTING:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="↥",i.className="nd-status-icon nd-spin"),c&&(c.textContent=p.submitting);break;case a.ACCEPTED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent=pt(n),i.className="nd-status-icon nd-spin"),c&&(c.textContent=gt(n));break;case a.UNCERTAIN:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="↻",i.className="nd-status-icon nd-spin"),c&&(c.textContent=p.uncertain);break;case a.QUEUED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="⌛",i.className="nd-status-icon"),c&&(c.textContent=p.queued),o.result.total=n.total||o.result.total||0;break;case a.LLM:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),c&&(c.textContent=st(n));break;case a.GEN:r.classList.add("working"),i&&(i.textContent="🎨",i.className="nd-status-icon nd-spin"),c&&(c.textContent=`${n.current||0}/${n.total||0}`),o.result.total=n.total||0;break;case a.COOLDOWN:r.classList.add("cooldown"),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),qt(o,n);break;case a.RECONNECTING:r.classList.add("working"),i&&(i.textContent="↻",i.className="nd-status-icon nd-spin"),c&&(c.textContent=p.reconnecting);break;case a.CANCELLING:r.classList.add("working"),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),c&&(c.textContent=p.cancelling);break;case a.SUCCESS:r.classList.add("success"),i&&(i.textContent="✓",i.className="nd-status-icon"),c&&(c.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>N(t,a.IDLE),R);break;case a.PARTIAL:r.classList.add("partial"),i&&(i.textContent="⚠",i.className="nd-status-icon"),c&&(c.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>N(t,a.IDLE),R);break;case a.ERROR:r.classList.add("error"),i&&(i.textContent="✗",i.className="nd-status-icon"),c&&(c.textContent=n.unknown?p.unknown:p.error),o.result.error=n.error,o.autoResetTimer=setTimeout(()=>N(t,a.IDLE),R);break}}function $t(t){const e=d.get(t);if(!e?.root)return;const{result:n,errorRow:o,error:r,time:i}=e.cache,{result:c,state:f}=e,m=c.startTime?((Date.now()-c.startTime)/1e3).toFixed(1):"-";f===a.SUCCESS||f===a.PARTIAL?(n&&(n.textContent=`${c.success}/${c.total} 成功`,n.className=`nd-detail-value ${f===a.SUCCESS?"success":"warning"}`),o&&(o.style.display=f===a.PARTIAL?"flex":"none"),r&&f===a.PARTIAL&&(r.textContent=`${c.total-c.success} 张失败`)):f===a.ERROR&&(n&&(n.textContent=c.error?.label||W.redrawFailed,n.className="nd-detail-value error"),o&&(o.style.display="flex"),r&&(r.textContent=c.error?.desc||"未知错误")),i&&(i.textContent=`${m}s`)}async function Bt(t){const e=d.get(t);if(!e||e.state!==a.IDLE)return;const n=_t(e)??t;n!==t&&(console.warn("[ComfyDraw] 楼层面板 messageId 与 DOM 不一致，已按 DOM 楼层生成:",{state:t,dom:n}),d.delete(t),e.messageId=n,e.root.dataset.messageId=String(n),d.set(n,e));try{await ut({messageId:n,onStateChange:(o,r,i)=>{G(i,o,r)}})}catch(o){if(o.drawTaskReported)return;o instanceof ct||it(o)?toastr?.info?.(o.message):(console.error(o),toastr?.error?.(o.message))}}function _t(t){const e=t?.root?.closest?.(".mes")?.getAttribute?.("mesid"),n=Number(e);return Number.isFinite(n)?n:null}async function Gt(t){const e=tt(t);try{const n=ft(t,{target:e});n&&M(e)&&(N(I().chat.indexOf(e.message),a.CANCELLING),toastr?.info?.("正在中止"));const o=await lt(t,{target:e});if(!n&&o&&M(e)){toastr?.info?.("正在中止");const r=I().chat.indexOf(e.message);k(r,{messageId:r,phase:"cancelling"})}}catch(n){console.error("[ComfyDraw] 中止失败:",n),toastr?.error?.(W.cancelFailed)}}function Yt(t){const{messageId:e,root:n}=t;n.querySelector(".nd-btn-draw")?.addEventListener("click",r=>{r.stopPropagation(),Bt(e)}),n.querySelector(".nd-btn-menu")?.addEventListener("click",r=>{r.stopPropagation(),n.classList.remove("show-detail"),n.classList.contains("expanded")||(Wt(e),Qt(e)),n.classList.toggle("expanded")}),n.querySelector(".nd-layer-active")?.addEventListener("click",r=>{r.stopPropagation(),[a.SUBMITTING,a.ACCEPTED,a.UNCERTAIN,a.QUEUED,a.LLM,a.GEN,a.COOLDOWN,a.RECONNECTING].includes(t.state)?Gt(e):[a.SUCCESS,a.PARTIAL,a.ERROR].includes(t.state)&&($t(e),n.classList.toggle("show-detail"))}),t.cache.presetSelect?.addEventListener("change",async r=>{await vt(r.target.value)}),t.cache.sizeSelect?.addEventListener("change",async r=>{await ht(r.target.value)}),t.cache.autoToggle?.addEventListener("click",async()=>{await yt()}),n.querySelector(".nd-settings-btn")?.addEventListener("click",r=>{r.stopPropagation(),n.classList.remove("expanded"),dt()});const o=r=>{n.contains(r.target)||n.classList.remove("expanded","show-detail")};document.addEventListener("click",o,{passive:!0}),t._cleanup=()=>{document.removeEventListener("click",o)}}function Wt(t){z(d.get(t)?.cache?.presetSelect)}function Qt(t){U(d.get(t)?.cache?.sizeSelect)}async function ot(t,e){const n=await Nt(t);return n&&typeof e=="function"&&e(),n}async function vt(t){return ot(e=>{e.selectedPresetId=t},St)}async function ht(t){return ot(e=>{e.overrideSize=t},ie)}async function yt(){const t=S().mode==="auto"?"manual":"auto";return ot(e=>{e.mode=t},le)}function K(t,e){if(d.has(e)){const r=d.get(e);if(r.root?.isConnected)return k(e),r;r._cleanup?.(),d.delete(e)}nt();const n=Ot(e),o=Mt(e);return n.root=o,It(e,o,{position:"right",id:`comfy-draw-${e}`})?(zt(n),Yt(n),d.set(e,n),k(e),n):null}function jt(){T||(T=new IntersectionObserver(t=>{const e=[];for(const n of t){if(!n.isIntersecting)continue;const o=n.target,r=Number(o.getAttribute("mesid"));D.has(r)&&(e.push({el:o,mid:r}),D.delete(r),T.unobserve(o))}e.length>0&&requestAnimationFrame(()=>{e.forEach(({el:n,mid:o})=>K(n,o))})},{rootMargin:"300px"}))}function Ht(t,e,n={}){if(S().showFloorButton===!1)return null;const{force:o=!1}=n;if(nt(),d.has(e)){const i=d.get(e);if(i.root?.isConnected)return i;i._cleanup?.(),d.delete(e)}if(o)return K(t,e);const r=t.getBoundingClientRect();return r.top<window.innerHeight+500&&r.bottom>-500?K(t,e):(jt(),D.set(e,!0),T.observe(t),null)}function we(t,e){T?.unobserve(t),D.delete(e);const n=d.get(e);!n||!t.contains(n.root)||(n.autoResetTimer&&clearTimeout(n.autoResetTimer),n.cooldownRafId&&cancelAnimationFrame(n.cooldownRafId),n._cleanup?.(),et(e,n.root),d.delete(e))}function G(t,e,n={}){let o=d.get(t);if(!o?.root?.isConnected){const r=document.querySelector(`.mes[mesid="${t}"]`);r&&(o=Ht(r,t,{force:!0}))}o&&N(t,e,n),s&&t===A()&&(P=t,E(e,n))}function Xt(){try{const e=localStorage.getItem(mt);if(e)return JSON.parse(e)}catch{}const t=document.getElementById("xiaobaix-debug-mini");if(t){const e=t.getBoundingClientRect();return{left:e.left,top:e.bottom+8}}return{left:window.innerWidth-110,top:window.innerHeight-80}}function Jt(){if(!s)return;const t=s.getBoundingClientRect();try{localStorage.setItem(mt,JSON.stringify({left:Math.round(t.left),top:Math.round(t.top)}))}catch{}}function Z(){if(!s)return;const t=Xt(),e=s.offsetWidth||77,n=s.offsetHeight||34;s.style.left=`${Math.max(0,Math.min(t.left,window.innerWidth-e))}px`,s.style.top=`${Math.max(0,Math.min(t.top,window.innerHeight-n))}px`}function Y(){O&&(cancelAnimationFrame(O),O=null),_=0}function Vt(t){Y(),_=wt(t);function e(){if(!_)return;const n=Math.max(0,_-Date.now()),o=b.statusText;if(o&&(o.textContent=`${(n/1e3).toFixed(1)}s`,o.className="nd-status-text nd-countdown"),n<=0){Y();return}O=requestAnimationFrame(e)}O=requestAnimationFrame(e)}function E(t,e={}){if(!s)return;x=t,C&&(clearTimeout(C),C=null),t!==a.COOLDOWN&&Y(),s.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:n,statusText:o}=b;if(!(!n||!o))switch(o.className="nd-status-text",t){case a.IDLE:P=null,u={success:0,total:0,error:null,startTime:0};break;case a.SUBMITTING:s.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="↥",n.className="nd-status-icon nd-spin",o.textContent=p.submitting;break;case a.ACCEPTED:s.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent=pt(e),n.className="nd-status-icon nd-spin",o.textContent=gt(e);break;case a.UNCERTAIN:s.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="↻",n.className="nd-status-icon nd-spin",o.textContent=p.uncertain;break;case a.QUEUED:s.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="⌛",n.className="nd-status-icon",o.textContent=p.queued;break;case a.LLM:s.classList.add("working"),u.startTime||(u.startTime=Date.now()),n.textContent="⏳",n.className="nd-status-icon nd-spin",o.textContent=st(e);break;case a.GEN:s.classList.add("working"),n.textContent="🎨",n.className="nd-status-icon nd-spin",o.textContent=`${e.current||0}/${e.total||0}`,u.total=e.total||0;break;case a.COOLDOWN:s.classList.add("cooldown"),n.textContent="⏳",n.className="nd-status-icon nd-spin",Vt(e);break;case a.RECONNECTING:s.classList.add("working"),n.textContent="↻",n.className="nd-status-icon nd-spin",o.textContent=p.reconnecting;break;case a.CANCELLING:s.classList.add("working"),n.textContent="⏳",n.className="nd-status-icon nd-spin",o.textContent=p.cancelling;break;case a.SUCCESS:s.classList.add("success"),n.textContent="✓",n.className="nd-status-icon",o.textContent=`${e.success}/${e.total}`,u.success=e.success,u.total=e.total,C=setTimeout(()=>E(a.IDLE),R);break;case a.PARTIAL:s.classList.add("partial"),n.textContent="⚠",n.className="nd-status-icon",o.textContent=`${e.success}/${e.total}`,u.success=e.success,u.total=e.total,C=setTimeout(()=>E(a.IDLE),R);break;case a.ERROR:s.classList.add("error"),n.textContent="✗",n.className="nd-status-icon",o.textContent=e.unknown?p.unknown:p.error,u.error=e.error,C=setTimeout(()=>E(a.IDLE),R);break}}function Kt(){const{detailResult:t,detailErrorRow:e,detailError:n,detailTime:o}=b;if(!t)return;const r=u.startTime?((Date.now()-u.startTime)/1e3).toFixed(1):"-";x===a.SUCCESS||x===a.PARTIAL?(t.textContent=`${u.success}/${u.total} 成功`,t.className=`nd-detail-value ${x===a.SUCCESS?"success":"warning"}`,e.style.display=x===a.PARTIAL?"flex":"none",x===a.PARTIAL&&(n.textContent=`${u.total-u.success} 张失败`)):x===a.ERROR&&(t.textContent=u.error?.label||W.redrawFailed,t.className="nd-detail-value error",e.style.display="flex",n.textContent=u.error?.desc||"未知错误"),o.textContent=`${r}s`}function Zt(t){if(!(t.button!==0||!s)){g={startX:t.clientX,startY:t.clientY,startLeft:s.getBoundingClientRect().left,startTop:s.getBoundingClientRect().top,pointerId:t.pointerId,moved:!1,originalTarget:t.target};try{t.currentTarget.setPointerCapture(t.pointerId)}catch{}t.preventDefault()}}function te(t){if(!g||g.pointerId!==t.pointerId||!s)return;const e=t.clientX-g.startX,n=t.clientY-g.startY;if(!g.moved&&(Math.abs(e)>3||Math.abs(n)>3)&&(g.moved=!0),g.moved){const o=s.offsetWidth||88,r=s.offsetHeight||36;s.style.left=`${Math.max(0,Math.min(g.startLeft+e,window.innerWidth-o))}px`,s.style.top=`${Math.max(0,Math.min(g.startTop+n,window.innerHeight-r))}px`}t.preventDefault()}function at(t){if(!g||g.pointerId!==t.pointerId)return;const{moved:e,originalTarget:n}=g;try{t.currentTarget.releasePointerCapture(t.pointerId)}catch{}g=null,e?Jt():ee(n)}function ee(t){t.closest(".nd-btn-draw")?ne():t.closest(".nd-btn-menu")?(s.classList.remove("show-detail"),s.classList.contains("expanded")||(re(),ae()),s.classList.toggle("expanded")):t.closest(".nd-layer-active")&&([a.SUBMITTING,a.ACCEPTED,a.UNCERTAIN,a.QUEUED,a.LLM,a.GEN,a.COOLDOWN,a.RECONNECTING].includes(x)?oe():[a.SUCCESS,a.PARTIAL,a.ERROR].includes(x)&&(Kt(),s.classList.toggle("show-detail")))}async function ne(){if(x!==a.IDLE)return;const t=A();if(t<0){toastr?.warning?.("没有可配图的AI消息");return}P=t;try{await ut({messageId:t,onStateChange:(e,n,o)=>{G(o,e,n)}})}catch(e){if(e.drawTaskReported)return;e instanceof ct||it(e)?toastr?.info?.(e.message):(console.error(e),toastr?.error?.(e.message))}}async function oe(){const t=P,e=tt(t);try{const n=t>=0&&ft(t,{target:e});n&&M(e)&&(E(a.CANCELLING),toastr?.info?.("正在中止"));const o=t>=0&&await lt(t,{target:e});if(!n&&o&&M(e)){toastr?.info?.("正在中止");const r=I().chat.indexOf(e.message);k(r,{messageId:r,phase:"cancelling"})}}catch(n){console.error("[ComfyDraw] 中止失败:",n),toastr?.error?.(W.cancelFailed)}}function re(){z(b.presetSelect)}function ae(){U(b.sizeSelect)}function se(){s&&(b={capsule:s.querySelector(".nd-capsule"),statusIcon:s.querySelector(".nd-status-icon"),statusText:s.querySelector(".nd-status-text"),detailResult:s.querySelector(".nd-result"),detailErrorRow:s.querySelector(".nd-error-row"),detailError:s.querySelector(".nd-error"),detailTime:s.querySelector(".nd-time"),presetSelect:s.querySelector(".nd-preset-select"),sizeSelect:s.querySelector(".nd-size-select"),autoToggle:s.querySelector(".nd-auto-toggle")})}function Ct(t){s&&!s.contains(t.target)&&s.classList.remove("expanded","show-detail")}function Tt(){if(s)return;const t=S();if(t.showFloatingButton===!1)return;nt();const e=t.mode==="auto";s=document.createElement("div"),s.className=`nd-float nd-floating-global${e?" auto-on":""}`,s.id="nd-comfy-floating-global";const n=bt(),o=xt(e),r=l("div","nd-capsule"),i=l("div","nd-inner"),c=l("div","nd-layer nd-layer-idle"),f=l("button","nd-btn-draw");f.title="点击为最后一条AI消息生成配图",f.append(l("span","","🎨"),l("span","nd-auto-dot"));const m=l("div","nd-sep"),w=l("button","nd-btn-menu");w.title="展开菜单",w.append(l("span","nd-arrow","▲")),c.append(f,m,w);const v=l("div","nd-layer nd-layer-active");v.append(l("span","nd-status-icon","⏳"),l("span","nd-status-text",p.analysis)),i.append(c,v),r.appendChild(i),s.append(n,o,r),document.body.appendChild(s),se(),Z();const h=b.capsule;h&&(h.addEventListener("pointerdown",Zt,{passive:!1}),h.addEventListener("pointermove",te,{passive:!1}),h.addEventListener("pointerup",at,{passive:!1}),h.addEventListener("pointercancel",at,{passive:!1})),b.presetSelect?.addEventListener("change",async y=>{await vt(y.target.value)}),b.sizeSelect?.addEventListener("change",async y=>{await ht(y.target.value)}),b.autoToggle?.addEventListener("click",async()=>{await yt()}),s.querySelector(".nd-settings-btn")?.addEventListener("click",()=>{s.classList.remove("expanded"),dt()}),document.addEventListener("click",Ct,{passive:!0}),window.addEventListener("resize",Z);const $=A();$>=0&&k($)}function Et(){Y(),C&&(clearTimeout(C),C=null),window.removeEventListener("resize",Z),document.removeEventListener("click",Ct),s?.remove(),s=null,g=null,x=a.IDLE,b={}}function St(){d.forEach(t=>z(t.cache?.presetSelect)),z(b.presetSelect)}function ie(){d.forEach(t=>U(t.cache?.sizeSelect)),U(b.sizeSelect)}function le(){const t=S().mode==="auto";d.forEach(e=>{e.root&&(e.root.classList.toggle("auto-on",t),e.cache.autoToggle?.classList.toggle("on",t))}),s&&(s.classList.toggle("auto-on",t),b.autoToggle?.classList.toggle("on",t))}function ve(){St()}function he(t,e){e&&!s?Tt():!e&&s&&Et(),t||(d.forEach((n,o)=>{n.autoResetTimer&&clearTimeout(n.autoResetTimer),q(n),n._cleanup?.(),n.root&&et(o,n.root)}),d.clear(),D.clear(),T?.disconnect(),T=null)}function ye(){V??=Lt(Ut),S().showFloatingButton!==!1&&Tt()}function ce(){V?.(),V=null,d.forEach((t,e)=>{t.autoResetTimer&&clearTimeout(t.autoResetTimer),q(t),t._cleanup?.(),t.root&&et(e,t.root)}),d.clear(),D.clear(),T?.disconnect(),T=null,Et()}function Ce(){ce(),document.getElementById("xiaobaix-comfy-floating-style")?.remove(),J=!1}export{a as FloatState,Pt as SIZE_OPTIONS,Tt as createFloatingButton,Ce as destroyComfyDrawPanels,Et as destroyFloatingButton,ce as destroyFloatingPanel,Ht as ensureComfyDrawPanel,ye as initFloatingPanel,xe as refreshDrawRunUiState,ve as refreshPresetSelect,we as releaseComfyDrawPanel,E as setFloatingState,G as setStateForMessage,St as updateAllPresetSelects,ie as updateAllSizeSelects,le as updateAutoModeUI,he as updateButtonVisibility};
