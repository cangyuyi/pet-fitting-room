'use strict';
const $=id=>document.getElementById(id),all=sel=>[...document.querySelectorAll(sel)],put=(id,t)=>$(id).textContent=t,show=(id,yes=true)=>$(id).hidden=!yes,click=(id,fn)=>$(id).onclick=fn;
const icons={
 box:'M12 2L21 7v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',spark:'M9 3C9.5 9 11 11 17 12C11 13 9.5 15 9 21C8.5 15 7 13 1 12C7 11 8.5 9 9 3ZM19 2v6m-3-3h6m-3 11v6m-3-3h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.2 2.75Q12 12.4 12 14M12 17v.2',
 settings:'M3 6h11m4 0h3M3 12h4m4 0h10M3 18h9m4 0h5M18 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 contrast:'M9 4H5Q3 4 3 6v12q0 2 2 2h4M15 4h4q2 0 2 2v12q0 2-2 2h-4M12 2v20',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 flip:'M12 3v18M3 18h6V6L3 18ZM21 18h-6V6L21 18Z',drag:'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M3 15v6h6',contract:'M9 3v6H3M15 3v6h6M15 21v-6h6M9 21v-6H3',
 play:'M6 4l13 8-13 8Z',pause:'M6 4h4v16H6ZM14 4h4v16h-4Z',stop:'M5 5h14v14H5Z',download:'M12 3v12M6 10l6 6 6-6M4 15v6h16v-6',arrowUp:'M5 19L19 5M6 5h13v13',
 upload:'M12 16V3M6 9l6-6 6 6M4 15v6h16v-6',video:'M3 6h12v12H3ZM15 10l6-3v10l-6-3',plus:'M4 12h16M12 4v16',eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 swap:'M4 8h16l-4-4M20 16H4l4 4',close:'M5 5l14 14M5 19L19 5',zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M6 10h8m-4-4v8',reset:'M4 4v6h6M4 10a8 8 0 1 1 1 7'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'}
