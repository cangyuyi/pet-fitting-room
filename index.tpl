<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>宠物服装 · 三维试穿</title><style>*{box-sizing:border-box}body{margin:0;font:14px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#292822}#stage{position:relative;overflow:hidden;background:radial-gradient(ellipse at 49% 36%,#f9f6f1 2%,#e6e1d9 100%)}#view{display:block;touch-action:none;width:100%;height:100%;cursor:grab}#view:active{cursor:grabbing}</style><style>
:root{--ink:#292822;--rust:#b94a26;--line:#e8e6df;--muted:#817d73;--cream:#f6f5f1}body{background:white}button,input,select,textarea{font:inherit;color:inherit}button,label.file{display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;border:0;background:none;padding:0;font-weight:540;transition:background .16s,color .16s}button:disabled{opacity:.28;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,.file:focus-within{outline:2px solid #bb5b39;outline-offset:2px}svg{height:19px;width:19px;stroke:currentColor;stroke-width:1.7;fill:none;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
header,section,aside,nav,footer,div{min-width:0}p,h1,h2,h3{margin:0}h1{font-size:20px;letter-spacing:.3px}header{display:flex;align-items:center;justify-content:space-between;height:74px;padding:0 32px;border-bottom:1px solid var(--line)}.row{display:flex;align-items:center;gap:12px}.spread{justify-content:space-between}.logo{color:#fff;background:var(--rust);height:39px;width:39px;border-radius:13px;display:grid;place-items:center}.logo svg{width:28px;height:28px;fill:currentColor;stroke:none}.vr{height:20px;width:1px;background:var(--line);margin:0 6px}.sub,small{font-size:13px;color:var(--muted);line-height:1.65}.btn,.file{border:1px solid #dedcd4;border-radius:11px;padding:11px 16px;background:white;line-height:1.35}.main{background:var(--ink);color:white;border:1px solid var(--ink)}.btn:hover,.file:hover{background:#f4f1eb}.main:hover{background:#49463e}.icon{width:37px;height:37px;border-radius:10px}.icon:not(:disabled):hover,.strip button:hover{background:#1615110a}.primary{background:var(--rust);color:white;border-color:var(--rust)}.primary:hover{background:#a64220}#work{height:calc(100dvh - 74px);display:grid;grid-template-columns:minmax(0,1fr) clamp(390px,33vw,490px);min-height:630px}#stage{isolation:isolate;min-height:0}#view{position:absolute;inset:0;z-index:-1;outline:none}
.float{position:absolute;display:flex;align-items:center;border-radius:14px;border:1px solid #ffffffb8;background:#fffcf6e8;backdrop-filter:blur(10px);box-shadow:0 3px 13px #50381609,0 0 0 1px #52391b08}
#dogMenu{top:25px;left:28px;padding:6px 15px 6px 7px;gap:11px}#dogMenu img,.dogItem img{width:39px;height:39px;background:#ede6d9;border-radius:50%;object-fit:cover}#dogMenu svg{width:16px}#models{top:87px;left:28px;display:grid;padding:6px;z-index:2}.dogItem{padding:8px 16px 8px 8px;border-radius:11px;justify-content:flex-start}.dogItem:hover,.dogItem.on{background:#eee9df}#photoBtn{right:28px;top:25px;padding:13px 16px}.strip{gap:3px;padding:5px}.strip button{height:38px;min-width:38px;padding:0 11px;border-radius:9px;font-size:13px}.strip .active,.strip .active:hover{background:var(--ink);color:white}#angles{bottom:32px;left:50%;transform:translateX(-50%);white-space:nowrap}#zoom{flex-direction:column;right:28px;top:50%;transform:translateY(-50%)}#zoom button{padding:0}#zoom hr{border:0;border-top:1px solid #dedbd3;width:26px;margin:2px 0}
#hint{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);color:#7f776b;font-size:12px;white-space:nowrap;pointer-events:none;display:flex;gap:7px;align-items:center}#hint svg{width:16px}#angles .vr{background:#dedbd3}
#panel{display:flex;flex-direction:column;border-left:1px solid var(--line);min-height:0}nav{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid var(--line);padding:0 20px;gap:8px}nav button{padding:23px 0 19px;color:var(--muted);border-bottom:2px solid transparent;font-size:15px;white-space:nowrap}nav .active{color:var(--rust);border-color:var(--rust);font-weight:650}nav svg{width:17px}
#panes{overflow-y:auto;padding:25px 28px 16px;flex:1;scrollbar-width:thin;scrollbar-color:#dad6cf transparent}
.pane{display:grid;gap:22px}h2{font-size:22px;letter-spacing:.3px}h3,.label{font-size:14px;font-weight:630}.styleGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:13px}.style{background:#f6f5f2;border:1.5px solid transparent;border-radius:13px;display:grid;gap:2px;overflow:hidden;position:relative;padding:3px 0 11px;font-size:13px}.style img{width:100%;display:block}.style.active{border-color:var(--rust);color:var(--rust);background:#fcf4ed}.style.active:after{content:"✓";position:absolute;right:6px;top:6px;background:var(--rust);border-radius:100%;height:16px;width:16px;color:white;font-size:11px;line-height:16px}
.swatches{display:flex;gap:14px;margin-top:14px;flex-wrap:wrap}.swatches button{width:33px;height:33px;border-radius:50%;box-shadow:inset 0 0 0 1px #1010100c}.swatches .active{outline:1.7px solid var(--ink);outline-offset:3px}.swatches svg{color:white;width:16px}
.sep{border-top:1px solid var(--line);padding-top:22px}.range{display:grid;gap:10px}.range output{font-size:13px;color:#8f4026;background:#f9f0e9;border-radius:7px;padding:4px 10px}input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:5px;border-radius:4px;margin:9px 0;accent-color:var(--rust);cursor:pointer;padding:0;border:0;background:linear-gradient(to right,var(--rust) var(--p),#ebe8e2 var(--p))}input[type=range]::-webkit-slider-thumb{appearance:none;border:2px solid white;box-shadow:0 0 0 1px var(--rust),0 2px 5px #0001;width:16px;height:16px;border-radius:50%;background:var(--rust)}.legend{font-size:12px;color:var(--muted)}.muted{color:#736e63;font-size:13px;line-height:1.7}.textbtn{color:var(--rust);font-size:13px}.note{padding:13px 15px;line-height:1.65;background:var(--cream);border-radius:11px;font-size:13px;color:#70695e;white-space:pre-line}
footer{border-top:1px solid var(--line);padding:19px 28px 22px;display:flex;gap:11px}footer button{flex:1;min-height:48px}footer .primary{flex:1.8}input:not([type=range]):not([type=checkbox]):not([type=file]),select,textarea{appearance:none;min-width:0;border:1px solid #dedbd3;border-radius:10px;padding:11px 12px;width:100%;background:#fff;line-height:1.5}textarea{resize:vertical}label:not(.file){display:grid;gap:9px;font-size:14px}.file{position:relative;overflow:hidden}input[type=file]{opacity:0;position:absolute;inset:0;width:100%;height:100%;cursor:pointer}input[type=checkbox]{accent-color:var(--rust);width:17px;height:17px;margin:0;vertical-align:middle}
.twos,.threes{display:grid;gap:10px;grid-template-columns:repeat(2,1fr)}.threes{grid-template-columns:repeat(3,1fr)}.block{display:grid;gap:12px}.block>*{min-width:0}.seg{background:var(--cream);border-radius:11px;padding:4px;display:flex}.seg button{flex:1;color:#7a756e;font-size:13px;padding:9px 3px;border-radius:8px}.seg button.active{background:white;box-shadow:0 1px 4px #0001;color:var(--ink)}
dialog{padding:0;border:0;color:var(--ink);width:min(620px,95vw);max-height:90dvh;border-radius:20px;box-shadow:0 20px 80px #34261926}dialog::backdrop{background:#17140f66;backdrop-filter:blur(5px)}dialog:focus{outline:none}.sheet{padding:25px;display:grid;gap:18px}.sheet h2{font-size:20px}.sheet .btn{min-height:43px}#orderpic,#comparepic{width:100%;border-radius:13px;display:block;background:#f1eee9}#summary,#historyText{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.8}.line{font-size:13px;display:flex;align-items:center;gap:9px}
#toast,#loading{position:fixed;z-index:9;left:50%;bottom:28px;transform:translateX(-50%);padding:13px 21px;background:#26241ff2;color:white;box-shadow:0 5px 20px #0002;border-radius:12px;pointer-events:none;width:max-content;max-width:90vw;line-height:1.6}#loading{bottom:50%}#previewArt{max-width:100%;border-radius:8px;max-height:100px}#print{display:none}button.active:not(.style):not(.icon){font-weight:600}[hidden]{display:none!important}.archiveItem{display:flex;align-items:center;gap:13px;border-top:1px solid var(--line);padding:15px 0}.archiveItem img{width:93px;border-radius:10px}.archiveItem .block{flex:1;gap:4px}.archiveItem .btn{padding:6px 12px}
@media(max-height:820px) and (min-width:851px){#panes{padding:18px 26px}.pane{gap:16px}.sep{padding-top:15px}.range{gap:6px}.styleGrid{margin-top:8px}.style img{max-height:78px;object-fit:contain}footer{padding:13px 24px}nav button{padding:18px 0 16px}header{height:66px}#work{height:calc(100dvh - 66px)}}
@media(max-width:1050px){#angles button{padding:0 8px}#zoom{right:15px}header{padding:0 20px}.desk{display:none}}
@media(max-width:850px){#work{height:auto;display:block;min-height:0}#stage{height:clamp(340px,54dvh,560px)}#panel{border:0}header{height:62px;padding:0 15px}h1{font-size:17px}.logo{height:33px;width:33px}.logo svg{width:23px;height:23px}.row{gap:8px}header .btn{padding:9px;font-size:13px;border:0;gap:5px}header .main{color:var(--ink);background:white}.hideM{display:none}#panes{overflow-y:visible;padding:20px 19px 90px}.style img{max-height:100px;object-fit:contain}nav{padding:0 8px}nav button{padding:16px 0;font-size:14px}footer{position:fixed;z-index:4;left:0;right:0;bottom:0;background:#fffffff5;backdrop-filter:blur(12px);padding:10px 16px max(10px,env(safe-area-inset-bottom))}#dogMenu{top:12px;left:12px;padding:4px 9px 4px 4px;gap:7px;font-size:13px}#dogMenu img{width:30px;height:30px}#models{left:12px;top:58px}#photoBtn{right:12px;top:12px;padding:10px}#zoom{display:none}#angles{bottom:12px}.strip button{height:31px;min-width:28px}#hint{display:none}#toast{bottom:86px}.sheet{padding:18px}.pane{gap:20px}.swatches{gap:15px}.swatches button{width:30px;height:30px}}
@media(max-width:420px){#angles{gap:1px}#angles button{font-size:12px;padding:0 6px}#angles .vr{margin:0 3px}#angles svg{width:16px}.icon{width:28px}header .btn{padding:6px}#work nav svg{display:none}.logo+h1{font-size:16px}#stage{height:clamp(325px,49dvh,470px)}}
@media print{body>*:not(#print){display:none!important}body:has(dialog[open]){overflow:visible!important}dialog::backdrop{display:none}#print{display:block;white-space:pre-wrap;line-height:1.7;overflow-wrap:anywhere}#print img{display:block;width:94%;margin:0 0 12px}}
#matchBtn{left:162px;top:29px;padding:13px 14px}#animalShot{max-height:220px;width:100%;object-fit:contain;background:var(--cream);border-radius:12px}.btn:disabled{pointer-events:none}.matchPick{display:flex;gap:8px}.matchPick button{flex:1;display:grid;gap:6px;padding:11px 5px;border:1px solid var(--line);border-radius:12px}.matchPick .active{border-color:var(--rust);color:var(--rust);background:#fcf4ed}.matchPick img{width:72px;height:72px;object-fit:contain}#dogMenu{min-width:123px}#models{z-index:5}#photoBtn{top:29px}#hint{bottom:92px}
@media(max-width:850px){#matchBtn{top:12px;left:125px;font-size:12px;height:40px;padding:0 10px}#matchBtn svg{width:16px}#dogMenu{min-width:105px}#photoBtn{top:12px;font-size:12px;height:40px;padding:0 9px}#angles button{min-width:26px}#hint{display:none}}
@media(max-width:360px){#matchBtn svg,#photoBtn svg{display:none}.swatches{gap:11px}}
nav{grid-template-columns:repeat(4,1fr);padding:0 15px;gap:3px}
 .chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}.chips button{padding:8px 12px;border-radius:9px;color:#605a50;background:#f6f5f2;border:1px solid transparent;font-size:13px}
 .chips button.active{background:#fcf3ec;color:var(--rust);border-color:#d9a389}
 #zones button{font-size:12px}.swatches{margin:0;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;justify-items:center}.swatches button{width:85%;height:28px;border-radius:8px}.styleGrid{margin-top:0;gap:7px}.style{padding:1px 0 7px;font-size:12px}.style img{height:73px;object-fit:contain}
 .wheel,#picker{display:flex;align-items:center;gap:8px;font-size:12px;color:#736456;cursor:pointer}input[type=color]{padding:0!important;border-radius:7px!important;cursor:pointer;height:27px;width:39px!important}input[type=color]::-webkit-color-swatch-wrapper{padding:0}input[type=color]::-webkit-color-swatch{border:none;border-radius:6px}
 .block{gap:10px}.pane{gap:19px}#panes{padding:19px 23px 20px}.range{gap:2px}.range .legend{display:none}.range output{font-variant-numeric:tabular-nums}.range span,.range output{font-size:13px}.range output{padding:3px 7px}
 .range{margin:1px 0}.sep{padding-top:16px}details summary{cursor:pointer;color:#86503b;font-weight:550}details[open] summary{margin-bottom:12px}#wear .chips{margin:0}#wear .chips button{padding:10px 13px}
 @media(max-width:850px){#panes{padding:18px 16px 105px}.style img{height:58px}.chips button{padding:7px 9px}.chips{gap:6px}.swatches button{height:30px}#work nav svg{display:inline-block}#work nav{padding:0 8px}.styleGrid{gap:6px}}
 @media(max-width:390px){#work nav button{gap:4px}#work nav svg{width:14px}}
 #dogMenu{width:130px;gap:7px;padding-right:8px;white-space:nowrap}#matchBtn{left:168px}#dogMenu b{font-size:13px}#panes .wheel,#panes #picker{display:flex;flex-direction:row}.style img{max-height:70px}#stage:fullscreen{height:100vh;width:100vw}
 @media(max-width:850px){#dogMenu{width:102px;gap:4px}#matchBtn{left:125px}.style img{max-height:53px}}
 #liveBtn{top:29px;left:308px;padding:13px 15px}#modal.liveBox{width:min(860px,94vw)}#liveCanvas{width:100%;max-height:50vh;object-fit:contain;touch-action:none;cursor:crosshair;display:block;border-radius:15px}#cameraBox{position:relative;background:#efece4;border-radius:15px;overflow:hidden}#liveInfo{font-size:13px;color:#745d45;line-height:1.6}
#dotSwitch{gap:5px}#camTools{flex-wrap:wrap}#camTools .btn{padding:8px 10px}#liveKnobs label{font-size:13px}#liveKnobs input{margin:5px 0}
@media(max-width:850px){#liveBtn{top:12px;left:242px;height:40px;padding:0 10px;font-size:12px}#photoBtn{top:auto;bottom:67px;right:10px;width:40px;font-size:0;gap:0}#liveKnobs{grid-template-columns:1fr 1fr}#matchBtn{left:124px}#liveBtn{left:239px}}
@media(max-width:360px){#liveBtn{left:213px}#liveBtn svg{display:none}#photoBtn svg{display:block}}
@media(min-width:851px) and (max-width:1000px){#photoBtn{font-size:0;gap:0;right:13px}#dogMenu{left:12px}#matchBtn{left:150px}#liveBtn{left:286px}}
#looksBtn{bottom:32px;left:25px;padding:14px 18px}#looksGrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.suit{display:grid;gap:3px;overflow:hidden;border-radius:13px;background:#f6f4ef;padding:0 0 13px;font-weight:620;border:1px solid #f2eee8}.suit:hover{border-color:var(--rust)}.suit img{width:100%;height:auto;display:block}
 #liveKnobs{grid-template-columns:repeat(4,1fr)}#stage .float{white-space:nowrap}
 @media(max-width:1250px){#looksBtn{bottom:108px;padding:11px}}@media(max-width:850px){#looksBtn{bottom:67px;left:10px;font-size:12px;padding:10px}#liveKnobs{grid-template-columns:1fr 1fr}}
 @media(min-width:851px) and (max-width:980px){#liveBtn{left:267px;padding:13px 9px}#matchBtn{padding:13px 9px}#photoBtn{padding:13px 9px}}
 #looksGrid .suit img{height:min(20vh,205px);object-fit:contain;background:#efeae2}#looksGrid .suit{padding-bottom:9px}#liveBtn{font-weight:600}
@media(max-width:850px){#looksGrid .suit img{height:auto}#looksGrid .suit{font-size:12px}.row .logo{height:30px;width:30px}#work nav svg{width:15px}.swatches button{width:90%}.sheet .twos{grid-template-columns:repeat(2,minmax(0,1fr))}.sheet .btn{padding:10px 8px}}
@media(max-width:360px){header{padding:0 8px}header .row{gap:4px}#dogMenu{left:6px}#matchBtn{left:116px}#liveBtn{left:213px}}
.joyLink{background:#fff4ec;border-color:#f4d2bf;color:#ac4121}.joyLink:hover{background:#fbebde}
@media(max-width:850px){header .joyLink{background:#fff2e9;font-size:12px;padding:8px;color:#ab4022}header .joyLink svg{height:16px;width:16px}header #orders,header #export{font-size:0;gap:0;padding:4px 6px}header #orders svg,header #export svg{width:20px;height:20px}}@media(max-width:360px){header .joyLink svg{display:none}header #orders,header #export{padding:4px 2px}}
#rawGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.realOption{position:relative;border:1px solid #e5e0d7;overflow:hidden;border-radius:10px;height:66px}.realOption img{width:100%;height:100%;object-fit:cover}.realOption b{position:absolute;color:white;background:linear-gradient(0deg,#111b,#1110);padding:15px 3px 4px;bottom:0;width:100%;font-size:12px}.realOption.active{outline:2px solid #b44c24;outline-offset:1px}
#detailStrip{bottom:96px;left:50%;transform:translateX(-50%);background:#fffcf3b8;gap:0;padding:2px 6px;border-radius:24px;white-space:nowrap}
#detailStrip button{font-size:12px;padding:0 12px;height:26px;border-radius:24px;color:#544634}
.refItem{display:grid;grid-template-columns:133px 1fr auto;gap:13px;align-items:center}.refItem img{width:100%;height:111px;border-radius:10px;object-fit:contain;background:#f3eee7}.refItem p.small{font-size:12px}
@media(max-width:1240px){#looksBtn{bottom:147px}}@media(max-width:850px){#looksBtn{bottom:66px;width:42px;gap:0;font-size:0;padding:10px}#detailStrip{bottom:70px}#detailStrip button{padding:0 8px}#detailStrip{background:#fffdfa9e}.refItem{grid-template-columns:92px 1fr auto;gap:7px}.refItem img{height:92px}.refItem .btn{padding:6px}.refItem .small{font-size:11px}}
 @media(max-width:850px){#stage{height:clamp(375px,55dvh,580px)}#view{top:-12px}#angles{bottom:8px}#detailStrip{bottom:54px}#detailStrip button{font-size:11px;padding:0 6px;height:23px}.styleGrid{gap:6px}.realOption{height:57px}#looksBtn,#photoBtn{bottom:49px}#kinds button{font-size:12px;padding:7px 9px}}
@media(max-width:1100px){#kinds{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}#kinds button{font-size:12px;padding-inline:2px}}
#detailStrip button:hover,#detailStrip button:focus-visible{color:var(--rust)}
.sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sub,small,nav button,.seg button,.legend,.muted{color:#605f58}
#panel label.confirmRow,.sheet label.confirmRow,label.confirmRow{display:flex;gap:10px;align-items:center;cursor:pointer;line-height:1.6;font-weight:500;min-height:28px}
.confirmRow input{flex:none}.invalid,[aria-invalid="true"]{color:#8a331c!important;border-color:#b34724!important}
.notice{border-radius:10px;padding:10px 13px;font-size:13px;background:#f7efe5;color:#834426}
#summary,#historyText{overflow-wrap:anywhere}
#list{display:grid;gap:8px}.archiveItem{gap:9px}.archiveItem b{overflow-wrap:anywhere}
#contents .textbtn{min-height:28px;padding:0 3px}#contents .row{flex-wrap:wrap}.sheet .twos{grid-template-columns:repeat(2,minmax(0,1fr))}
#panel .block,.range{min-width:0}nav button{min-height:43px}.btn{white-space:nowrap}footer button{padding:11px 10px}
#stage [aria-pressed=true]:not(.icon){color:#fff;background:var(--ink)}
#panes{scroll-padding-block:14px}#panel nav{flex-shrink:0}#panel footer{flex-shrink:0}
#stage #zoom{z-index:2}
#colorIn,#bootColor,#tieColor,#hatColor{min-width:38px}
label.file{position:relative;isolation:isolate}
@media(min-width:981px) and (max-width:1060px){#dogMenu{left:14px}#matchBtn{left:147px}#liveBtn{left:293px}#photoBtn{right:16px}}
#work [aria-invalid=true]:focus-visible{outline-color:#a74021}
#platePrint{display:none}
#loading{max-width:min(530px,90vw);text-align:center}
dialog{overscroll-behavior:contain}
#toast{pointer-events:none}
@media (max-width:850px) and (min-height:520px){
 #work{height:calc(100dvh - 62px);min-height:0;display:grid;grid-template-columns:100%;grid-template-rows:clamp(240px,43dvh,510px) minmax(0,1fr)}
 #stage{height:100%}#view{height:100%;top:0}#panel{min-height:0}#panes{padding:16px 17px 24px;overflow-y:auto;overscroll-behavior:contain}
 #panel footer{position:static;background:white;padding:10px 15px max(10px,env(safe-area-inset-bottom));gap:9px}
 #panel nav button{padding:12px 2px 10px}
 footer button{min-height:44px}
 #detailStrip{left:auto;right:8px;top:61px;bottom:auto;transform:none;flex-direction:column;padding:4px 2px;border-radius:15px}#detailStrip button{height:30px;padding:0 6px}
 #photoBtn{bottom:55px;right:8px}
 #looksBtn{bottom:55px;left:9px}
 #angles{bottom:8px;max-width:calc(100% - 14px)}
 #orders,#export{font-size:0;min-height:35px;min-width:30px}#panel .btn{padding-inline:8px}
}
@media(max-height:705px) and (max-width:850px){
 #detailStrip{top:48px;padding:3px 1px}#detailStrip button{height:24px;font-size:10px}
 #dogMenu,#matchBtn,#liveBtn{top:6px}
 #photoBtn,#looksBtn{height:30px;width:32px;bottom:48px;padding:5px}
 #panel footer{padding:7px 10px;gap:6px}#panel .btn{font-size:13px}#panes{padding-top:11px}
 #panel nav button{padding-top:8px;padding-bottom:8px}
}
@media(max-height:519px) and (max-width:850px){
 #work{display:grid;grid-template-columns:1fr;grid-template-rows:auto auto}#stage{min-height:350px}
 #panel footer{position:static}#panes{padding-bottom:20px}#panel nav{position:sticky;top:0;z-index:2;background:#fff}
}
@media(min-width:640px) and (max-width:850px) and (orientation:landscape) and (max-height:650px){
 #work{display:grid;grid-template-columns:minmax(300px,1fr) minmax(300px,46%);grid-template-rows:1fr;min-height:410px;height:calc(100dvh - 62px)}
 #stage{height:100%}#panes{overflow:auto;padding:12px 14px 24px}#panel footer{position:static}#matchBtn,#dogMenu,#liveBtn{padding:7px;top:8px}
 #matchBtn{left:116px}#liveBtn{left:210px}#matchBtn svg,#liveBtn svg{display:none}#panel .btn{font-size:12px}#panel nav button{gap:3px;font-size:13px}
}
@media(max-width:420px){.archiveItem img{width:61px}.archiveItem{align-items:flex-start}.archiveItem .row{gap:4px}#contents .textbtn{font-size:12px}.archiveItem .btn{padding:7px 8px}.sheet{padding:15px}.sheet .twos{gap:8px}}
@media(max-width:355px){.sheet .twos{grid-template-columns:1fr} #detailStrip button{padding:0 5px}#panel .swatches{gap:9px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media print{#print img{width:auto;max-width:100%;max-height:38vh;object-fit:contain}#print{font-size:12px;white-space:pre-wrap}}
@media(max-height:640px) and (max-width:639px) and (min-height:520px){
 #work{grid-template-rows:clamp(265px,45dvh,290px) minmax(0,1fr)}
 #detailStrip{top:51px}#detailStrip button{height:23px;min-width:30px}
 #photoBtn,#looksBtn{bottom:54px}#view{top:-4px}
}
@media(min-width:851px) and (max-height:695px){
 #work{height:calc(100dvh - 66px);min-height:430px}
 #detailStrip{bottom:65px}#angles{bottom:10px}
 #looksBtn{bottom:110px;left:10px;font-size:0;gap:0}
 #stage #zoom{right:9px}
 #panes{padding-top:13px}
}
@media(min-width:851px) and (max-width:1030px){
 #dogMenu{left:12px;min-width:auto;width:115px}
 #matchBtn{left:140px}
 #liveBtn{left:270px}
 #photoBtn{right:13px;padding-inline:12px}
}
@media only screen and (max-width:850px) and (min-height:520px){
 #panel nav button{min-width:0}#panel footer .btn{min-width:0;white-space:nowrap}
 #panes{scroll-padding-bottom:16px}
}
#panel .archiveItem button[disabled],button[disabled]{pointer-events:none}
#modal .sheet{overflow-wrap:anywhere}
#liveCanvas{max-width:100%;height:auto}
#loading .bootActions{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:14px}
#loading .bootActions button,#loading .bootActions a{background:#fff;color:#252723;padding:8px 14px;border-radius:10px;text-decoration:none;font-weight:550}
#loading:has(.bootActions:not([hidden])){pointer-events:auto;line-height:1.6;min-width:min(94vw,340px);padding:18px}
#loading[hidden]{display:none}
#loading .bootActions[hidden]{display:none}
@media(max-width:850px){.sheet .archiveItem .btn{min-width:54px}}
</style><body><meta name="engine" content="offline">
<header inert><div class="row"><span class="logo"><svg viewBox="0 0 32 32"><ellipse cx="5" cy="13" rx="3" ry="4.6" transform="rotate(-20 5 13)"/><ellipse cx="12" cy="7" rx="3.3" ry="4.9"/><ellipse cx="21" cy="7" rx="3.3" ry="4.9"/><ellipse cx="27.5" cy="13" rx="3" ry="4.6" transform="rotate(20 27 13)"/><path d="M5 24Q16 2 27 24Q30 32 16 28Q3 32 5 24Z"/></svg></span><h1>宠物试衣间</h1><div class="desk vr"></div><span class="desk sub">3D 服装定制</span></div>
<div class="row"><button data-i="undo" class="icon hideM" id="undo" aria-label="撤销"></button><button data-i="redo" class="icon hideM" id="redo" aria-label="重做"></button><span class="hideM vr"></span><button class="btn joyLink" id="openMirror" aria-label="AI 试衣镜"><svg viewBox="0 0 24 24"><path d="M9 3Q10 11 17 12Q10 13 9 21Q8 13 1 12Q8 11 9 3ZM19 2v6m-3-3h6m-3 11v6m-3-3h6"/></svg>AI 试衣镜</button><button id="orders" aria-label="我的方案" data-i="folder" class="btn">我的方案</button><button class="btn main" data-i="cube" id="export" aria-label="导出模型">导出<span class="hideM">模型</span></button></div></header>
<main id="work" inert><section id="stage">
<button id="dogMenu" aria-expanded="false" aria-controls="models" class="float"><img id="face" alt=""><b id="dogName">柴犬</b><span data-i="down"></span></button><div class="float" id="models" hidden></div>
<button class="float" id="matchBtn" aria-label="照片选犬模" data-i="art">照片选犬模</button><button id="liveBtn" aria-label="实拍试穿" class="float" data-i="camera">实拍试穿</button><button class="float" id="photoBtn" aria-label="保存图片" data-i="download">保存图片</button>
<div id="zoom" class="strip float"><button id="macro" data-i="macro" aria-label="面料特写"></button><button data-i="plus" id="plus" aria-label="放大"></button><button data-i="minus" id="minus" aria-label="缩小"></button><hr><button data-i="expand" aria-label="全屏" id="fullscreen"></button></div>
<button id="looksBtn" aria-label="整套搭配" class="float" data-i="shirt">整套搭配</button><div id="detailStrip" class="float strip"><button data-part="head">面部</button><button data-part="hat">帽饰</button><button data-part="weave">织纹</button><button data-part="detail">缝线</button><button data-part="all">复位</button></div>
<div class="float strip" id="angles"><button id="spin" data-i="spin" aria-label="自动环绕"></button><i class="vr"></i><button class="active" data-view="0">立体</button><button data-view="1">侧面</button><button data-view="2">正面</button><button data-view="3">俯视</button><button data-view="4">背面</button><i class="vr"></i><button id="bare" aria-label="脱下衣服" data-i="eye"></button></div></section>
<aside id="panel"><h2 class="sr">服装、配饰与量体设置</h2>
<nav><button class="active" data-i="shirt">衣服</button><button data-i="cap">配饰</button><button data-i="art">图案</button><button data-i="ruler">量体</button></nav>
<div id="panes">
<div class="pane">
<div><div class="row spread"><h3>服装品类</h3><button class="textbtn" id="resetLook" data-i="reset">重置</button></div><div class="chips" id="kinds"></div></div><div class="block" id="fabricBox"><div class="row spread"><h3>面料与花型</h3><button id="showRef" class="textbtn" data-i="art">实物参考</button></div><div class="styleGrid" id="look"></div><div id="rawGrid"></div></div>
<div class="block" id="zoneBox"><div class="row spread"><h3>分区换色</h3><label id="picker"><input type="color" id="colorIn" aria-label="自定义颜色"><span id="colorText"></span></label></div><div id="zones" class="seg"></div><div class="swatches" id="pal"></div></div>
<div class="sep block" id="shapeBox"><div class="row spread"><h3>版型调整</h3><span class="sub">实时预览</span></div><div id="sliders" class="block"></div><details open><summary>领边、腿孔与下摆</summary><div id="ext" class="block"></div></details><h3>衣身细节</h3><div id="ornament" class="seg"></div></div>
<button class="btn" id="uploadButton" data-i="upload">使用自己的服装图</button>
<p class="sub">标准犬模展示版型和外观。实际尺码请结合量体数据与商家尺码表确认。</p>
</div>
<div class="pane" hidden id="wear">
 <div class="block"><div class="row spread"><h3>帽子</h3><label class="wheel">帽色<input type="color" id="hatColor"></label></div><div class="chips" id="hats"></div><div class="block" id="hatAdjust"></div></div>
 <div class="block sep"><div class="row spread"><h3>颈部配饰</h3><label class="wheel">颈饰颜色<input type="color" id="tieColor"></label></div><div class="chips" id="ties"></div></div>
 <div class="block sep"><div class="row spread"><h3>四足配饰</h3><label class="wheel">鞋袜颜色<input type="color" id="bootColor"></label></div><div class="chips" id="shoes"></div></div>
 <button class="btn" id="removeAll">取下所有配饰</button>
 </div><div class="pane" hidden>
<div class="block"><h3>名字刺绣</h3><input id="letters" aria-label="名字刺绣" maxlength="10" placeholder="输入名字，最多 10 个字符"><div id="fontR"></div><div class="seg" id="position"><button class="active">左右两侧</button><button>背部中央</button></div></div>
<div class="block sep"><h3>商品图与印花</h3><label class="file" data-i="upload">上传商品图或图案<input id="art" type="file" accept="image/png,image/webp,image/jpeg"></label>
<div class="seg" id="pattern"><button>背片平铺图</button><button>局部印花</button><button>连续纹样</button></div>
<p id="patternNote" class="muted"></p>
<div class="block" id="artBox" hidden><div class="row spread"><img id="previewArt" alt="上传的图案"><button id="clearArt" class="textbtn">移除图片</button></div><div id="artScale" class="block"></div><label class="confirmRow"><input type="checkbox" id="tint">用主纹颜色重染，保留原图明暗</label><button class="btn" id="cutOut">去除图片背景</button></div>
</div><p class="note">图片会贴合当前三维背心。领口、袖窿和衣摆沿用当前版型。建议上传已裁好、领口朝上的透明底背片图。</p></div>
<div class="pane" hidden>
<div class="block"><h3>宠物净体尺寸（cm）</h3><div class="threes"><label>胸围<input type="number" min="1" max="200" step="0.1" id="chest" placeholder="必填"></label><label>背长<input type="number" min="1" max="200" step="0.1" id="back" placeholder="必填"></label><label>颈围<input type="number" min="1" max="200" step="0.1" id="girth" placeholder="选填"></label></div>
<details><summary>如何测量？</summary><p class="muted">宠物自然站立，量取前腿后方胸部最宽处的周长，沿背线从颈后量至尾根。颈围量衣领所在位置。记录净体数据，按商家量法复核。</p></details></div>
<div class="block sep"><h3>商家尺码核对</h3><select id="sizeMode" aria-label="尺码表来源"><option>没有净体表，交由版师核尺</option><option>输入商家净体范围表</option><option>参考腊肠犬毛衣公开表</option></select><div id="custom" hidden><label>每行填写尺码、胸围下限、上限、背长下限、上限，以逗号分隔<textarea rows="3" id="chart" maxlength="50000" placeholder="例如 M，43，50，36，40"></textarea></label></div><div id="fit" class="note"></div></div>
<div class="block sep"><label>改版要求<textarea rows="3" id="req" maxlength="4000" placeholder="如衣摆比上次的蓝色背心短一点，领口宽松些"></textarea></label><div class="muted" id="questions"></div><button class="btn" id="infer">按关键词调整三维版型</button></div>
</div>
</div>
<footer><button id="save" class="btn" data-i="bookmark">保存方案</button><button id="sheetBtn" class="btn primary">生成定制单<span data-i="right"></span></button></footer>
</aside></main><div id="toast" role="status" hidden></div><div role="status" id="loading"><span id="bootHint">正在载入三维犬模…</span><div class="bootActions" hidden><button type="button" id="reloadStudio">重新载入</button><a id="noWebGL" href="AI宠物试衣镜.html">打开 AI 试衣镜</a></div></div>
<script>
(function(){
 let status=document.getElementById('loading'),hint=document.getElementById('bootHint');
 function problem(msg){
  status.hidden=false;hint.textContent=msg;status.querySelector('.bootActions').hidden=false;
  document.querySelector('header').inert=true;
  document.getElementById('work').inert=true
 }
 document.getElementById('reloadStudio').onclick=()=>location.reload();
 if(location.protocol.startsWith('http'))document.getElementById('noWebGL').href='/mirror';
 window.bootProblem=problem;
 window.addEventListener('error',()=>{if(!window.ready)problem('三维视图暂时不可用。请启用浏览器硬件加速，或直接使用 AI 试衣镜。')})
})();
</script>
<dialog id="modal" aria-labelledby="modalTitle"><div class="sheet"><div class="row spread"><h2 id="modalTitle"></h2><button class="icon" data-i="x" id="close" aria-label="关闭"></button></div><div id="contents" class="block"></div></div></dialog><div id="print"></div>
