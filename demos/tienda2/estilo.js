/* Estilos de la tienda «Lumbre». Todo cuelga de #lab .lb.lb para ganar a las reglas genéricas de lab.css. */
const R = "#lab .lb.lb";
const base = `
@font-face{font-family:"Instrument Serif";src:url(fonts/instrument-serif.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Instrument Serif";font-style:italic;src:url(fonts/instrument-serif-italic.woff2) format("woff2");font-display:swap}
& {--bg:#F8F5F0;--card:#fff;--ink:#1C1915;--mute:#6B645A;--line:#E7E0D5;--acc:#A8481C;--acc2:#8C3A14;--soft:#F1ECE4;--serif:"Instrument Serif",Georgia,serif;position:absolute;inset:0;margin:0;container:lb/size;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font:500 15px/1.5 "Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal;-webkit-font-smoothing:antialiased;text-align:left}
*{box-sizing:border-box;margin:0;padding:0}
button{font:600 14px/1.2 "Inter Tight",system-ui,sans-serif;color:var(--ink);background:none;border:0;border-radius:999px;min-height:40px;padding:8px 14px;cursor:pointer;transition:background-color .15s,border-color .15s,color .15s,transform .15s,box-shadow .2s}
button:hover:not(:disabled){background:var(--soft);color:var(--ink)}
button:active:not(:disabled){transform:scale(.98)}
button:disabled{opacity:.5;text-decoration:none;cursor:default}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
h1,h2,h3{font-family:var(--serif);font-weight:400;letter-spacing:-.005em;text-wrap:balance}
svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
ul,ol{list-style:none}

.lb-head{flex:none;display:flex;align-items:center;gap:8px 18px;padding:10px 24px;background:rgba(255,253,250,.94);border-bottom:1px solid var(--line);z-index:4}
.lb-back{width:40px;padding:0;display:grid;place-items:center;border:1px solid var(--line)}
.lb-back[hidden]{display:none}
.lb-logo{display:flex;flex-direction:column;align-items:flex-start;padding:0 6px;border-radius:10px;line-height:1}
.lb-logo b{font:400 30px/1 var(--serif)}
.lb-logo small{font-size:10.5px;font-weight:600;color:var(--mute);letter-spacing:.02em;white-space:nowrap}
.lb-nav{display:flex;gap:2px}
.lb-nav button[aria-current="true"]{background:var(--ink);color:#fff}
.lb-search{margin-left:auto;display:flex;align-items:center;gap:8px;height:42px;padding:0 14px;border-radius:999px;background:var(--soft);width:250px;min-height:0;color:var(--mute)}
.lb-search:focus-within{box-shadow:0 0 0 2px var(--acc)}
.lb-search input{flex:1;min-width:0;width:100%;border:0;background:none;min-height:40px;padding:0;border-radius:0;font:500 14px "Inter Tight",sans-serif;color:var(--ink);outline:none}
.lb-bag{position:relative;width:44px;height:44px;padding:0;display:grid;place-items:center;border:1px solid var(--line)}
.lb-bag i{position:absolute;right:-4px;top:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--acc);color:#fff;font:700 11px/20px "Inter Tight",sans-serif;font-style:normal;text-align:center}
.lb-bag i:empty{display:none}
.lb-band{flex:none;background:var(--ink);color:#F6EFE5;font-size:12.5px;text-align:center;padding:7px 12px}
.lb-main{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;container:lbm/size;outline:none}
.lb-view{animation:lb-in .28s ease-out;max-width:1220px;margin:0 auto;padding:0 28px}
@keyframes lb-in{from{opacity:0;transform:translateY(10px)}}

.lb-hero{display:grid;grid-template-columns:1.05fr 1fr;align-items:stretch;margin-top:22px;border-radius:20px;overflow:hidden;background:#EEE8DF}
.lb-hero-t{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:14px;padding:40px 44px}
.lb-hero h1{font-size:clamp(38px,5.2cqw,62px);line-height:1}
.lb-hero h1 em{color:var(--acc)}
.lb-hero p{color:var(--mute);max-width:38ch}
.lb-hero-img{min-height:320px;position:relative;background:#2A241F}
.lb-hero-img img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.lb-primary{background:var(--ink);color:#fff;min-height:50px;padding:0 26px;font-size:15px;display:inline-flex;align-items:center;justify-content:center;gap:10px}
.lb-primary:hover:not(:disabled){background:var(--acc);color:#fff}
.lb-ghost{border:1px solid var(--line);background:#fff;min-height:44px}
.lb-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}

.lb-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:40px 0 18px}
.lb-toolbar h2{font-size:34px;line-height:1;margin-right:auto}
.lb-toolbar h2 small{font:600 13px "Inter Tight",sans-serif;color:var(--mute);margin-left:10px}
.lb-sel{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--mute);min-height:0;flex-wrap:nowrap}
.lb-sel select{min-height:40px;padding:0 30px 0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font:600 13px "Inter Tight",sans-serif;flex:none}
.lb-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 18px;padding-bottom:40px}
.lb-card{display:flex;flex-direction:column;gap:6px;min-width:0}
.lb-pic{display:block;position:relative;width:100%;aspect-ratio:1;padding:0;border-radius:18px;overflow:hidden;background:#EEE8DF;min-height:0}
.lb-pic img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .32s ease}
.lb-pic:hover:not(:disabled){background:#EEE8DF;box-shadow:0 18px 36px -22px rgba(70,45,20,.45)}
.lb-pic:hover img{transform:scale(1.045)}
.lb-tag{position:absolute;left:12px;top:12px;background:#fff;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:700;color:var(--acc2)}
.lb-meta{display:flex;justify-content:space-between;gap:10px;align-items:baseline;margin-top:6px}
.lb-meta h3{font-size:22px;line-height:1.1}
.lb-meta b{font-weight:600;white-space:nowrap}
.lb-card p{font-size:13px;color:var(--mute);line-height:1.4}
.lb-dots{display:flex;margin-left:-8px;min-height:40px}
.lb-dot{width:40px;height:40px;padding:0;display:grid;place-items:center}
.lb-dot i{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.16);transition:box-shadow .15s}
.lb-dot[aria-pressed="true"] i{box-shadow:0 0 0 2px var(--bg),0 0 0 3.5px var(--ink)}
.lb-empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:50px 20px;color:var(--mute)}
.lb-empty h3{font-size:30px;color:var(--ink)}
.lb-empty svg{width:42px;height:42px;stroke-width:1.2}
.lb-foot{border-top:1px solid var(--line);padding:22px 0 28px;font-size:12.5px;color:var(--mute)}

.lb-pdp{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:36px;align-items:start;padding-top:18px}
.lb-stage{position:sticky;top:18px;height:calc(100cqh - 36px);min-height:320px;border-radius:20px;overflow:hidden;background:#EEE8DF;transition:background-color .2s}
.lb-stage.lit{background:#2A241F}
.lb-stage canvas{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;border-radius:0;background:transparent;box-shadow:none;touch-action:pan-y;cursor:grab;outline:none}
.lb-stage>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.lb-light{position:absolute;right:14px;top:14px;background:rgba(255,255,255,.9);display:flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,.1)}
.lb-light[aria-pressed="true"],.lb-light[aria-pressed="true"]:hover:not(:disabled){background:#FFD39B;color:#2b1b08}
.lb-hint{position:absolute;left:16px;bottom:14px;font-size:12px;color:#7a7166;pointer-events:none}
.lb-stage.lit .lb-hint{color:#b8ac9c}
.lb-conf{display:flex;flex-direction:column;gap:30px;padding-bottom:28px;min-width:0}
.lb-conf h1{font-size:clamp(40px,4.4cqw,54px);line-height:1}
.lb-lead{color:var(--mute);margin-top:8px}
.lb-from{margin-top:8px;font-weight:600}
.lb-step h2{display:flex;align-items:center;gap:10px;font-size:25px;line-height:1.1;margin-bottom:12px}
.lb-step h2 span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ink);color:#fff;font:700 12px "Inter Tight",sans-serif}
.lb-step h2 em{font:500 13px "Inter Tight",sans-serif;font-style:normal;color:var(--mute);margin-left:auto}
.lb-opts{display:flex;flex-direction:column;gap:8px}
.lb-opts.two{display:grid;grid-template-columns:1fr 1fr}
.lb-opt{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:12px 14px;border-radius:14px;border:1.5px solid var(--line);background:#fff;text-align:left}
.lb-opt:hover:not(:disabled){border-color:#bfb4a3;background:#fff}
.lb-opt[aria-pressed="true"],.lb-opt[aria-pressed="true"]:hover:not(:disabled){border-color:var(--acc);box-shadow:0 0 0 1px var(--acc);background:#FFF9F4}
.lb-opt i{width:28px;height:28px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}
.lb-opt>span{flex:1;min-width:0;display:block}
.lb-opt small{display:block;font-size:12px;font-weight:500;color:var(--mute);line-height:1.35;margin-top:2px}
.lb-opt em{font-style:normal;font-size:12.5px;font-weight:600;color:var(--mute);white-space:nowrap}
.lb-opts.two .lb-opt{flex-wrap:wrap;gap:6px 10px;align-content:center}
.lb-opts.two .lb-opt em{width:100%}
.lb-summary{background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 20px}
.lb-summary h2{font-size:24px;margin-bottom:8px}
.lb-lines li,.lb-kv{display:flex;justify-content:space-between;gap:14px;font-size:13.5px;padding:5px 0}
.lb-lines li span:last-child{white-space:nowrap;color:var(--mute)}
.lb-kv.total{border-top:1px solid var(--line);margin-top:8px;padding-top:12px;align-items:baseline;font-size:15px;font-weight:700}
.lb-kv.total b{font:400 32px/1 var(--serif)}
.lb-details{padding:26px 0 40px}
.lb-details h2{font-size:34px;margin-bottom:16px}
.lb-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:40px}
.lb-gallery button{display:block;padding:0;border-radius:18px;text-align:left;overflow:hidden;background:#fff;border:1px solid var(--line)}
.lb-gallery button:hover:not(:disabled){background:#fff;box-shadow:0 16px 30px -22px rgba(70,45,20,.5)}
.lb-gallery img{width:100%;height:auto;aspect-ratio:1;object-fit:cover;display:block;background:#EEE8DF}
.lb-gallery span{display:block;padding:12px 14px;font-size:13px;line-height:1.4}
.lb-gallery span small{display:block;color:var(--mute);font-size:12px;font-weight:500}
.lb-faq details{border-top:1px solid var(--line)}
.lb-faq details:last-child{border-bottom:1px solid var(--line)}
.lb-faq summary{display:flex;justify-content:space-between;align-items:center;gap:14px;min-height:56px;cursor:pointer;font-weight:600;list-style:none}
.lb-faq summary::after{content:"+";font:400 28px var(--serif);color:var(--acc);transition:transform .2s}
.lb-faq details[open] summary::after{transform:rotate(45deg)}
.lb-faq p{padding:0 0 18px;color:var(--mute);max-width:65ch;font-size:14px}

.lb-buy{flex:none;display:flex;align-items:center;gap:16px;padding:10px 24px;background:#fff;border-top:1px solid var(--line);box-shadow:0 -10px 30px -22px rgba(50,30,10,.4);z-index:4}
.lb-buy[hidden]{display:none}
.lb-buy img{width:52px;height:52px;border-radius:12px;background:#EEE8DF;object-fit:cover}
.lb-buy-n{min-width:0;margin-right:auto;line-height:1.35}
.lb-buy-n b{display:block;font-weight:700}
.lb-buy-n small{display:block;font-size:12px;font-weight:500;color:var(--mute)}
.lb-buy-p{font:400 32px/1 var(--serif);white-space:nowrap}

.lb-veil{position:absolute;inset:0;background:rgba(28,22,16,.4);z-index:6;opacity:0;visibility:hidden;transition:opacity .24s,visibility .24s}
.lb-drawer{position:absolute;top:0;bottom:0;right:0;width:min(430px,100%);z-index:7;background:var(--bg);display:flex;flex-direction:column;transform:translateX(102%);visibility:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility .3s;box-shadow:-20px 0 50px -30px rgba(0,0,0,.5)}
&.open .lb-veil{opacity:1;visibility:visible}
&.open .lb-drawer{transform:none;visibility:visible;transition:transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s}
.lb-dh{display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-bottom:1px solid var(--line)}
.lb-dh h2{font-size:28px}
.lb-x{width:42px;height:42px;padding:0;display:grid;place-items:center}
.lb-free{padding:14px 18px;font-size:13px;font-weight:600;border-bottom:1px solid var(--line)}
.lb-meter{height:6px;border-radius:3px;background:var(--line);margin-top:8px;overflow:hidden}
.lb-meter i{display:block;height:100%;background:var(--acc);border-radius:3px;transform-origin:left;animation:lb-grow .32s ease-out}
@keyframes lb-grow{from{opacity:.4}}
.lb-items{flex:1;min-height:0;overflow-y:auto;padding:0 18px}
.lb-item{display:flex;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.lb-item img{width:76px;height:76px;border-radius:14px;background:#EEE8DF;object-fit:cover;flex:none}
.lb-item>div{flex:1;min-width:0}
.lb-item h3{font-size:19px;line-height:1.15}
.lb-item p{font-size:12px;color:var(--mute);line-height:1.4;margin:2px 0 8px}
.lb-qty{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:999px;background:#fff}
.lb-qty button{width:40px;padding:0;font-size:18px}
.lb-qty span{min-width:22px;text-align:center;font-weight:700;font-size:14px}
.lb-item-f{display:flex;align-items:center;justify-content:space-between;gap:8px}
.lb-rm{font-size:12.5px;text-decoration:underline;color:var(--mute);padding:8px}
.lb-df{border-top:1px solid var(--line);padding:12px 18px calc(14px + env(safe-area-inset-bottom));background:#fff}
.lb-df .lb-primary{width:100%;margin-top:10px}
.lb-code{display:flex;gap:8px}
.lb-code input,.lb-f input,.lb-f select{width:100%;min-width:0;min-height:46px;padding:10px 13px;border-radius:12px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:500 15px "Inter Tight",sans-serif}
.lb-code input{min-height:44px;flex:1}
.lb-msg{font-size:12.5px;margin:6px 0 2px;font-weight:600;color:#2F6B45}
.lb-msg.err{color:#B3261E}

.lb-co{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;padding-top:24px;padding-bottom:40px;align-items:start}
.lb-co h1{font-size:40px;line-height:1;margin-bottom:6px}
.lb-co h2{font-size:26px;margin:26px 0 12px}
.lb-warn{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#FFF1DA;border:1px solid #EFD6A6;font-size:13px;line-height:1.45;color:#5A3D0C;margin:12px 0}
.lb-fields{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.lb-f{grid-column:span 6;display:flex;flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:4px;font-size:12.5px;font-weight:600;color:var(--mute);min-height:0;min-width:0}
.lb-f.h{grid-column:span 3}
.lb-f.t{grid-column:span 2}
.lb-f [aria-invalid="true"]{border-color:#B3261E;background:#FFF6F5}
.lb-f em{font-style:normal;color:#B3261E;font-size:12px;line-height:1.3}
.lb-f em:empty{display:none}
.lb-ship{display:flex;flex-direction:column;gap:8px}
.lb-co .lb-pay{width:100%;margin-top:22px;min-height:56px;font-size:16px}
.lb-side{position:sticky;top:20px;background:#fff;border:1px solid var(--line);border-radius:20px;padding:6px 20px 18px}
.lb-side summary{display:flex;justify-content:space-between;align-items:center;min-height:52px;cursor:pointer;font-weight:700;list-style:none;gap:10px}
.lb-side summary b{font:400 26px var(--serif)}
.lb-side .lb-item{padding:12px 0}
.lb-side .lb-item img{width:58px;height:58px}
.lb-side .lb-item p{margin:2px 0 0}
.lb-side .lb-code{margin-top:14px}
.lb-spin{width:20px;height:20px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:lb-spin .7s linear infinite}
@keyframes lb-spin{to{transform:rotate(360deg)}}

.lb-done{max-width:680px;text-align:center;padding-top:36px;padding-bottom:40px}
.lb-check{width:72px;height:72px;margin:0 auto 14px;border-radius:50%;background:#2F6B45;color:#fff;display:grid;place-items:center}
.lb-check svg{width:36px;height:36px;stroke-width:2.6}
.lb-done h1{font-size:46px;line-height:1.05}
.lb-done>p{color:var(--mute);margin-top:8px}
.lb-time{display:grid;grid-template-columns:repeat(3,1fr);margin:30px 0}
.lb-time li{position:relative;font-weight:700;font-size:14px}
.lb-time li::before{content:"";display:block;width:18px;height:18px;margin:0 auto 8px;border-radius:50%;background:#fff;border:2px solid var(--line);position:relative;z-index:1}
.lb-time li:first-child::before{background:var(--acc);border-color:var(--acc);box-shadow:0 0 0 5px rgba(168,72,28,.15)}
.lb-time li+li::after{content:"";position:absolute;top:8px;right:50%;width:100%;height:2px;background:var(--line)}
.lb-time small{display:block;font-weight:500;color:var(--mute);font-size:12px}
.lb-box{background:#fff;border:1px solid var(--line);border-radius:20px;padding:8px 20px 16px;text-align:left;margin-bottom:22px}

.lb-toast{position:absolute;left:50%;top:70px;z-index:8;display:flex;align-items:center;gap:12px;width:max-content;max-width:calc(100% - 24px);padding:8px 8px 8px 18px;border-radius:999px;background:var(--ink);color:#fff;font-size:13.5px;font-weight:600;box-shadow:0 14px 34px -12px rgba(0,0,0,.5);transform:translate(-50%,-10px);opacity:0;visibility:hidden;transition:.24s ease}
.lb-toast.on{transform:translate(-50%,0);opacity:1;visibility:visible}
.lb-toast button{background:#fff;min-height:36px;font-size:13px;white-space:nowrap}
.lb-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
`;
const narrow = `
.lb-head{padding:8px 12px;flex-wrap:wrap;gap:6px 8px}
.lb-logo b{font-size:26px}
.lb-logo{margin-right:auto}
.lb-search{order:5;width:100%;margin:0}
.lb-search input{font-size:16px}
.lb-nav{order:6;width:100%;overflow-x:auto;scrollbar-width:none}
.lb-nav button{flex:none}
&.sub .lb-search,&.sub .lb-nav,&.sub .lb-band{display:none}
.lb-view{padding:0 14px}
.lb-hero{grid-template-columns:1fr;margin-top:14px}
.lb-hero-t{padding:24px 20px;order:2;gap:12px}
.lb-hero-img{min-height:250px}
.lb-toolbar{margin:28px 0 14px}
.lb-toolbar h2{width:100%}
.lb-sel span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.lb-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 10px}
.lb-meta{flex-direction:column;gap:2px}
.lb-meta h3{font-size:19px}
.lb-card p{display:none}
.lb-dot{width:40px}
.lb-pdp{grid-template-columns:1fr;gap:20px;padding-top:0}
.lb-stage{top:0;height:42cqh;min-height:230px;margin:0 -14px;border-radius:0 0 20px 20px;z-index:2}
.lb-hint{display:none}
.lb-gallery{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:68%;overflow-x:auto;scroll-snap-type:x mandatory}
.lb-gallery button{scroll-snap-align:start}
.lb-buy{padding:8px 12px calc(8px + env(safe-area-inset-bottom));gap:10px;flex-wrap:wrap}
.lb-buy img{width:44px;height:44px}
.lb-buy-n{flex:1;font-size:13px}
.lb-buy-n b{display:none}
.lb-buy-p{font-size:28px}
.lb-buy .lb-primary{width:100%;min-height:48px}
.lb-drawer{width:100%}
.lb-co{grid-template-columns:1fr;gap:16px;padding-top:14px}
.lb-side{order:-1;position:static;padding:4px 14px}
.lb-side[open]{padding-bottom:14px}
.lb-co h1{font-size:34px}
.lb-f input,.lb-f select,.lb-code input{font-size:16px}
.lb-done h1{font-size:36px}
.lb-toast{top:auto;bottom:150px}
.lb-band{font-size:11px;line-height:1.35}
.lb-sel{flex:1 1 0}
.lb-sel select{width:100%}
`;
// Antepone el ámbito a cada selector (& = la propia raíz).
const scope = (css) => css.replace(/(^|\n)([^@\n{}][^{}\n]*)\{/g, (_, nl, sel) =>
  /^(from|to|\d+%)/.test(sel.trim()) ? `${nl}${sel}{` : `${nl}${sel.split(/,(?![^()]*\))/).map((s) => (s.trim().startsWith("&") ? s.trim().replace("&", R) : `${R} ${s.trim()}`)).join(",")}{`);
export default scope(base) + `@container lb (max-width:760px){${scope(narrow)}}
@media (prefers-reduced-motion:reduce){${R} *{animation:none!important;transition:none!important}}`;