function action(id,name,label=''){let node=$(id);node.innerHTML=icon(name);if(label)node.append(document.createTextNode(label))}
all('[data-icon]').forEach(node=>{node.insertAdjacentHTML('afterbegin',icon(node.dataset.icon));if(node.ariaLabel)node.title=node.ariaLabel});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function surface(w=840,h=480){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function blobOf(c,q=.9,type='image/jpeg'){return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('图像编码失败')),type,q))}
function download(file,blob){
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=file;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function decodeAsset(key,mime='video/mp4'){
 let code=$(key).textContent.trim(),raw=atob(code),bin=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i);
 return new Blob([bin],{type:mime})
}
function asImage(url){return new Promise((ok,fail)=>{const img=new Image();img.onload=()=>ok(img);img.onerror=()=>fail(Error('图片无法读取，请使用 JPG 或 PNG。'));img.src=url})}
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
function waitMedia(el,event,ms=7000){
 return new Promise((ok,fail)=>{
  const t=setTimeout(bad,ms);
  function clear(){clearTimeout(t);el.removeEventListener(event,yes);el.removeEventListener('error',bad)}
  function yes(){clear();ok()}function bad(){clear();fail(Error('当前视频无法读取，请更换为 MP4 或 WebM。'))}
  el.addEventListener(event,yes);el.addEventListener('error',bad)
 })
}
async function seek(v,t){
 let s=clamp(t,0,Math.max(0,v.duration-.025));
 if(v.readyState>=2&&Math.abs(s-v.currentTime)<.003&&!v.seeking)return;
 const w=waitMedia(v,'seeked',5500);v.currentTime=s;await w
}
function notice(str,msec=3200){
 let el=$('sheet').open?$('modalNote'):$('toast');if(!el)el=$('toast');
 el.textContent=str;el.hidden=false;clearTimeout(notice.id);notice.id=setTimeout(()=>el.hidden=true,msec)
}
const canvas=$('screenCanvas'),ctx=canvas.getContext('2d',{alpha:false}),clip=$('src'),movie=$('replay'),modal=$('sheet');
const nativeKey=document.querySelector('[name=engine]').content,nativeEnabled=nativeKey!=='offline'&&location.protocol.startsWith('http');
const assets=JSON.parse($('wardrobeData').textContent);
const catalog=[
 {name:'学院条纹',color:'松柏绿',cut:'无袖针织背心',en:'a sleeveless forest-green pet vest with ivory ribbing and groups of thin tan and cream stripes',ref:assets.green},
 {name:'初雪针织',color:'石榴红',cut:'雪花针织衫',en:'a bright red knitted pet sweater with white snowflakes and a cream ribbed collar',ref:assets.ref0},
 {name:'山野散步',color:'蜂蜜黄',cut:'菱格绗缝背心',en:'a mustard-yellow quilted pet vest with a diamond stitch pattern and dark brown piping',ref:assets.ref2},
 {name:'小镇格纹',color:'藏青蓝',cut:'英伦格纹上衣',en:'a navy and cream tartan pet vest with fine brick red plaid stripes and dark blue binding',ref:assets.ref3},
 {name:'雏菊花园',color:'雾紫色',cut:'花朵短衫',en:'a lilac sleeveless pet shirt patterned with small ivory daisies with peach centers',ref:assets.ref4},
 {name:'暖棕日常',color:'燕麦色',cut:'灯芯绒马甲',en:'a beige corduroy vest with chestnut brown trim and a soft texture',ref:assets.ref5}
];
const actual=assets.real;
const originLink=n=>'https://commons.wikimedia.org/wiki/File:'+n;
for(const [name,color,cut,en,code,src,credit,license,hue,ref] of actual.catalog)catalog.push({name,color,cut,en,code,src:originLink(src),credit,license,hue,ref});
let photoExample=null,lastCameraFrame=null;
const demos={
 beagle:{name:'比格犬实拍',item:3,animal:'dog',frames:9,stamp:'比格犬 · 照片试穿',same:true,caption:'公开实拍照 + 格纹参考图 · 本机分离宠物 · 首帧预览'},
 cat:{name:'黑猫实拍',item:0,animal:'cat',frames:105,stamp:'黑猫 · 参考图试穿',same:true,caption:'实拍原片 + 背心参考图 · 105 帧 · 12 帧/秒回放'},
 dog:{name:'柴犬犬模',item:1,animal:'dog',frames:64,stamp:'柴犬 · 文字换装',same:false,caption:'3D 犬模 + 文字指令 · 64 帧 · 12 帧/秒回放'}
};
for(let r of actual.runs){
 let variant=['D46','D27'].includes(r.video)?'dog':'cat';
 demos[r.name]={name:r.headline,item:r.refid,frames:r.n,animal:variant,stamp:r.headline,same:true,caption:r.obs,run:r}
}
const state={source:'cat',animal:'cat',view:'edited',status:'demo',chosen:0,useRef:true,special:null,ratio:.5,flip:false,sourceLabel:'黑猫实拍',protect:false,face:'environment',auto:false};
let busy=false,outputLive=false,archive=[],showing=0,autoPlay=false,still=null,stream=null,sourceURL=null,baseMovieURL=null,playerKey=0,link=null,referenceReady=false,exporting=false,closing=false;
let cleanSource=null,cleanResult=null,stagedPreview=null,modeTimer,lastDraw=0,lastFrame=null,startTime=0,frameTimeout=0,streamInfo=null;
let config={server:PUBLIC_JOY,profile:'480',rate:12,kind:'public'};
const selection=()=>state.special||catalog[state.chosen];
let portrait=false;
function orient(){
 const x=frameSource();
 let hue=!isExample()&&x&&(x.videoHeight||x.height)>(x.videoWidth||x.width);
 if(isActive()&&link.dim)hue=link.dim[1]>link.dim[0];
 portrait=!!hue;
 const w=portrait?720:1260,h=portrait?1260:720;
 const resized=canvas.width!==w;
 if(resized){bounds=null;canvas.width=w;canvas.height=h}
 $('viewer').classList.toggle('vertical',portrait);
 $('maskView').width=portrait?240:420;$('maskView').height=portrait?420:240;
 formatLabel();if(resized)requestAnimationFrame(()=>{if(footageReady())draw()})
}
function dimensions(hi=false){
 let dims=hi?[1248,720]:[840,480];return portrait?dims.reverse():dims
}
function formatLabel(){put('format',dimensions(config.profile==='720').join(' × '))}
function outputCanvas(high=false){return high?surface(canvas.width,canvas.height):surface(...dimensions())}
const isExample=()=>Boolean(demos[state.source]);
const isVideo=()=>state.source==='file'&&!still;
const getPlayer=()=>isExample()?movie:clip;
const frameSource=()=>still||(isExample()?movie:state.source==='camera'&&!stream&&lastCameraFrame?lastCameraFrame:clip);
const isActive=()=>!!link&&!link.finished;
const footageReady=()=>!!still||!!lastCameraFrame&&state.source==='camera'&&!stream||frameSource()?.readyState>=2;
const fb=()=>state.status==='demo'||state.status==='returned';
const sampleUrls={};
function mark(what,t){$('indicator').dataset.state=what;put('tagText',t)}
function note(str,bad=false){put('explanation',str);$('explanation').classList.toggle('warning',bad)}
function report(text){put('playMeaning',text)}
function screenAlert(txt,sec=2600){let n=$('onImage');clearTimeout(modeTimer);n.hidden=false;n.textContent=txt;modeTimer=setTimeout(()=>n.hidden=true,sec)}
let onSheetDone=null;
function finishSheet(){const handler=onSheetDone;onSheetDone=null;handler?.()}
function closeSheet(){modal.close();finishSheet()}
modal.addEventListener('close',()=>{if(!modal.open)finishSheet()});
function showSheet(title,html){
 put('sheetTitle',title);$('sheetContent').innerHTML=html+'<p class="notice" id="modalNote" hidden></p>';
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
click('dismiss',()=>closeSheet());modal.onclick=e=>{if(e.target===modal)closeSheet()};
function showBusy(title='',more=''){show('busy',!!title);put('busyMain',title);put('busySub',more)}
function scaledCopy(img,w=840,h=480,half=false){
 let sc=surface(w,h),g=sc.getContext('2d'),a=img.videoWidth||img.width,b=img.videoHeight||img.height;
 if(!a||!b)throw Error('请先提供能正常显示的画面。');
 if(half)a/=2;
 let z=Math.min(w/a,h/b);
 g.fillStyle='#e7e5df';g.fillRect(0,0,w,h);
 g.drawImage(img,0,0,a,b,(w-z*a)/2,(h-z*b)/2,z*a,z*b);return sc
}
function sourceFrame(w,h){return scaledCopy(frameSource(),w,h,isExample()&&!still)}
function paint(g,el,after,side,w,h,flip){
 if(!el)return;
 let a=el.videoWidth||el.width,b=el.videoHeight||el.height;
 if(!a||!b)return;
 let sx=0;if(el===movie){a=a/2;if(after)sx=a}
 let scale=Math.min(w/a,h/b);g.save();
 if(side!=='all'){g.beginPath();let k=state.ratio*w;if(side==='right')g.rect(k,0,w-k,h);else g.rect(0,0,k,h);g.clip()}
 if(flip){g.translate(w,0);g.scale(-1,1)}
 g.drawImage(el,sx,0,a,b,(w-a*scale)/2,(h-b*scale)/2,a*scale,b*scale);g.restore()
}
function pair(){
 if(state.status==='demo')return state.source==='beagle'?[still,photoExample]:[movie,movie];
 if(fb()&&cleanResult&&cleanSource)return [cleanSource,cleanResult];
 return [frameSource(),null]
}
function compose(c,left,right,view=state.view,markAI=false){
 let g=c===canvas?ctx:c.getContext('2d'),w=c.width,h=c.height;
 if(view!=='plain'&&right&&retention.enabled){
 let saved=restoreCoat(left,right,right===movie,retention.angle);
 right=saved;
 if(c===canvas&&retention.frames%4===1)put('protectInfo',retention.support<.006||retention.support>.62?'主色证据不足，暂显示模型输出':'本机按衣色合成，未覆盖原结果');
 }
 g.fillStyle='#242520';g.fillRect(0,0,w,h);
 if(!right||view==='plain')paint(g,left,false,'all',w,h,state.flip);
 else if(view==='edited')paint(g,right,true,'all',w,h,state.flip);
 else{paint(g,left,false,'all',w,h,state.flip);paint(g,right,true,'right',w,h,state.flip);if(c!==canvas){g.fillStyle='white';g.fillRect(w*state.ratio-1,0,2,h)}}
 if(markAI&&right&&view!=='plain'){g.save();g.font='500 '+Math.round(Math.min(w,h)*.033)+'px sans-serif';g.fillStyle='#161810a8';g.fillRect(14,h-38,Math.min(w,h)*.29,27);g.fillStyle='white';g.fillText('AI 试穿示意',23,h-19);g.restore()}
}
let bounds=null;
function frameBox(){
 if(!bounds){let rect=$('screen').getBoundingClientRect(),ratio=Math.min(rect.width/canvas.width,rect.height/canvas.height),w=canvas.width*ratio;
   bounds={width:w,left:rect.left+(rect.width-w)/2,inset:(rect.width-w)/2}
 }
 return bounds
}
function moveSplit(){
 if(!state||state.view!=='split')return;
 let q=frameBox();
 $('splitBar').style.left=(q.inset+q.width*state.ratio)+'px'
}
new ResizeObserver(()=>{bounds=null;moveSplit()}).observe($('screen'));
window.addEventListener('scroll',()=>{bounds=null},{passive:true});
function draw(){
 let [a,b]=pair();if(!a||(a instanceof HTMLVideoElement&&a.readyState<2)){if(state.status==='source')ctx.clearRect(0,0,canvas.width,canvas.height);return}
 compose(canvas,a,b);show('poster',false);if(portrait){let g=$('ambient').getContext('2d');g.drawImage(canvas,0,0,64,112)}
 show('splitBar',!!b&&state.view==='split');moveSplit()
}
const prettyTime=t=>!Number.isFinite(t)?'—':Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function position(){
 let player=getPlayer(),t=player.currentTime||0,end=player.duration||0;
 if(state.status==='returned'){let rate=streamInfo?.fps||12;t=showing/rate;end=archive.length/rate}
 if(isActive()||state.source==='camera'&&!fb()||still){end=0;t=0}
 $('time').disabled=exporting||!end||!isFinite(end);
 let k=end?(state.status==='returned'?showing/Math.max(archive.length-1,1):t/end):0;
 $('time').value=Math.round(k*1000);$('time').style.setProperty('--pos',100*k+'%');
 put('clock',end?prettyTime(t):isActive()?'生成中':state.source==='camera'?'预览':'照片');put('duration',end?prettyTime(Math.max(1,Math.round(end))):'');
 let isPlaying=state.status==='returned'?autoPlay:!player.paused;
 if($('play').dataset.flag!==String(isPlaying)){$('play').dataset.flag=String(isPlaying);action('play',isPlaying?'pause':'play');$('play').ariaLabel=isPlaying?'暂停':'播放'}
 $('play').disabled=$('time').disabled
}
function showMode(v){bounds=null;
 state.view=v;for(let b of all('#modes button')){b.classList.toggle('chosen',b.dataset.mode===v);b.setAttribute('aria-pressed',b.dataset.mode===v?'true':'false')}
 draw()
}
function interaction(){
 show('petConfirm',!state.animal);
 for(const b of all('#species button'))b.setAttribute('aria-pressed',String(b.dataset.animal===state.animal));
 for(const b of all('#choices button,#quickLarge button'))b.setAttribute('aria-pressed',String(!state.special&&Number(b.dataset.idx)===state.chosen));
 updateCropButtons();updateClipControls();
 show('furBox',fb()&&state.useRef);
 $('furSlider').disabled=exporting;
 $('experiments').disabled=busy||exporting||isActive();
 show('thisCase',!!demos[state.source]?.run&&state.status==='demo');
 let lab=demos[state.source]?.run;show('otherTest',!!lab?.other);
 if(lab)put('caseBrief',lab.outcome+' · '+lab.n+' 帧');
 listLooks();
 show('startLarge',!isActive()&&!exporting);$('startLarge').disabled=busy||state.source==='camera'&&!stream||!footageReady()||!$('prompt').value.trim();
 all('#modes button').forEach(b=>b.disabled=exporting||!fb()&&b.dataset.mode!=='plain');
 show('download',!still);$('download').disabled=!!still||!fb()||isActive()||exporting||archive.length<2&&state.status==='returned';
 $('photo').disabled=exporting||!footageReady()&&!fb()||busy&&!outputLive;
 $('start').disabled=exporting||isActive()||busy||state.source==='camera'&&!stream||!footageReady()||!$('prompt').value.trim();
 for(let x of all('.sourceGrid button,#service,#species button,#refToggle,#resetPrompt,#prompt,#refUpload,#useStudio,#protect,#swapCamera,#clearSource,#checkGuard,#toStudio')){x.disabled=exporting||isActive()||busy}
 $('toStudio').setAttribute('aria-disabled',isActive()||exporting||busy?'true':'false');
 for(let b of all('#choices button,#quickLarge button'))b.disabled=exporting||busy||(isActive()&&!link.started);
 show('stop',isActive());show('backToReplay',state.status!=='demo'&&!isActive()&&!busy);
 put('backToReplay',isExample()?'返回实测回放':'查看实测样片');
 show('evidence',state.status==='demo'||state.status==='returned'&&!isActive());
 show('guardBox',!isExample()&&!(state.source==='camera'&&!stream));show('clearSource',!isExample()&&!isActive());show('cameraSettings',!!stream);
 $('liveLight').classList.toggle('hot',outputLive);
 $('photo').ariaLabel='保存当前画面';$('download').ariaLabel='导出无声视频';
 if(isActive())action('start','spark',outputLive?'正在试穿':'连接中');
 else action('start','spark',state.source==='camera'&&!stream?'摄像头已关闭':!state.animal?'选择试穿对象':state.status==='returned'?'重新试穿':'开始 AI 试穿');
 position()
}
function updateSourceLine(){
 orient();
 for(let b of all('.sourceGrid button'))b.classList.toggle('chosen',b.dataset.source===state.source);
 for(let b of all('#species button'))b.classList.toggle('chosen',b.dataset.animal===state.animal);
 put('stamp',state.status==='demo'?demos[state.source].stamp:state.status==='returned'?'JoyAI · 本次生成':state.sourceLabel)
}
function resetView(label='已选择素材，确认后可生成新的试穿画面。'){
 stopPlayback();dropResults();state.status='source';mark('local','本机预览');note('开始前会展示发送范围。暂未连接推理服务。');
 showMode('plain');show('metricBar',false);report(label);updateSourceLine();interaction()
}
function localPrompt(){
 const o=selection(),which=state.animal==='dog'?'狗狗':state.animal==='cat'?'猫咪':'宠物';
 if(state.special&&!state.useRef&&!o.en)return '';
 return state.useRef?'只给'+which+'穿上参考图中的服饰，保留款式、配色和花纹。保持面部、毛色、四肢、尾巴和背景不变。':
 '给'+which+'穿上'+o.color+o.cut+'，保留本来的毛色、体型和动作，不改变背景。'
}
function modelPrompt(){
 if(!state.animal||!$('prompt').value.trim())return '';
 const run=demos[state.source]?.run;
 if(run&&state.useRef&&state.chosen===run.refid&&state.animal===demos[state.source].animal&&$('prompt').value.trim()===localPrompt())return run.prompt;
 let own=$('prompt').value.trim(),target=state.animal==='cat'?'cat':'dog',g=selection();
 if(state.source==='cat'&&state.animal==='cat'&&state.chosen===0&&state.useRef&&own===localPrompt()&&!state.special&&!state.protect)return "Dress only the black cat in the sleeveless pet vest from the reference image. Match its forest green knitted fabric, paired cream and tan stripe bands, ivory ribbed neck and hem, and open leg holes. The garment wraps around the cat's chest and back and moves with its body as it walks and turns. Keep its black head, ears, paws and raised tail fully visible. Preserve the grass, lighting and camera movement.";
 if(state.source==='dog'&&state.animal==='dog'&&state.chosen===1&&!state.useRef&&own===localPrompt()&&!state.special&&!state.protect)return "Dress the single Shiba Inu dog in a bright red knitted dog sweater with an ivory ribbed collar around its neck and white snowflakes on its back. The garment fits over the dog's chest and ends before the tail, leaving its four paws exposed. Preserve the dog's face, markings, tail, legs, movement and the original studio background.";
 const final=target==='cat'?'cat':'dog';
 if(!state.useRef&&own!==localPrompt())return 'Edit only the clothing worn by the '+target+'. '+own+' Preserve the animal, its movement and the entire background.';
 return (state.useRef?'Dress only the '+final+' in '+(g.en||'the exact pet outfit')+' from the reference image. Preserve its cut, texture, colors, patterns and trim. Transfer only the clothing, never the animal, person, props, scenery or background in the reference. Do not alter the original exposed fur on the hips and legs. ':'Dress the '+final+' in '+(g.en||own)+'. ')+(own!==localPrompt()?'Specific styling request: '+own+' ':'')+
 'Fit the outfit to the animal’s anatomy and keep it moving naturally with the torso and legs. Preserve the '+target+'’s identity, face, fur, ears, paws, tail and motion. Keep every person and the background unchanged.'
}
let lookMode=0;
function tabsLook(i){
 lookMode=i;all('[data-idx]').forEach(b=>b.hidden=Math.floor(+b.dataset.idx/6)!==i);
 all('[data-ward]').forEach(b=>b.classList.toggle('chosen',+b.dataset.ward===i));
}
function chooseDisplay(){
 retention.enabled=false;$('furSlider').checked=false;put('protectInfo','适用于颜色明显、与毛色不同的衣服');
 if(state.chosen>=0)tabsLook(state.chosen>=6?1:0);
 let o=selection();$('garment').src=o.ref;put('itemName',o.name);put('itemLabel',state.useRef?'服饰参考图':'按文字生成');put('itemDetail',o.color+' · '+o.cut);
 put('refToggle',state.useRef?'改用文字描述':'使用这张参考图');
 put('outfitNumber',state.special?'自选款式':String(state.chosen%6+1).padStart(2,'0')+' / 06');
 put('fullTitle',o.name);
 for(let e of all('[data-idx]')){let k=+e.dataset.idx;e.classList.toggle('chosen',!state.special&&state.chosen===k)}
}
function changeOutfit(i){
 if(exporting||busy||!catalog[i]||isActive()&&!link.started)return;
 if(!state.special&&state.chosen===i)return;
 state.chosen=i;state.special=null;state.useRef=true;chooseDisplay();$('prompt').value=localPrompt();
 if(isActive()){switchRequest();return}
 resetView('已换款，点击「开始 AI 试穿」生成新画面。')
}
catalog.forEach((item,i)=>{
 for(let place of ['choices','quickLarge']){
  let b=document.createElement('button');b.dataset.idx=i;b.ariaLabel=item.name;b.title=item.name;
  let im=new Image();im.src=item.ref;im.alt='';b.append(im);b.onclick=()=>changeOutfit(i);$(place).append(b)
 }
});
let srcGeneration=0;
function cleanup(resetURL=false){
 lastCameraFrame=null;checkGen++;
 ++srcGeneration;segmentStart=0;lastCameraFrame=null;memoryLooks=[];activeLook=null;listLooks();stopPlayback();stopCamera();if(resetURL){if(sourceURL)URL.revokeObjectURL(sourceURL);sourceURL=null;still=null;clip.srcObject=null;clip.removeAttribute('src');clip.load();stagedPreview=null}
}
async function sample(id){
 if(busy||isActive()||exporting)return;
 ++pickGeneration;cleanup(true);dropResults();let data=demos[id],token=srcGeneration;state.source=id;state.sourceLabel=data.name;state.animal=data.animal;state.status='demo';state.protect=false;state.chosen=data.item;state.special=null;state.useRef=data.same;state.flip=false;$('flipCam').classList.remove('chosen');
 $('prompt').value=localPrompt();chooseDisplay();updateSourceLine();mark('demo','实测回放');report(data.caption);
 note('当前为实测回放。点下方按钮可用原素材重新生成。');show('metricBar',false);show('busy',false);show('hud',false);
 state.ratio=.5;$('splitAmt').value=50;
 if(id==='beagle'){
   state.protect=true;movie.onloadeddata=null;movie.onerror=null;show('download',false);
   let pics=await Promise.all([asImage(assets.beagle),asImage(assets.beagleOutput)]);
   if(token!==srcGeneration)return;
   [still,photoExample]=pics;showMode('edited');interaction();return
 }
 if(data.run){put('caseBrief',data.run.outcome+' · '+data.frames+' 帧');note('本次为实物试穿记录。'+(data.run.other?'可切换到同款复测。':'可拖动白线对比原片。'));}if(!sampleUrls[id])sampleUrls[id]=URL.createObjectURL(decodeAsset(id+'Video'));
 movie.onloadeddata=()=>{if(token!==srcGeneration)return;showMode(state.status==='demo'?'edited':'plain');interaction()};
 movie.onerror=()=>{if(token===srcGeneration){mark('fail','视频未载入');note('浏览器暂不能播放此视频，请使用新版 Chrome 或 Safari。',true)}};
 movie.src=sampleUrls[id];movie.loop=true;movie.load();showMode('edited');interaction()
}
function stopPlayback(){movie.pause();if(!stream)clip.pause();autoPlay=false;playerKey++}
function releasePair(){
 cleanSource?.close?.();cleanResult?.close?.();cleanSource=null;cleanResult=null
}
function dropResults(){
 rememberLook();releasePair();archive=[];showing=0;outputLive=false;streamInfo=null;clearTimeout(frameTimeout)
}
let paintTicket=0;
async function toPreview(i){
 const showId=++paintTicket,token=playerKey,item=archive[i];if(!item)return;
 let a=await decodeFrame(item);
 if(showId!==paintTicket||token!==playerKey||!fb()){a[0].close?.();a[1].close?.();return}
 releasePair();[cleanSource,cleanResult]=a;showing=i;draw();position()
}
async function playAgain(){
 let token=++playerKey;autoPlay=true;position();let i=showing>=archive.length-1?0:showing;
 while(playerKey===token&&autoPlay&&archive.length){
  let then=performance.now();await toPreview(i);if(i>=archive.length-1)break;i++;await sleep(Math.max(0,1000/12-(performance.now()-then)))
 }
 if(token===playerKey){autoPlay=false;position()}
}
function togglePlay(){
 if(still||isActive()||exporting)return;
 if(state.status==='returned'){if(autoPlay){stopPlayback();position()}else playAgain();return}
 let el=getPlayer();if(el.paused)el.play().catch(()=>notice('视频未准备好'));else el.pause()
}
click('play',togglePlay);$('time').oninput=()=>{if(isActive())return;
 const t=+$('time').value/1000;
 if(state.status==='returned'){stopPlayback();toPreview(Math.round(t*(archive.length-1)))}
 else if(Number.isFinite(getPlayer().duration))getPlayer().currentTime=t*getPlayer().duration
};
for(let v of [movie,clip])for(let event of ['play','pause','loadedmetadata','timeupdate','seeked','ended'])v.addEventListener(event,()=>{
 if(!isActive()&&state.status!=='returned'&&v===getPlayer()&&!still){position();draw()}
});
function track(t){
 if(!document.hidden&&t-lastDraw>35&&state.status!=='returned'&&(!getPlayer().paused||stream)){lastDraw=t;draw()}
 requestAnimationFrame(track)
}
requestAnimationFrame(track);
for(let b of all('#modes button'))b.onclick=()=>showMode(b.dataset.mode);
function pickSpecies(a){
 if(a===state.animal)return;
 const isDefault=$('prompt').value===localPrompt()||!$('prompt').value.trim();
 state.animal=a;if(isDefault)$('prompt').value=localPrompt();
 resetView('当前对象为'+(a==='cat'?'猫咪':'狗狗')+'。请确认服装和换装要求。')
}
for(let b of all('[data-animal]'))b.onclick=()=>pickSpecies(b.dataset.animal);
$('splitAmt').oninput=e=>{state.ratio=+e.target.value/100;draw()};
let splitPointer=-1;
function slide(e){let box=frameBox();state.ratio=clamp((e.clientX-box.left)/box.width,.05,.95);$('splitAmt').value=Math.round(state.ratio*100);draw()}
$('splitBar').onpointerdown=e=>{e.preventDefault();splitPointer=e.pointerId;$('splitBar').setPointerCapture(splitPointer);slide(e)};
$('splitBar').onpointermove=e=>{if(splitPointer===e.pointerId)slide(e)};
$('splitBar').onlostpointercapture=$('splitBar').onpointerup=()=>splitPointer=-1;
click('flipCam',()=>{state.flip=!state.flip;$('flipCam').classList.toggle('chosen',state.flip);draw()});
click('resetPrompt',()=>{$('prompt').value=localPrompt();if(!$('prompt').value)$('prompt').focus();interaction()});
$('prompt').oninput=()=>{if(state.status!=='source')resetView('换装要求已修改，等待生成。');interaction()};
click('refToggle',()=>{state.useRef=!state.useRef;chooseDisplay();$('prompt').value=localPrompt();resetView();if(!$('prompt').value){note('文字模式不会发送商品图，请填写你想要的颜色和款式。');$('prompt').focus()}});
click('lookCloser',()=>{showSheet(selection().name,'<img id="refLarge" alt="当前参考图"><p id="largeNote"></p>');$('refLarge').src=selection().ref;put('largeNote',state.useRef?'这张图将作为商品参考送入模型。细节可能发生变化。':'本次只使用文字指令，图片不会发送。')});
click('garment',()=>$('lookCloser').click());
for(let b of all('.sample'))b.onclick=()=>sample(b.dataset.source);
click('clearSource',()=>sample('cat'));click('backToReplay',()=>sample(isExample()?state.source:state.animal));

// 已试款只保存在同一素材的内存中。换素材时清空，不把视频、照片或提示词写到浏览器存储。
let memoryLooks=[],activeLook=null;
function lookInfo(){return {source:srcGeneration,chosen:state.chosen,special:state.special,useRef:state.useRef,animal:state.animal,prompt:$('prompt').value}}
function rememberLook(){
 if(!activeLook||activeLook.source!==srcGeneration||!streamInfo||archive.length===0)return;
 let data=archive.slice().sort((a,b)=>a.id-b.id);
 let volume=data.reduce((sum,q)=>sum+q.out.size+q.src.size+(q.mask?.mask?.byteLength||0),0);
 let view={...activeLook,info:{...streamInfo,received:data.length,reason:streamInfo.reason||'切换了服饰'},data,volume};
 memoryLooks=memoryLooks.filter(a=>a.info.started!==view.info.started);memoryLooks.unshift(view);
 while(memoryLooks.length>1&&(memoryLooks.length>3||memoryLooks.reduce((s,a)=>s+a.volume,0)>90000000))memoryLooks.pop();
 activeLook=null;listLooks()
}
function listLooks(){
 const row=$('recentRows');if(!row)return;
 const actual=memoryLooks.filter(a=>a.info.started!==streamInfo?.started&&a.source===srcGeneration);
 show('recentBlock',actual.length>0);row.replaceChildren();
 for(const a of actual){
   let b=document.createElement('button');b.className='savedChip';b.disabled=busy||isActive()||exporting;
   const thumb=new Image();thumb.src=(a.special||catalog[a.chosen]).ref;thumb.alt='';
   b.append(thumb,document.createTextNode(a.info.title+' · '+a.data.length+' 帧'));
   b.onclick=()=>restoreLook(a);row.append(b)
 }
 $('eraseRecent').disabled=isActive()||busy||exporting
}
async function restoreLook(view){
 if(isActive()||busy||exporting||view.source!==srcGeneration)return;
 stopPlayback();rememberLook();releasePair();
 memoryLooks=memoryLooks.filter(a=>a!==view);
 activeLook=view;archive=view.data;streamInfo=view.info;showing=0;
 Object.assign(state,{chosen:view.chosen,special:view.special,useRef:view.useRef,animal:view.animal,status:'returned',view:'edited'});
 $('prompt').value=view.prompt;chooseDisplay();updateSourceLine();mark('demo','已试款');
 showMode('edited');report('已恢复上次收到的画面，未重新请求模型。');note('当前画面仅保存在本页。切换素材或刷新前请先保存。');
 await toPreview(0);stats();put('metricThree','本机回看');interaction()
}
click('eraseRecent',()=>{memoryLooks=[];listLooks()});
