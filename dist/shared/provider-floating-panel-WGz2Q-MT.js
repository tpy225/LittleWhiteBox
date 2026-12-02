import{n as z}from"./async-errors-C4kfchr9.js";import{a as Ue}from"./image-save-core-BbsA52gt.js";import{Dt as Pt,Et as Mt,Tt as _,bt as ce}from"./gallery-cache-B2fix4mx.js";import{C as Ft,D as Ot,E as Se,O as zt,S as j,T as $t,w as je}from"./settings-model-CnHd7PXS.js";import{f as qe,yt as k}from"./draw-common-CYB3rE7M.js";import{B as _t,S as Be,_ as Ut,g as Ee,t as Ge,v as Q,z as qt}from"./floor-image-job-Cb_BX5O_.js";import{n as Ce,t as Bt}from"./message-toolbar-DqDV3oLB.js";import{a as Gt,i as Wt,n as We,o as Ye,r as Ve,s as He,t as Xe}from"./draw-run-ui-state-apbXn1NT.js";import{getContext as Y}from"../../../../../extensions.js";var V=8,de=8,Qe=(c,E,g)=>Math.max(E,Math.min(c,g));function Te(c=window){const E=c.visualViewport,g=E?.offsetLeft??0,S=E?.offsetTop??0,v=E?.width??c.innerWidth,x=E?.height??c.innerHeight;return{left:g,top:S,width:v,height:x,right:g+v,bottom:S+x}}var Yt=`
.nd-floating-global[data-menu-side].expanded,
.nd-floating-global[data-menu-side].show-detail { transition: none; }
.nd-floating-global[data-menu-side] .nd-menu,
.nd-floating-global[data-menu-side] .nd-detail {
    box-sizing: border-box;
    min-width: 0;
    right: auto;
    bottom: auto;
    overflow: auto;
    overscroll-behavior: contain;
    transform: none;
}
.nd-floating-global[data-menu-side] .nd-detail::after { display: none; }
.nd-floating-global[data-menu-side="down"] .nd-arrow { transform: rotate(0deg); }
.nd-floating-global[data-menu-side="down"].expanded .nd-arrow { transform: rotate(180deg); }
.nd-floating-global[data-menu-side="up"] .nd-arrow { transform: rotate(180deg); }
.nd-floating-global[data-menu-side="up"].expanded .nd-arrow { transform: rotate(0deg); }
`;function Vt(c,E){const g=c.ownerDocument.defaultView,S=c.querySelector(".nd-capsule"),v=[...c.querySelectorAll(".nd-menu, .nd-detail")],x=[...c.querySelectorAll(".nd-img-jump")];function b(){const C=Te(g),F=c.getBoundingClientRect(),I=S.getBoundingClientRect();let $=I.top,u=I.bottom;for(const f of x){if(!f.offsetHeight)continue;const h=f.getBoundingClientRect();$=Math.min($,h.top),u=Math.max(u,h.bottom)}const D=Math.max(0,$-C.top-V-de),R=Math.max(0,C.bottom-u-V-de),s=R>=D;c.dataset.menuSide=s?"down":"up";for(const f of v){f.style.maxWidth=`${Math.max(0,C.width-V*2)}px`,f.style.maxHeight=`${Math.max(0,Math.min(C.height-V*2,s?R:D))}px`;const h=Qe(I.right-f.offsetWidth,C.left+V,C.right-V-f.offsetWidth),P=Qe(s?u+de:$-de-f.offsetHeight,C.top+V,C.bottom-V-f.offsetHeight);f.style.left=`${h-F.left}px`,f.style.top=`${P-F.top}px`}}function L(){E(),b()}const w=new g.MutationObserver(b);w.observe(c,{attributes:!0,attributeFilter:["class","style"]});const A=new g.ResizeObserver(b);for(const C of[S,...v])A.observe(C);return c.addEventListener("transitionend",b),g.addEventListener("resize",L),g.visualViewport?.addEventListener("resize",L),g.visualViewport?.addEventListener("scroll",L),b(),{destroy(){w.disconnect(),A.disconnect(),c.removeEventListener("transitionend",b),g.removeEventListener("resize",L),g.visualViewport?.removeEventListener("resize",L),g.visualViewport?.removeEventListener("scroll",L)}}}var ue="nd-max-images-input",Ht="nd-max-images-reset",ae=new WeakSet,Xt=`
.nd-max-images-field { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
.nd-max-images-input {
    flex: 1;
    width: 100%;
    min-width: 0;
    height: auto;
    min-height: 32px;
    margin: 0;
    padding: 6px 8px;
    box-sizing: border-box;
    background: var(--nd-bg-active);
    border: 1px solid var(--nd-border-subtle);
    border-radius: 6px;
    color: var(--nd-text-primary);
    color-scheme: var(--draw-color-scheme);
    font-family: inherit;
    font-size: 11px;
    text-align: center;
    outline: none;
    transition: border-color 0.2s;
}
.nd-max-images-input::placeholder { color: var(--nd-text-muted); opacity: 1; }
.nd-max-images-input:hover { border-color: var(--nd-border-hover); }
.nd-max-images-input:focus { border-color: var(--nd-border-hover); }
.nd-max-images-reset {
    position: absolute;
    top: 50%;
    right: 22px;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    margin: 0;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--nd-text-muted);
    font-size: 12px;
    line-height: 18px;
    text-align: center;
    cursor: pointer;
}
.nd-max-images-reset:hover { color: var(--nd-text-primary); background: var(--nd-bg-active); }
.nd-max-images-reset[hidden] { display: none; }
`;function Qt(c=document){const E=c.createElement("div");E.className="nd-row";const g=c.createElement("span");g.className="nd-label",g.textContent=j.label;const S=c.createElement("div");S.className="nd-max-images-field";const v=c.createElement("input");v.className=ue,v.setAttribute("type","number"),v.setAttribute("min",String(0)),v.setAttribute("max",String(20)),v.setAttribute("step","1"),v.setAttribute("inputmode","numeric"),v.setAttribute("aria-label",j.accessibleLabel),v.setAttribute("placeholder",j.followPreset),v.setAttribute("title",je(0));const x=c.createElement("button");return x.className=Ht,x.setAttribute("type","button"),x.setAttribute("title",j.followPreset),x.setAttribute("aria-label",j.followPreset),x.setAttribute("hidden",""),x.textContent="↺",S.append(v,x),E.append(g,S),E}function Je(c){return c?.parentNode?.querySelector?.(".nd-max-images-reset")||null}function jt(c,{override:E,presetMaxImages:g,force:S=!1}={}){if(!c)return;const v=Se(E);if(c.setAttribute("placeholder",j.followPreset),c.setAttribute("title",je(g)),S||!ae.has(c)){const b=v==null?"":String(v);c.value!==b&&(c.value=b)}const x=Je(c);x&&(v==null?x.setAttribute("hidden",""):x.removeAttribute("hidden"))}function Jt(c,{getOverride:E,save:g,refresh:S,notify:v,delayMs:x=350}={}){if(!c)return{flush(){},cancel(){},destroy(){}};const b=Je(c);let L=null,w=Promise.resolve(),A=-1,C=0,F=!0;const I=()=>{L!=null&&globalThis.clearTimeout(L),L=null},$=()=>{C+=1,ae.add(c)},u=y=>{console.warn("[DrawMaxImages] Save failed:",y),F&&v?.(j.saveFailed)},D=y=>{!F||y!==C||(ae.delete(c),S?.(c,!0))},R=y=>{if(A===C)return w;const p=C;return A=p,w=(async()=>{try{(ae.has(c)||Se(E?.())!==y)&&await g(y),D(p)}catch(ee){u(ee),D(p)}})(),w},s=({final:y})=>{if(I(),!F)return w;const p=Ot(c.value,{badInput:c.validity?.badInput===!0});return p.status==="invalid"?(y&&(D(C),v?.(Ft)),w):p.status==="empty"&&!y?w:R(p.status==="empty"?null:p.value)},f=({final:y})=>{$(),I(),L=globalThis.setTimeout(()=>{L=null,s({final:y}).catch(u)},x)},h=()=>f({final:!1}),P=()=>f({final:!0}),m=()=>{s({final:!0}).catch(u)},M=y=>{y.stopPropagation?.(),y.key==="Enter"&&(y.preventDefault?.(),s({final:!0}).catch(u))},G=y=>{y.stopPropagation?.(),I(),$(),c.value="",R(null).catch(u)};return c.addEventListener("input",h),c.addEventListener("change",P),c.addEventListener("blur",m),c.addEventListener("keydown",M),b?.addEventListener("click",G),{flush:()=>s({final:!0}),cancel:I,destroy(){F=!1,I(),ae.delete(c),c.removeEventListener("input",h),c.removeEventListener("change",P),c.removeEventListener("blur",m),c.removeEventListener("keydown",M),b?.removeEventListener("click",G)}}}function Zt({getOverride:c,getPresetMaxImages:E,persistOverride:g,listInputs:S,notify:v}){const x=(w,A=!1)=>{jt(w,{override:c(),presetMaxImages:E(),force:A})},b=()=>{for(const w of S())x(w)},L=async w=>{const A=Se(w),C=await g(A,{okText:$t(A)});return b(),C};return{fill:x,updateAll:b,createRow(){const w=Qt(document);return x(w.querySelector(`.${ue}`)),w},bind(w){return Jt(w,{getOverride:c,save:L,refresh:x,notify:v})}}}var K=8e3,a={IDLE:"idle",SUBMITTING:"submitting",ACCEPTED:"accepted",UNCERTAIN:"uncertain",QUEUED:"queued",LLM:"llm",GEN:"gen",COOLDOWN:"cooldown",RECONNECTING:"reconnecting",CANCELLING:"cancelling",SUCCESS:"success",PARTIAL:"partial",ERROR:"error"},Kt=[{value:"default",label:"跟随预设",width:null,height:null},{value:"832x1216",label:"832 × 1216  竖图",width:832,height:1216},{value:"1216x832",label:"1216 × 832  横图",width:1216,height:832},{value:"1024x1024",label:"1024 × 1024  方图",width:1024,height:1024},{value:"768x1280",label:"768 x 1280  大竖",width:768,height:1280},{value:"1280x768",label:"1280 x 768  大横",width:1280,height:768}],en=`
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
    position: relative;
    overflow: hidden;
    transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.nd-float:hover .nd-capsule {
    background: var(--nd-bg-hover);
    border-color: var(--nd-border-hover);
}
.nd-float.working .nd-capsule { border-color: var(--nd-warning); }
.nd-float.cooldown .nd-capsule { border-color: var(--nd-info); background: color-mix(in srgb, var(--nd-info) 10%, var(--nd-bg)); }
.nd-float.success .nd-capsule { border-color: var(--nd-success); background: color-mix(in srgb, var(--nd-success) 10%, var(--nd-bg)); }
.nd-float.partial .nd-capsule { border-color: var(--nd-warning); background: color-mix(in srgb, var(--nd-warning) 10%, var(--nd-bg)); }
.nd-float.error .nd-capsule { border-color: var(--nd-error); background: color-mix(in srgb, var(--nd-error) 10%, var(--nd-bg)); }

/* 非空闲状态：胶囊右侧多出 24px，放常驻菜单按钮（生成中也能打开菜单/设置） */
.nd-float.working .nd-capsule,
.nd-float.cooldown .nd-capsule,
.nd-float.success .nd-capsule,
.nd-float.partial .nd-capsule,
.nd-float.error .nd-capsule { width: 98px; }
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
.nd-btn-draw:hover { background: var(--nd-bg-active); }
.nd-btn-draw:active { transform: scale(0.92); }
.nd-auto-dot {
    position: absolute;
    top: 7px;
    right: 6px;
    width: 6px;
    height: 6px;
    background: var(--nd-success);
    border-radius: 50%;
    box-shadow: 0 0 6px var(--nd-success);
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
.nd-btn-menu:hover { background: var(--nd-bg-active); color: var(--nd-text-muted); }

/* 常驻菜单按钮：只在非空闲状态显示（空闲时由 idle 层自己的菜单按钮负责） */
.nd-btn-menu-persist {
    display: none;
    position: absolute;
    top: 0;
    right: 0;
    z-index: 2;
    box-sizing: border-box;
    border-left: 1px solid var(--nd-border);
}
.nd-float.working .nd-btn-menu-persist,
.nd-float.cooldown .nd-btn-menu-persist,
.nd-float.success .nd-btn-menu-persist,
.nd-float.partial .nd-btn-menu-persist,
.nd-float.error .nd-btn-menu-persist { display: flex; }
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
    color: var(--nd-text-primary);
    cursor: pointer;
    pointer-events: none;
    transition: opacity 0.2s, transform 0.2s, padding-right 0.35s cubic-bezier(0.4, 0, 0.2, 1);
}
.nd-float.working .nd-layer-active,
.nd-float.cooldown .nd-layer-active,
.nd-float.success .nd-layer-active,
.nd-float.partial .nd-layer-active,
.nd-float.error .nd-layer-active {
    opacity: 1;
    transform: translateY(0);
    pointer-events: auto;
    padding-right: 30px; /* 原 6px + 常驻菜单按钮 24px，文字区宽度保持不变 */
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
    background: var(--nd-bg-solid);
    border: 1px solid var(--nd-border);
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 12px;
    color: var(--nd-text-secondary);
    white-space: nowrap;
    box-shadow: var(--nd-shadow-lg);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s ease, visibility 0.15s;
    z-index: 100;
}
.nd-float.show-detail .nd-detail {
    opacity: 1;
    visibility: visible;
    transform: none;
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
    width: 220px;
    background: var(--nd-bg-solid);
    border: 1px solid var(--nd-border);
    border-radius: 12px;
    padding: 10px;
    box-shadow: var(--nd-shadow-lg);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.15s ease, visibility 0.15s;
    z-index: 100;
}
.nd-float.expanded .nd-menu {
    opacity: 1;
    visibility: visible;
    transform: none;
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
    background: var(--nd-bg-active);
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
.nd-select:hover { border-color: var(--nd-border-hover); }
.nd-select:focus { border-color: var(--nd-border-hover); }
.nd-select option { background: var(--nd-bg-solid); color: var(--nd-text-primary); text-align: left; }
.nd-select.size { font-family: "SF Mono", "Menlo", "Consolas", monospace; font-size: 11px; }
${Xt}
.nd-inner-sep { display: none; }
.nd-controls { display: flex; align-items: center; gap: 8px; margin-top: 10px; }
.nd-auto {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 12px;
    background: var(--nd-bg-active);
    border: 1px solid var(--nd-border-subtle);
    border-radius: var(--nd-radius-sm);
    cursor: pointer;
    transition: all 0.15s;
}
.nd-auto:hover { background: var(--nd-bg-active); }
.nd-auto.on { background: color-mix(in srgb, var(--nd-success) 8%, var(--nd-bg)); border-color: var(--nd-success); }
.nd-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--nd-border-hover);
    transition: all 0.2s;
}
.nd-auto.on .nd-dot { background: var(--nd-success); box-shadow: 0 0 8px var(--nd-success); }
.nd-auto-text { font-size: 12px; color: var(--nd-text-muted); }
.nd-auto:hover .nd-auto-text { color: var(--nd-text-secondary); }
.nd-auto.on .nd-auto-text { color: var(--nd-success); }
.nd-gear {
    width: 36px;
    height: 36px;
    border: 1px solid var(--nd-border-subtle);
    border-radius: var(--nd-radius-sm);
    background: var(--nd-bg-active);
    color: var(--nd-text-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.15s;
}
.nd-gear:hover { background: var(--nd-bg-active); color: var(--nd-text-secondary); }
.nd-floating-global {
    position: fixed;
    z-index: ${Mt.floating};
    user-select: none;
}
.nd-floating-global .nd-capsule {
    background: var(--nd-bg-solid);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    touch-action: none;
    cursor: grab;
}
.nd-floating-global .nd-capsule:active { cursor: grabbing; }
${Yt}
`;function un({provider:c,positionKey:E=`xb_${c}_float_pos`,styleId:g=`xiaobaix-${c}-floating-style`,floatingId:S=`nd-${c}-floating-global`,toolbarIdPrefix:v=`${c}-draw`,logLabel:x=c,getSettings:b,updateSettingsPersistent:L,getSizeOptions:w=()=>Kt,openSettings:A,generateAndInsertImages:C,getGenerationState:F,findLastAIMessageId:I,abortGeneration:$}){const u=new Map,D=new Map;let R=null,s=null,f=null,h=a.IDLE,P=null,m={success:0,total:0,error:null,startTime:0},M=null,G=null,y=0,p={},ee=!1,pe=null;function fe(){if(Pt(),ee)return;ee=!0;const e=document.createElement("style");e.id=g,e.textContent=en,document.head.appendChild(e)}function d(e,t,n){const o=document.createElement(e);return t&&(o.className=t),n!==void 0&&(o.textContent=n),o}function Le(e){const t=d("button","nd-btn-menu nd-btn-menu-persist");return t.title="展开菜单",t.appendChild(d("span","nd-arrow",e)),t}function te(e){if(!e)return;const t=b(),n=t.presets||[],o=t.selectedPresetId;e.replaceChildren(),n.forEach(r=>{const i=document.createElement("option");i.value=r.id,i.textContent=r.name||"未命名",r.id===o&&(i.selected=!0),e.appendChild(i)})}function ne(e){if(!e)return;const t=b().overrideSize||"default";e.replaceChildren(),w().forEach(n=>{const o=document.createElement("option");o.value=n.value,o.textContent=n.label,n.value===t&&(o.selected=!0),e.appendChild(o)})}const J=Zt({getOverride:()=>b().overrideMaxImages,getPresetMaxImages:()=>{const e=b();return zt(e.presets,e.selectedPresetId)},persistOverride:(e,{okText:t})=>L(n=>{n.overrideMaxImages=e},t),listInputs:()=>[...u.values()].map(e=>e.cache?.maxImagesInput).concat(p.maxImagesInput),notify:e=>_.warning(e)});function Ze(e){return{messageId:e,root:null,state:a.IDLE,result:{success:0,total:0,error:null,startTime:0},autoResetTimer:null,cooldownRafId:null,cooldownEndTime:0,cache:{},_cleanup:null}}function Ke(e){const t=b().mode==="auto",n=document.createElement("div");n.className=`nd-float${t?" auto-on":""}`,n.dataset.messageId=String(e);const o=d("div","nd-capsule"),r=d("div","nd-inner"),i=d("div","nd-layer nd-layer-idle"),l=d("button","nd-btn-draw");l.title="点击生成配图",l.append(d("span","","🎨"),d("span","nd-auto-dot"));const T=d("div","nd-sep"),N=d("button","nd-btn-menu");N.title="展开菜单",N.append(d("span","nd-arrow","▼")),i.append(l,T,N);const O=d("div","nd-layer nd-layer-active");O.append(d("span","nd-status-icon","⏳"),d("span","nd-status-text",k.analysis)),r.append(i,O),o.append(r,Le("▼"));const q=Ie(),B=ke(t);return n.append(o,q,B),n}function Ie(){const e=d("div","nd-detail"),t=d("div","nd-detail-row");t.append(d("span","nd-detail-icon","📊"),d("span","nd-detail-label","结果"),d("span","nd-detail-value nd-result","-"));const n=d("div","nd-detail-row nd-error-row");n.style.display="none",n.append(d("span","nd-detail-icon","💡"),d("span","nd-detail-label","原因"),d("span","nd-detail-value error nd-error","-"));const o=d("div","nd-detail-row");return o.append(d("span","nd-detail-icon","⏱"),d("span","nd-detail-label","耗时"),d("span","nd-detail-value nd-time","-")),e.append(t,n,o),e}function ke(e=!1){const t=d("div","nd-menu"),n=d("div","nd-card"),o=d("div","nd-row");o.appendChild(d("span","nd-label","预设"));const r=d("select","nd-select nd-preset-select");te(r),o.appendChild(r);const i=d("div","nd-inner-sep"),l=d("div","nd-row");l.appendChild(d("span","nd-label","尺寸"));const T=d("select","nd-select size nd-size-select");ne(T),l.appendChild(T),n.append(o,i,l,J.createRow());const N=d("div","nd-controls"),O=d("div",`nd-auto${e?" on":""} nd-auto-toggle`);O.append(d("span","nd-dot"),d("span","nd-auto-text","自动配图"));const q=d("button","nd-gear nd-settings-btn","⚙");return q.title="打开设置",N.append(O,q),t.append(n,N),t}function et(e){const t=e.root;t&&(e.cache={statusIcon:t.querySelector(".nd-status-icon"),statusText:t.querySelector(".nd-status-text"),result:t.querySelector(".nd-result"),errorRow:t.querySelector(".nd-error-row"),error:t.querySelector(".nd-error"),time:t.querySelector(".nd-time"),presetSelect:t.querySelector(".nd-preset-select"),sizeSelect:t.querySelector(".nd-size-select"),maxImagesInput:t.querySelector(`.${ue}`),autoToggle:t.querySelector(".nd-auto-toggle")})}function oe(e){e.cooldownRafId&&(cancelAnimationFrame(e.cooldownRafId),e.cooldownRafId=null),e.cooldownEndTime=0}async function H(e,t={}){const n=F(e);if(n){re(e,n.state,n.data);return}const o=Ee(e),r=await Ut(e).catch(()=>null);if(!r||!Q(o))return;e=Y().chat.indexOf(o.message);const i=F(e);if(i){re(e,i.state,i.data);return}const l=Y(),T=String(l?.chatId||""),N=l?.chat?.[Number(e)];if(!T||!N)return;const O=Number.isInteger(N.swipe_id)?N.swipe_id:0,q=Number.isSafeInteger(r.swipeIndex)?r.swipeIndex:O,B=r.provider||t?.provider||c,ie=r.runId||t?.runId||"",W={chatId:T,messageId:e,swipeIndex:q,provider:B,runId:ie},we=Wt({detail:t,pending:r.pending,...W}),le=Gt(we,r,W),ye=u.get(e);if(ye){const X=Ye({currentState:ye.state,pending:r.pending,detail:le,...W});(X!==ye.state||X===a.ACCEPTED&&Ve(we))&&Z(e,X,le)}if(s&&Number(e)===I()){const X=Ye({currentState:h,pending:r.pending,detail:le,...W});r.pending&&(P=Number(e)),(X!==h||X===a.ACCEPTED&&Ve(we))&&U(X,le)}}function tt(e={}){const t=qt(e,Y());if(!t)return;const n=I();(u.has(t.messageId)||s&&t.messageId===n)&&z(H(t.messageId,e),{source:import.meta.url,operation:"syncDrawRunActivity"})}function nt(){const e=I();if(s){const t=e>=0?F(e):null;t?(P=e,U(t.state,t.data)):U(a.IDLE)}e>=0&&z(H(e),{source:import.meta.url,operation:"refreshDrawRunUiState"})}function Re({cooldownUntil:e,duration:t}={}){const n=Number(e);return Number.isFinite(n)&&n>0?n:Date.now()+Math.max(0,Number(t)||0)}function ot(e,t){oe(e),e.cooldownEndTime=Re(t);function n(){if(!e.cooldownEndTime)return;const o=Math.max(0,e.cooldownEndTime-Date.now()),r=e.cache?.statusText;if(r&&(r.textContent=`${(o/1e3).toFixed(1)}s`,r.className="nd-status-text nd-countdown"),o<=0){oe(e);return}e.cooldownRafId=requestAnimationFrame(n)}e.cooldownRafId=requestAnimationFrame(n)}function Z(e,t,n={}){const o=u.get(e);if(!o?.root)return;const r=o.root;o.state=t,o.autoResetTimer&&(clearTimeout(o.autoResetTimer),o.autoResetTimer=null),t!==a.COOLDOWN&&oe(o),r.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:i,statusText:l}=o.cache;switch(l&&(l.className="nd-status-text"),t){case a.IDLE:o.result={success:0,total:0,error:null,startTime:0};break;case a.SUBMITTING:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="↥",i.className="nd-status-icon nd-spin"),l&&(l.textContent=k.submitting);break;case a.ACCEPTED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent=We(n),i.className="nd-status-icon nd-spin"),l&&(l.textContent=Xe(n));break;case a.UNCERTAIN:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="↻",i.className="nd-status-icon nd-spin"),l&&(l.textContent=k.uncertain);break;case a.QUEUED:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="⌛",i.className="nd-status-icon"),l&&(l.textContent=k.queued),o.result.total=n.total||o.result.total||0;break;case a.LLM:r.classList.add("working"),o.result.startTime||(o.result.startTime=Date.now()),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),l&&(l.textContent=qe(n));break;case a.GEN:r.classList.add("working"),i&&(i.textContent="🎨",i.className="nd-status-icon nd-spin"),l&&(l.textContent=`${n.current||0}/${n.total||0}`),o.result.total=n.total||0;break;case a.COOLDOWN:r.classList.add("cooldown"),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),ot(o,n);break;case a.RECONNECTING:r.classList.add("working"),i&&(i.textContent="↻",i.className="nd-status-icon nd-spin"),l&&(l.textContent=k.reconnecting);break;case a.CANCELLING:r.classList.add("working"),i&&(i.textContent="⏳",i.className="nd-status-icon nd-spin"),l&&(l.textContent=k.cancelling);break;case a.SUCCESS:r.classList.add("success"),i&&(i.textContent="✓",i.className="nd-status-icon"),l&&(l.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>Z(e,a.IDLE),K);break;case a.PARTIAL:r.classList.add("partial"),i&&(i.textContent="⚠",i.className="nd-status-icon"),l&&(l.textContent=`${n.success}/${n.total}`),o.result.success=n.success,o.result.total=n.total,o.autoResetTimer=setTimeout(()=>Z(e,a.IDLE),K);break;case a.ERROR:r.classList.add("error"),i&&(i.textContent="✗",i.className="nd-status-icon"),l&&(l.textContent=n.unknown?k.unknown:k.error),o.result.error=n.error,o.autoResetTimer=setTimeout(()=>Z(e,a.IDLE),K);break}}function rt(e){const t=u.get(e);if(!t?.root)return;const{result:n,errorRow:o,error:r,time:i}=t.cache,{result:l,state:T}=t,N=l.startTime?((Date.now()-l.startTime)/1e3).toFixed(1):"-";T===a.SUCCESS||T===a.PARTIAL?(n&&(n.textContent=`${l.success}/${l.total} 成功`,n.className=`nd-detail-value ${T===a.SUCCESS?"success":"warning"}`),o&&(o.style.display=T===a.PARTIAL?"flex":"none"),r&&T===a.PARTIAL&&(r.textContent=`${l.total-l.success} 张失败`)):T===a.ERROR&&(n&&(n.textContent=l.error?.label||ce.redrawFailed,n.className="nd-detail-value error"),o&&(o.style.display="flex"),r&&(r.textContent=l.error?.desc||"未知错误")),i&&(i.textContent=`${N}s`)}async function at(e){const t=u.get(e);if(!t||t.state!==a.IDLE)return;const n=st(t)??e;n!==e&&(console.warn(`[${x}] 楼层面板 messageId 与 DOM 不一致，已按 DOM 楼层生成:`,{state:e,dom:n}),u.delete(e),t.messageId=n,t.root.dataset.messageId=String(n),u.set(n,t));try{await C({messageId:n,onStateChange:(o,r,i)=>{re(i,o,r)}})}catch(o){if(o.drawTaskReported)return;o instanceof Ge||Be(o)?_.info(o.message):(console.error(o),_.error(o.message))}}function st(e){const t=e?.root?.closest?.(".mes")?.getAttribute?.("mesid"),n=Number(t);return Number.isFinite(n)?n:null}async function it(e){const t=Ee(e);try{await He({cancel:()=>$(e,{target:t}),isCurrent:()=>Q(t),getState:()=>u.get(Y().chat.indexOf(t.message))?.state,setState:n=>Z(Y().chat.indexOf(t.message),n)})&&Q(t)&&_.info("正在中止"),Q(t)&&await H(Y().chat.indexOf(t.message))}catch(n){console.error(`[${x}] 中止失败:`,n),_.error(ce.cancelFailed)}}function lt(e){const{messageId:t,root:n}=e;n.querySelector(".nd-btn-draw")?.addEventListener("click",l=>{l.stopPropagation(),z(at(t),{source:import.meta.url,operation:"callback"})}),n.querySelectorAll(".nd-btn-menu").forEach(l=>l.addEventListener("click",T=>{T.stopPropagation(),n.classList.remove("show-detail"),n.classList.contains("expanded")||(ct(t),dt(t),ut(t)),n.classList.toggle("expanded")})),n.querySelector(".nd-layer-active")?.addEventListener("click",l=>{l.stopPropagation(),[a.SUBMITTING,a.ACCEPTED,a.UNCERTAIN,a.QUEUED,a.LLM,a.GEN,a.COOLDOWN,a.RECONNECTING].includes(e.state)?z(it(t),{source:import.meta.url,operation:"callback"}):[a.SUCCESS,a.PARTIAL,a.ERROR].includes(e.state)&&(rt(t),n.classList.toggle("show-detail"))}),e.cache.presetSelect?.addEventListener("change",async l=>{await Ne(l.target.value)}),e.cache.sizeSelect?.addEventListener("change",async l=>{await Ae(l.target.value)});const o=J.bind(e.cache.maxImagesInput);e.cache.autoToggle?.addEventListener("click",async()=>{await De()}),n.querySelector(".nd-settings-btn")?.addEventListener("click",l=>{l.stopPropagation(),n.classList.remove("expanded"),z(A(),{source:import.meta.url,operation:"callback"})});const r=l=>{n.contains(l.target)||n.classList.remove("expanded","show-detail")};document.addEventListener("click",r,{passive:!0});const i=Ue({document,container:n.querySelector(".nd-controls")});e._cleanup=()=>{i?.destroy(),o.destroy(),document.removeEventListener("click",r)}}function ct(e){te(u.get(e)?.cache?.presetSelect)}function dt(e){ne(u.get(e)?.cache?.sizeSelect)}function ut(e){J.fill(u.get(e)?.cache?.maxImagesInput)}async function me(e,t,n){const o=await L(e,n);return o&&typeof t=="function"&&t(),o}async function Ne(e){return me(t=>{t.selectedPresetId=e},he)}async function Ae(e){return me(t=>{t.overrideSize=e},Oe)}async function De(){const e=b().mode==="auto"?"manual":"auto";return me(t=>{t.mode=e},$e)}function ge(e,t){if(u.has(t)){const r=u.get(t);if(r.root?.isConnected)return z(H(t),{source:import.meta.url,operation:"mountFloorPanel"}),r;r._cleanup?.(),u.delete(t)}fe();const n=Ze(t),o=Ke(t);return n.root=o,Bt(t,o,{position:"right",id:`${v}-${t}`})?(et(n),lt(n),u.set(t,n),z(H(t),{source:import.meta.url,operation:"mountFloorPanel"}),n):null}function pt(){R||(R=new IntersectionObserver(e=>{const t=[];for(const n of e){if(!n.isIntersecting)continue;const o=n.target,r=Number(o.getAttribute("mesid"));D.has(r)&&(t.push({el:o,mid:r}),D.delete(r),R.unobserve(o))}t.length>0&&requestAnimationFrame(()=>{t.forEach(({el:n,mid:o})=>ge(n,o))})},{rootMargin:"300px"}))}function Pe(e,t,n={}){if(b().showFloorButton===!1)return null;const{force:o=!1}=n;if(fe(),u.has(t)){const i=u.get(t);if(i.root?.isConnected)return i;i._cleanup?.(),u.delete(t)}if(o)return ge(e,t);const r=e.getBoundingClientRect();return r.top<window.innerHeight+500&&r.bottom>-500?ge(e,t):(pt(),D.set(t,!0),R.observe(e),null)}function ft(e,t){R?.unobserve(e),D.delete(t);const n=u.get(t);!n||!e.contains(n.root)||(n.autoResetTimer&&clearTimeout(n.autoResetTimer),n.cooldownRafId&&cancelAnimationFrame(n.cooldownRafId),n._cleanup?.(),Ce(t,n.root),u.delete(t))}function re(e,t,n={}){let o=u.get(e);if(!o?.root?.isConnected){const r=document.querySelector(`.mes[mesid="${e}"]`);r&&(o=Pe(r,e,{force:!0}))}o&&Z(e,t,n),s&&e===I()&&(P=e,U(t,n))}function mt(){try{const t=localStorage.getItem(E);if(t)return JSON.parse(t)}catch(t){console.warn({source:import.meta.url,operation:"getFloatingPosition"},t)}const e=document.getElementById("xiaobaix-debug-mini");if(e){const t=e.getBoundingClientRect();return{left:t.left,top:t.bottom+8}}return{left:window.innerWidth-110,top:window.innerHeight-80}}function gt(){if(!s)return;const e=s.getBoundingClientRect();try{localStorage.setItem(E,JSON.stringify({left:Math.round(e.left),top:Math.round(e.top)}))}catch(t){console.warn({source:import.meta.url,operation:"saveFloatingPosition"},t)}}const vt=77,xt=101;function ve(){if(!s)return;const e=mt(),t=Te(),n=h===a.IDLE?vt:xt,o=s.offsetHeight||34;s.style.left=`${Math.max(t.left,Math.min(e.left,t.right-n))}px`,s.style.top=`${Math.max(t.top,Math.min(e.top,t.bottom-o))}px`}function se(){G&&(cancelAnimationFrame(G),G=null),y=0}function bt(e){se(),y=Re(e);function t(){if(!y)return;const n=Math.max(0,y-Date.now()),o=p.statusText;if(o&&(o.textContent=`${(n/1e3).toFixed(1)}s`,o.className="nd-status-text nd-countdown"),n<=0){se();return}G=requestAnimationFrame(t)}G=requestAnimationFrame(t)}function U(e,t={}){if(!s)return;const n=h===a.IDLE;h=e,n!==(e===a.IDLE)&&ve(),M&&(clearTimeout(M),M=null),e!==a.COOLDOWN&&se(),s.classList.remove("working","cooldown","success","partial","error","show-detail");const{statusIcon:o,statusText:r}=p;if(!(!o||!r))switch(r.className="nd-status-text",e){case a.IDLE:P=null,m={success:0,total:0,error:null,startTime:0};break;case a.SUBMITTING:s.classList.add("working"),m.startTime||(m.startTime=Date.now()),o.textContent="↥",o.className="nd-status-icon nd-spin",r.textContent=k.submitting;break;case a.ACCEPTED:s.classList.add("working"),m.startTime||(m.startTime=Date.now()),o.textContent=We(t),o.className="nd-status-icon nd-spin",r.textContent=Xe(t);break;case a.UNCERTAIN:s.classList.add("working"),m.startTime||(m.startTime=Date.now()),o.textContent="↻",o.className="nd-status-icon nd-spin",r.textContent=k.uncertain;break;case a.QUEUED:s.classList.add("working"),m.startTime||(m.startTime=Date.now()),o.textContent="⌛",o.className="nd-status-icon",r.textContent=k.queued;break;case a.LLM:s.classList.add("working"),m.startTime||(m.startTime=Date.now()),o.textContent="⏳",o.className="nd-status-icon nd-spin",r.textContent=qe(t);break;case a.GEN:s.classList.add("working"),o.textContent="🎨",o.className="nd-status-icon nd-spin",r.textContent=`${t.current||0}/${t.total||0}`,m.total=t.total||0;break;case a.COOLDOWN:s.classList.add("cooldown"),o.textContent="⏳",o.className="nd-status-icon nd-spin",bt(t);break;case a.RECONNECTING:s.classList.add("working"),o.textContent="↻",o.className="nd-status-icon nd-spin",r.textContent=k.reconnecting;break;case a.CANCELLING:s.classList.add("working"),o.textContent="⏳",o.className="nd-status-icon nd-spin",r.textContent=k.cancelling;break;case a.SUCCESS:s.classList.add("success"),o.textContent="✓",o.className="nd-status-icon",r.textContent=`${t.success}/${t.total}`,m.success=t.success,m.total=t.total,M=setTimeout(()=>U(a.IDLE),K);break;case a.PARTIAL:s.classList.add("partial"),o.textContent="⚠",o.className="nd-status-icon",r.textContent=`${t.success}/${t.total}`,m.success=t.success,m.total=t.total,M=setTimeout(()=>U(a.IDLE),K);break;case a.ERROR:s.classList.add("error"),o.textContent="✗",o.className="nd-status-icon",r.textContent=t.unknown?k.unknown:k.error,m.error=t.error,M=setTimeout(()=>U(a.IDLE),K);break}}function ht(){const{detailResult:e,detailErrorRow:t,detailError:n,detailTime:o}=p;if(!e)return;const r=m.startTime?((Date.now()-m.startTime)/1e3).toFixed(1):"-";h===a.SUCCESS||h===a.PARTIAL?(e.textContent=`${m.success}/${m.total} 成功`,e.className=`nd-detail-value ${h===a.SUCCESS?"success":"warning"}`,t.style.display=h===a.PARTIAL?"flex":"none",h===a.PARTIAL&&(n.textContent=`${m.total-m.success} 张失败`)):h===a.ERROR&&(e.textContent=m.error?.label||ce.redrawFailed,e.className="nd-detail-value error",t.style.display="flex",n.textContent=m.error?.desc||"未知错误"),o.textContent=`${r}s`}function wt(e){if(!(e.button!==0||!s)){f={startX:e.clientX,startY:e.clientY,startLeft:s.getBoundingClientRect().left,startTop:s.getBoundingClientRect().top,pointerId:e.pointerId,moved:!1,originalTarget:e.target};try{e.currentTarget.setPointerCapture(e.pointerId)}catch(t){console.warn({source:import.meta.url,operation:"onFloatingPointerDown"},t)}e.preventDefault()}}function yt(e){if(!f||f.pointerId!==e.pointerId||!s)return;const t=e.clientX-f.startX,n=e.clientY-f.startY;if(!f.moved&&(Math.abs(t)>3||Math.abs(n)>3)&&(f.moved=!0),f.moved){const o=Te(),r=s.offsetWidth||88,i=s.offsetHeight||36;s.style.left=`${Math.max(o.left,Math.min(f.startLeft+t,o.right-r))}px`,s.style.top=`${Math.max(o.top,Math.min(f.startTop+n,o.bottom-i))}px`}e.preventDefault()}function Me(e){if(!f||f.pointerId!==e.pointerId)return;const{moved:t,originalTarget:n}=f;try{e.currentTarget.releasePointerCapture(e.pointerId)}catch(o){console.warn({source:import.meta.url,operation:"onFloatingPointerUp"},o)}f=null,t?gt():Et(n)}function Et(e){e.closest(".nd-btn-draw")?z(Ct(),{source:import.meta.url,operation:"routeFloatingClick"}):e.closest(".nd-btn-menu")?(s.classList.remove("show-detail"),s.classList.contains("expanded")||(St(),Lt(),It()),s.classList.toggle("expanded")):e.closest(".nd-layer-active")&&([a.SUBMITTING,a.ACCEPTED,a.UNCERTAIN,a.QUEUED,a.LLM,a.GEN,a.COOLDOWN,a.RECONNECTING].includes(h)?z(Tt(),{source:import.meta.url,operation:"routeFloatingClick"}):[a.SUCCESS,a.PARTIAL,a.ERROR].includes(h)&&(ht(),s.classList.toggle("show-detail")))}async function Ct(){if(h!==a.IDLE)return;const e=I();if(e<0){_.warning("没有可配图的AI消息");return}P=e;try{await C({messageId:e,onStateChange:(t,n,o)=>{re(o,t,n)}})}catch(t){if(t.drawTaskReported)return;t instanceof Ge||Be(t)?_.info(t.message):(console.error(t),_.error(t.message))}}async function Tt(){const e=P,t=Ee(e);try{e>=0&&await He({cancel:()=>$(e,{target:t}),isCurrent:()=>Q(t)&&P===Y().chat.indexOf(t.message),getState:()=>h,setState:U})&&Q(t)&&_.info("正在中止"),e>=0&&Q(t)&&await H(Y().chat.indexOf(t.message))}catch(n){console.error(`[${x}] 中止失败:`,n),_.error(ce.cancelFailed)}}function St(){te(p.presetSelect)}function Lt(){ne(p.sizeSelect)}function It(){J.fill(p.maxImagesInput)}function kt(){s&&(p={capsule:s.querySelector(".nd-capsule"),statusIcon:s.querySelector(".nd-status-icon"),statusText:s.querySelector(".nd-status-text"),detailResult:s.querySelector(".nd-result"),detailErrorRow:s.querySelector(".nd-error-row"),detailError:s.querySelector(".nd-error"),detailTime:s.querySelector(".nd-time"),presetSelect:s.querySelector(".nd-preset-select"),sizeSelect:s.querySelector(".nd-size-select"),maxImagesInput:s.querySelector(`.${ue}`),autoToggle:s.querySelector(".nd-auto-toggle")})}function Fe(e){s&&!s.contains(e.target)&&s.classList.remove("expanded","show-detail")}function xe(){if(s)return;const e=b();if(e.showFloatingButton===!1)return;fe();const t=e.mode==="auto";s=document.createElement("div"),s.className=`nd-float nd-floating-global${t?" auto-on":""}`,s.id=S;const n=Ie(),o=ke(t),r=d("div","nd-capsule"),i=d("div","nd-inner"),l=d("div","nd-layer nd-layer-idle"),T=d("button","nd-btn-draw");T.title="点击为最后一条AI消息生成配图",T.append(d("span","","🎨"),d("span","nd-auto-dot"));const N=d("div","nd-sep"),O=d("button","nd-btn-menu");O.title="展开菜单",O.append(d("span","nd-arrow","▼")),l.append(T,N,O);const q=d("div","nd-layer nd-layer-active");q.append(d("span","nd-status-icon","⏳"),d("span","nd-status-text",k.analysis)),i.append(l,q),r.append(i,Le("▼")),s.append(n,o,r),document.body.appendChild(s),kt(),ve();const B=p.capsule;B&&(B.addEventListener("pointerdown",wt,{passive:!1}),B.addEventListener("pointermove",yt,{passive:!1}),B.addEventListener("pointerup",Me,{passive:!1}),B.addEventListener("pointercancel",Me,{passive:!1})),p.presetSelect?.addEventListener("change",async W=>{await Ne(W.target.value)}),p.sizeSelect?.addEventListener("change",async W=>{await Ae(W.target.value)}),p.maxImagesBinding=J.bind(p.maxImagesInput),p.themeSwitch=Ue({document,container:s.querySelector(".nd-controls")}),p.popovers=Vt(s,ve),p.autoToggle?.addEventListener("click",async()=>{await De()}),s.querySelector(".nd-settings-btn")?.addEventListener("click",()=>{s.classList.remove("expanded"),z(A(),{source:import.meta.url,operation:"callback"})}),document.addEventListener("click",Fe,{passive:!0});const ie=I();ie>=0&&z(H(ie),{source:import.meta.url,operation:"createFloatingButton"})}function be(){p.popovers?.destroy(),p.themeSwitch?.destroy(),p.maxImagesBinding?.destroy(),se(),M&&(clearTimeout(M),M=null),document.removeEventListener("click",Fe),s?.remove(),s=null,f=null,h=a.IDLE,p={}}function he(){u.forEach(e=>te(e.cache?.presetSelect)),te(p.presetSelect),ze()}function Oe(){u.forEach(e=>ne(e.cache?.sizeSelect)),ne(p.sizeSelect)}function ze(){J.updateAll()}function $e(){const e=b().mode==="auto";u.forEach(t=>{t.root&&(t.root.classList.toggle("auto-on",e),t.cache.autoToggle?.classList.toggle("on",e))}),s&&(s.classList.toggle("auto-on",e),p.autoToggle?.classList.toggle("on",e))}function Rt(){he()}function Nt(e,t){t&&!s?xe():!t&&s&&be(),e||(u.forEach((n,o)=>{n.autoResetTimer&&clearTimeout(n.autoResetTimer),oe(n),n._cleanup?.(),n.root&&Ce(o,n.root)}),u.clear(),D.clear(),R?.disconnect(),R=null)}function At(){pe??=_t(tt),b().showFloatingButton!==!1&&xe()}function _e(){pe?.(),pe=null,u.forEach((e,t)=>{e.autoResetTimer&&clearTimeout(e.autoResetTimer),oe(e),e._cleanup?.(),e.root&&Ce(t,e.root)}),u.clear(),D.clear(),R?.disconnect(),R=null,be()}function Dt(){_e(),document.getElementById(g)?.remove(),ee=!1}return{FloatState:a,ensureDrawPanel:Pe,releaseDrawPanel:ft,destroyDrawPanels:Dt,setStateForMessage:re,setFloatingState:U,refreshDrawRunUiState:nt,updateAutoModeUI:$e,refreshPresetSelect:Rt,updateButtonVisibility:Nt,initFloatingPanel:At,destroyFloatingPanel:_e,updateAllPresetSelects:he,updateAllSizeSelects:Oe,updateAllMaxImagesInputs:ze,createFloatingButton:xe,destroyFloatingButton:be}}export{a as FloatState,Kt as SIZE_OPTIONS,un as createProviderFloatingPanel};
