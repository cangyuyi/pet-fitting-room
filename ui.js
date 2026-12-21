let visualModel;
async function embed(src){
 if(!visualModel){
  await tf.setBackend('cpu');await tf.ready();
  let payload={modelTopology:netPack[0],weightSpecs:netPack[1],weightData:Uint8Array.from(atob(netPack[2]),x=>x.charCodeAt(0)).buffer};
  let net=await tf.loadLayersModel(tf.io.fromMemory(payload));
  visualModel=tf.model({inputs:net.inputs,outputs:net.getLayer('global_average_pooling2d_1').output})
 }
 let pad=cvs(224,224),ctx=pad.getContext('2d'),k=Math.min(224/src.width,224/src.height);
 ctx.fillStyle='#e7e5df';ctx.fillRect(0,0,224,224);ctx.drawImage(src,(224-src.width*k)/2,(224-src.height*k)/2,src.width*k,src.height*k);
 let feat=tf.tidy(()=>Array.from(visualModel.predict(tf.browser.fromPixels(pad).toFloat().div(127.5).sub(1).expandDims()).dataSync()));
 let length=Math.max(Math.hypot(...feat),1e-9);
 return feat.map(x=>+(x/length).toFixed(5))
}
function nearest(f){let scores=gallery.map(group=>Math.max(...group.map(z=>z.reduce((s,v,i)=>s+v*f[i],0))));return scores.indexOf(Math.max(...scores))}
;
const icons={download:'M12 3v12M6 10l6 6 6-6M4 15v6h16v-6',cap:'M4 15v-3a8 8 0 0 1 16 0v3M4 15h16l2 4H2zM12 4v10',macro:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM16 16l6 6M7 10h6M10 7v6',
undo:'M4 5v6h6M4 11C9 1 22 6 20 14q-1 6-9 6',redo:'M20 5v6h-6M20 11C15 1 2 6 4 14q1 6 9 6',folder:'M3 5h7l2 3h9v11H3zM3 10h18',cube:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',down:'M6 9l6 6 6-6',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',plus:'M5 12h14M12 5v14',minus:'M5 12h14',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',drag:'M6 8a6 6 0 0112 0v8a6 6 0 01-12 0ZM12 6v4',spin:'M9 7C-1 8-1 17 12 17s13-9 2-10M9 14l3 3-3 3M12 4v7',eye:'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',shirt:'M8 3l-6 4 3 5 2-1v10h10V11l2 1 3-5-6-4q-4 6-8 0Z',art:'M3 3H21V21H3zM4 17l5-5 4 4 4-5 4 4M11 8a2 2 0 1 1-4 0 2 2 0 1 1 4 0',ruler:'M2 15L15 2l7 7L9 22zM6 11l3 3M9 8l2 2M12 5l3 3',reset:'M4 3v6h6M4 9a8.5 8.5 0 1 1 0 7',upload:'M12 16V3M6 9l6-6 6 6M4 15v6h16v-6',bookmark:'M6 3h12v18l-6-4-6 4z',right:'M5 12h14M13 6l6 6-6 6',x:'M5 5l14 14M5 19L19 5',check:'M4 12l5 5L20 6'
};
function svg(i){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'}
const all=s=>[...document.querySelectorAll(s)], say=(i,s)=>$(i).textContent=s,on=(i,fn)=>$(i).onclick=fn;
all('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',svg(e.dataset.i));if(e.ariaLabel)e.title=e.ariaLabel});
let timer;function notify(s){say('toast',s);$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3300)}
let fields=['chest','back','girth','sizeMode','chart','req'],initial={...state},past=[],future=[],opts=['偏短','常规','偏长'];
let config={len:['衣长',54,97],ease:['胸腹松量',0,18],neck:['领口松量',0,16],band:['领边宽度',3,19],arm:['前腿开口',0,13],cover:['侧腹覆盖',0,12],flare:['下摆外扩',0,15],hatSize:['帽围',86,124],hatY:['帽子高度',-14,26],hatZ:['帽子前后',-24,26],hatTilt:['倾斜角度',-19,19],fontSize:['绣字大小',36,92],mark:['图案大小',4,60],dx:['前后移动',-88,80],dy:['横向移动',-75,75],rot:['图案旋转',-180,180]};
function label(k){let n=state[k];if(k==='hatTilt'||k==='rot')return n+'°';if(k==='mark')return n*4+'%';if(['hatSize','len','band'].includes(k))return n+'%';if(['ease','neck','arm','cover','flare'].includes(k))return n+' / '+config[k][2];return n}
function desc(){return dogs[state.dog]+' · '+(state.kind===5?'配饰搭配':kinds[state.kind]+' · '+styles[state.style]+' · '+tone())}
function setActive(s,n){all(s).forEach((b,i)=>{b.classList.toggle('active',i===n);b.setAttribute('aria-pressed',i===n?'true':'false')})}
function tab(n){setActive('nav button',n);all('.pane').forEach((b,i)=>b.hidden=n!==i);$('panes').scrollTop=0}
all('nav button').forEach((b,i)=>b.onclick=()=>tab(i));
function frameState(){return {s:{...state},art}}
function saveUndo(){let last=past[past.length-1];if(last&&last.art===art&&JSON.stringify(last.s)===JSON.stringify(state)){future=[];return}past.push(frameState());if(past.length>24)past.shift();future=[]}
function recolor(){if(state.kind===5)return;let mat=outfit.children[0]?.material;if(!mat)return;mat.map.dispose();mat.map=fabric();dirty=true}
let task;
function update(full=true){if(!model)return;
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('face').src=imgs['avatar'+state.dog];say('dogName',dogs[state.dog]);syncGear();syncActual();
 setActive('.style',state.style);setActive('.dogItem',state.dog);setActive('#position button',state.place);setActive('#pattern button',state.panel?0:state.repeat?2:1);

 for(let k in config){let r=$('slider'+k);r.value=state[k];r.style.setProperty('--p',(r.value-r.min)/(r.max-r.min)*100+'%');say('txt'+k,label(k))}
 if($('letters').value!==state.name)$('letters').value=state.name;
 $('artBox').hidden=!art;if(art)$('previewArt').src=art.src;
 $('artScale').hidden=false;for(let k of ['dx','dy','rot'])$('slider'+k).closest('.range').hidden=state.repeat;
 say('patternNote',state.panel?'将服装平铺图映射到背片，可调整覆盖范围。':state.repeat?'把上传图案重复铺在整件衣服上。':'上传透明底徽标、插画或文字图案。');
 $('sizeMode').options[2].disabled=state.dog!==2;
 if(state.dog!==2&&$('sizeMode').selectedIndex===2)$('sizeMode').selectedIndex=0;
 fit();window.updateLight=true;outfit.visible=true;$('bare').classList.remove('active');$('bare').title=$('bare').ariaLabel='脱下衣服';
 if(full)rebuild(full===2);else recolor()
}
function restoreStep(a,b){if(!a.length)return;cancelAnimationFrame(task);++artJob;b.push(frameState());let p=a.pop();state=p.s;art=p.art;update()}
on('undo',()=>restoreStep(past,future));on('redo',()=>restoreStep(future,past));
for(let [k,[text,a,b,first,last]] of Object.entries(config)){
 let node=document.createElement('div');node.className='range';node.innerHTML='<div class="row spread"><span>'+text+'</span><output id="txt'+k+'"></output></div><input type="range" aria-label="'+text+'" id="slider'+k+'" min="'+a+'" max="'+b+'"><div class="row legend spread"><span>'+first+'</span><span>'+last+'</span></div>';
 $(k==='fontSize'?'fontR':k.startsWith('hat')?'hatAdjust':['dx','dy','rot','mark'].includes(k)?'artScale':['band','arm','cover','flare'].includes(k)?'ext':'sliders').append(node);let r=$('slider'+k);
 r.onpointerdown=saveUndo;r.onkeydown=e=>{if(!e.repeat&&/^(Arrow|Page|Home|End)/.test(e.key))saveUndo()};r.oninput=()=>{state[k]=+r.value;say('txt'+k,label(k));r.style.setProperty('--p',(r.value-a)/(b-a)*100+'%');cancelAnimationFrame(task);task=requestAnimationFrame(()=>update(['dx','dy','mark','fontSize','rot'].includes(k)?false:['len','neck','ease','arm','cover','flare'].includes(k)||k.startsWith('hat')?2:true))}
}
styles.slice(0,6).forEach((s,i)=>{let b=document.createElement('button');b.className='style';b.innerHTML='<img alt="" src="'+imgs['style'+i]+'">'+s;b.onclick=()=>{saveUndo();state.style=i;state.color=i;state.paint=[...presets[i]];update()};$('look').append(b)});
colors.forEach(([c,s],i)=>{let b=document.createElement('button');b.title=s;b.ariaLabel=s;b.style.background=c;b.onclick=()=>{saveUndo();paintColor(c)};$('pal').append(b)});
dogs.forEach((s,i)=>{let b=document.createElement('button');b.className='dogItem';b.innerHTML='<img alt="" src="'+imgs['avatar'+i]+'">'+s;b.onclick=async()=>{$('models').hidden=true;$('dogMenu').setAttribute('aria-expanded','false');if(state.dog===i){++ticket;return}try{if(!await dog(i))return;past=[];future=[];update();spin(false);aim(0);setActive('[data-view]',0)}catch{notify('犬模载入失败，请重新选择。')}};$('models').append(b)});
function setDogMenu(visible){$('models').hidden=!visible;$('dogMenu').setAttribute('aria-expanded',String(visible))}
on('dogMenu',()=>setDogMenu($('models').hidden));document.addEventListener('click',e=>{if(!e.target.closest('#dogMenu,#models'))setDogMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('models').hidden){setDogMenu(false);$('dogMenu').focus()}});
on('resetLook',()=>{saveUndo();state={...initial,dog:state.dog};zone=0;art=null;update();aim(0)});
let wantsPanel=false,artJob=0;
on('uploadButton',()=>{wantsPanel=true;$('art').click()});
$('art').addEventListener('cancel',()=>wantsPanel=false);
all('#position button').forEach((b,i)=>b.onclick=()=>{saveUndo();state.place=i;update(false);aim(i?3:1)});
all('#pattern button').forEach((b,i)=>b.onclick=()=>{saveUndo();state.panel=i===0;state.repeat=i===2;update(false);if(art){aim(i===0?3:1);setActive('[data-view]',i===0?3:1)}});
$('letters').onfocus=saveUndo;$('letters').oninput=e=>{state.name=e.target.value;cancelAnimationFrame(task);task=requestAnimationFrame(()=>update())} ;
function loadImg(url){return new Promise((ok,no)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url})}
$('art').onchange=async e=>{
 let f=e.target.files[0],toPanel=wantsPanel;wantsPanel=false;e.target.value='';if(!f)return;let url=URL.createObjectURL(f),job=++artJob;
 try{if(f.size>20e6||!/^image\/(jpeg|png|webp)$/.test(f.type))throw Error();let im=await loadImg(url);if(im.width<8||im.height<8||im.width*im.height>64000000)throw Error();let k=Math.min(1,1200/Math.max(im.width,im.height)),c=cvs(Math.round(im.width*k),Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 let img=await loadImg(c.toDataURL('image/png'));if(job!==artJob)return;
 saveUndo();if(state.kind===5)kind(0);if(toPanel){state.panel=true;state.repeat=false;tab(2)}art=img;update();spin(false);aim(state.panel?3:1);setActive('[data-view]',state.panel?3:1)
 }catch{notify('请使用 20MB 以内的有效图片')}finally{URL.revokeObjectURL(url)}
};
on('clearArt',()=>{++artJob;saveUndo();art=null;update()});
all('[data-view]').forEach((b,i)=>b.onclick=()=>{spin(false);aim(i);setActive('[data-view]',i)});
function spin(x){ctl.autoRotate=x;$('spin').classList.toggle('active',x);if(x)setActive('[data-view]',-1)}
on('spin',()=>spin(!ctl.autoRotate));ctl.addEventListener('start',()=>{spin(false);setActive('[data-view]',-1)});
on('bare',()=>{window.updateLight=true;outfit.visible=!outfit.visible;$('bare').classList.toggle('active',!outfit.visible);$('bare').title=$('bare').ariaLabel=outfit.visible?'脱下衣服':'穿上衣服';dirty=true});
for(let [k,d] of [['plus',.85],['minus',1.18]])on(k,()=>{camera.position.sub(ctl.target).multiplyScalar(d).add(ctl.target);ctl.update()});
on('fullscreen',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}catch{notify('当前浏览器无法全屏')}});
function photo(order=false){
 let targetBefore=ctl.target.clone();if(order)ctl.target.set(0,state.hat?.06:-.02,0);let ori=camera.position.clone(),old=camera.aspect,show=outfit.visible,dim=renderer.getSize(new T.Vector2()),pix=renderer.getPixelRatio(),w=order?920:1800,h=order?700:1440;
 if(order){outfit.visible=true;window.updateLight=true}
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 if(order)camera.position.set(.84,.245,.54).normalize().multiplyScalar(state.hat?4.91:4.50).add(ctl.target);else if(old<1)camera.position.sub(ctl.target).multiplyScalar(old).add(ctl.target);
 camera.lookAt(ctl.target);draw();
 let c=cvs(w,h),g=c.getContext('2d'),bg=g.createRadialGradient(w*.48,h*.38,40,w*.45,h*.43,w*.72);bg.addColorStop(0,'#faf8f4');bg.addColorStop(1,'#e6e0d8');g.fillStyle=bg;g.fillRect(0,0,w,h);g.drawImage(renderer.domElement,0,0,w,h);
 renderer.setPixelRatio(pix);renderer.setSize(dim.x,dim.y,false);camera.aspect=old;ctl.target.copy(targetBefore);camera.position.copy(ori);camera.lookAt(ctl.target);camera.updateProjectionMatrix();outfit.visible=show;window.updateLight=true;dirty=true;
 return c.toDataURL(order?'image/jpeg':'image/png',.91)
}
function download(name,src){let b=document.createElement('a');b.download=name;b.href=typeof src==='string'?src:URL.createObjectURL(src);b.click();if(typeof src!=='string')setTimeout(()=>URL.revokeObjectURL(b.href),12000)}
on('photoBtn',()=>download(desc()+'.png',photo()));
async function glb(){
 let group=new T.Group();group.add(model.clone());let garment=outfit.clone();garment.visible=true;group.add(garment);
 return await new GLTFExporter().parseAsync(group,{binary:true,maxTextureSize:2560})
}
on('export',async()=>{let b=$('export');b.disabled=true;notify('正在打包犬模与服装纹理…');try{let bin=await glb();download(desc()+'.glb',new Blob([bin],{type:'model/gltf-binary'}));notify('已导出三维模型（GLB）')}catch{notify('模型导出失败，请刷新后重试')}finally{b.disabled=false}});
;
const val=id=>$(id).value.trim();
const publicSizes=[[34,39,28,32],[38,45,32,36],[43,50,36,40],[47,55,40,44],[52,60,44,48],[56,66,48,52],[45,51,32,36],[50,57,36,40],[55,63,40,44]].map((r,i)=>['C'+(i+1)+(i>5?'（宽胸）':'（常规）'),...r]);
function sizing(){
 const c=+val('chest'),b=+val('back'),mode=$('sizeMode').selectedIndex;
 const bad=['chest','back','girth'].filter(k=>(k!=='girth'&&!val(k))||!$(k).validity.valid);
 if(bad.length)return {invalid:bad[0],text:'请填写有效的'+bad.map(k=>({chest:'胸围',back:'背长',girth:'颈围'})[k]).join('、')+'，范围为 1～200cm，最多一位小数。'};
 if(mode===0)return {text:'已记录净体数据。缺少同款净体尺码表，请交给版师核对。'};
 let rows=publicSizes;
 if(mode===1){
  rows=[];
  const lines=$('chart').value.split(/\r?\n/);
  for(let i=0;i<lines.length;i++){
   let row=lines[i].trim();if(!row)continue;
   let [name,...items]=row.split(/[,，\t]/).map(a=>a.trim());
   let [cl,ch,bl,bh]=items.map(Number);
   let problem=!name||name.length>60||items.length!==4?'需要一个尺码名和四个数字。':
    items.some(x=>!/^\d+(?:\.\d+)?$/.test(x)||+x<=0||+x>200)?'尺寸应为大于 0、不超过 200 的数字。':
    (ch<cl||bh<bl)?'上限不能小于下限。':'';
   if(problem)return {invalid:'chart',text:'尺码表第 '+(i+1)+' 行有误，'+problem};
   rows.push([name,cl,ch,bl,bh]);
  }
  if(!rows.length)return {invalid:'chart',text:'请填写商家的净体尺码表，或选择交由版师核尺。'}
 }
 const names=[...new Set(rows.filter(([,c0,c1,b0,b1])=>c>=c0&&c<=c1&&b>=b0&&b<=b1).map(r=>r[0]))];
 let text=names.length?'候选尺码　'+names.join('、')+(names.length>1?'。存在多个候选，请核对胸型和边界尺寸。':'。还需核对颈围和面料。'):'未匹配到完整尺码，请复量或申请定制。';
 if(mode===2)text+='\nCooper Project 毛衣表仅供参考，请核对实际款式。';
 return {text,names}
}
function fit(){
 $('custom').hidden=$('sizeMode').selectedIndex!==1;
 const report=sizing();say('fit',report.text);
 for(let k of ['chest','back','girth','chart'])$(k).setAttribute('aria-invalid',report.invalid===k&&!!val(k)?'true':'false');
 $('fit').classList.toggle('invalid',!!report.invalid&&!!val('chest')&&!!val('back'));
 let q=[],r=val('req');
 if(/衣长|背长|下摆|衣摆|长一点|短一点|加长|缩短/.test(r))q.push('请说明对照衣物和目标衣长。');
 if(/领|颈/.test(r))q.push('请确认颈围和穿脱方式。');
 if(/刺绣|名字|绣字/.test(r))q.push('请核对绣字原文和位置。');
 say('questions',q.join(' '));return report.text
}
fields.forEach(id=>$(id).oninput=fit);
function readDirections(raw){
 const changes={},conflicts=new Set();
 function add(k,n){if(changes[k]&&changes[k]!==n)conflicts.add(k);changes[k]=n}
 for(let s of raw.split(/[。！？!?,，、；;\n]/)){
  if(!s.trim()||/不|勿|别|保持|取消|无需|无须|还是|或者|原样|暂缓|先等|以往|原来/.test(s))continue;
  if(/再|改|偏|缩|加|更|调|放|收|一点|些|点|往/.test(s)){
   let x=s.replace(/(?:长|短)(?:袖|毛|腿|绒|绳|款名称)/g,'');
   if(!/袖长|绳长|腿长|毛长/.test(x)){
    if(/缩短|改短|偏短|短一?点|短些|短款|衣摆往上/.test(x))add('len',-1);
    if(/加长|改长|偏长|长一?点|长些|长款|衣摆往下/.test(x))add('len',1)
   }
   const key=/领|颈/.test(s)?'neck':'ease';
   if(!/袖口|腿孔|腋下|下摆|帽子/.test(s)){
    if(/宽松|放宽|放松|松一?点|松一?些|宽一?点|宽一?些/.test(s))add(key,1);
    if(/紧一?点|紧一?些|收紧|收窄|窄一?点|窄一?些/.test(s))add(key,-1);
   }
   if(/袖口|腿孔|腋下/.test(s)){
    if(/大一?点|放大|放宽|宽一?点/.test(s))add('arm',1);
    if(/小一?点|收小|缩小/.test(s))add('arm',-1)
   }
  }
 }
 for(const k of conflicts)delete changes[k];
 return changes
}
on('infer',()=>{
 if(state.kind===5)return notify('请先选择一件要改版的衣服。');
 const changes=readDirections(val('req')),patch={},applied=[];
 for(const [k,dir] of Object.entries(changes)){
  let [title,min,max]=config[k],unit=k==='len'?7:2;
  let n=clip(state[k]+dir*unit,min,max);
  if(n!==state[k]){patch[k]=n;applied.push(title+(dir>0?'增加':'减少')+Math.abs(n-state[k])+' 档')}
 }
 if(!applied.length)return notify('未找到可执行的明确调整，已保留原版。请核对原话或手动调整。');
 saveUndo();Object.assign(state,patch);update();spin(false);aim(1);setActive('[data-view]',1);
 notify(applied.join('、')+'。仅调整视觉档位，可撤销。')
});
const modal=$('modal'),contents=$('contents');
function openBox(title,html){say('modalTitle',title);contents.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
on('close',()=>modal.close());modal.onclick=e=>{if(e.target===modal)modal.close()};
let currentId=null,edition=1,prior=[],pendingInfo=null;
function form(){return Object.fromEntries(fields.map(k=>[k,$(k).value]))}
function summary(){return [desc()+'　·　第 '+edition+' 版',
state.kind===5?'':'外观偏好　衣长'+label('len')+'，胸腹'+label('ease')+'，领口'+label('neck'),gearSummary(),
state.kind===5?'配饰单独制作，不附衣身印花或绣字。':'图案　'+(art?(state.panel?'上传的背片图':state.repeat?'连续纹样':'局部印花'):'原款')+'　绣字　'+(state.name?state.name+'（'+(state.place?'背部':'两侧')+'）':'无'),
'净体（cm）　胸 '+(val('chest')||'待量')+'　背 '+(val('back')||'待量')+'　颈 '+(val('girth')||'待量'),
fit(),'改版原话　'+(val('req')||'按款式核对'),$('questions').textContent].filter(Boolean).join('\n')}
function record(pic=null){return {id:currentId||Date.now(),edition,prior:prior.slice(),state:{...state},draft:readDraft(),form:form(),art:art?.src||'',pic:pic||photo(true),title:desc(),date:new Date().toLocaleString('zh-CN'),summary:summary(),detail:pendingInfo}}
function db(){return new Promise((ok,no)=>{let r=indexedDB.open('pet-3d-design-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('orders',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=no})}
async function storeOrder(op,val){
 let storage=await db();return new Promise((ok,no)=>{let tx=storage.transaction('orders',op==='getAll'?'readonly':'readwrite');let r=tx.objectStore('orders')[op](...val===undefined?[]:[val]);tx.oncomplete=()=>{storage.close();ok(r.result)};tx.onabort=no})
}
let draft=null,savePending=false,libTicket=0,recordTicket=0;
const cleanText=(x,n=60000)=>typeof x==='string'&&x.length<=n;
function currentDesignKey(){return JSON.stringify([state,form(),edition])}
function readDraft(){
 if(!draft||draft.key!==currentDesignKey()||draft.art!==art?.src)return null;
 return {...draft.fields}
}
function keepDraft(values){draft={key:currentDesignKey(),art:art?.src,fields:values}}
function exportRecord(item){
 const filename=String(item.title||'定制记录').replace(/[\\/:*?"<>|]/g,'_').slice(0,80);
 download(filename+'-第'+item.edition+'版.json',new Blob([JSON.stringify(item)],{type:'application/json'}))
}
async function savePlan(override=null){
 if(savePending)return false;
 let item=override||record();savePending=true;$('save').disabled=true;
 try{
   await storeOrder('put',item);notify('已保存到此浏览器的「我的方案」。');return true
 }catch{
   exportRecord(item);notify('本地存储不可用，已尝试下载 JSON 备份。请确认文件保存成功。');return false
 }finally{savePending=false;$('save').disabled=false}
}
on('save',()=>{if(!model)return;currentId=null;savePlan()});
function validatePlan(item){
 if(!item||typeof item!=='object'||!item.form||!Array.isArray(item.prior)||!item.state||!Number.isSafeInteger(item.edition)||item.edition<1||item.edition>100000)throw Error('缺少版本信息');
 const x=item.state,formData=item.form;
 for(let [k,max] of Object.entries({dog:dogs.length-1,style:styles.length-1,color:colors.length-1,hat:hats.length-1,kind:kinds.length-1,tie:ties.length-1,boot:boots.length-1,place:1,detail:2})){
   if(x[k]===undefined&&!['dog','style','color'].includes(k))continue;
   if(!Number.isInteger(x[k])||x[k]<0||x[k]>max)throw Error('款式编号无效')
 }
 if(!cleanText(x.name,10))throw Error('绣字无效');
 for(const [k,[,lo,hi]] of Object.entries(config)){
  if(x[k]!==undefined&&(!Number.isInteger(x[k])||x[k]<lo||x[k]>hi))throw Error('调整值超出范围')
 }
 const hex=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x);
 if(x.paint!==null&&x.paint!==undefined&&(!Array.isArray(x.paint)||x.paint.length!==6||!x.paint.every(hex)))throw Error('配色无效');
 for(let k of ['hatColor','tieColor','bootColor'])if(x[k]!==undefined&&!hex(x[k]))throw Error('配饰颜色无效');
 for(let k of ['tint','repeat','panel'])if(x[k]!==undefined&&typeof x[k]!=='boolean')throw Error('款式数据无效');
 if(x.repeat&&x.panel)throw Error('图案模式冲突');
 if(item.art&&!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(item.art))throw Error('无效图案');
 if(item.prior.length>3000||item.prior.some(a=>!a||!cleanText(a.summary)||!cleanText(a.decision)))throw Error('历史记录异常');
 if(item.detail!=null&&(!cleanText(item.summary)||!cleanText(item.detail.text)||typeof item.detail.agreed!=='boolean'))throw Error('确认记录异常');
 for(let k of fields){
  let v=formData[k];
  if(!cleanText(v,k==='chart'?50000:k==='req'?4000:100))throw Error('表单字段缺失或过长');
  if(k==='sizeMode'&&![...$('sizeMode').options].some(o=>o.value===v))throw Error('尺码表来源无效');
  if(['back','chest','girth'].includes(k)&&v!==''&&!/^\d*(?:\.\d+)?$/.test(v))throw Error('尺寸格式异常');
 }
 if(item.draft&&!['sku','quote','opinion','review'].every(k=>cleanText(item.draft[k],4000)))throw Error('草稿无效');
 if(item.review!=null&&!cleanText(item.review,4000))throw Error('回访记录异常');
 const next={...initial};
 for(let k of Object.keys(next))if(Object.hasOwn(x,k))next[k]=x[k];
 if(x.hat===undefined)next.hat=0;
 if(!next.paint){next.paint=[...presets[next.style]];next.paint[0]=colors[next.color][0]}
 return next
}
async function applyRecord(item,options={}){
 const next=validatePlan(item);
 const mark=++recordTicket,source=item.art||'';
 let im=null;
 if(source){
  if(!cleanText(source,18e6))throw Error('图片过大');
  let bytes=atob(source.slice(source.indexOf(',')+1,source.indexOf(',')+33));
  if(bytes.slice(1,4)!=='PNG')throw Error('图片格式有误');
  const widthAt=i=>[...bytes.slice(i,i+4)].reduce((x,k)=>x*256+k.charCodeAt(0),0);
  if(widthAt(16)>2048||widthAt(20)>2048)throw Error('图案分辨率过大');
  im=await loadImg(source)
 }
 if(mark!==recordTicket||(!options.resume&&options.inModal&&!modal.open))return;
 await preloadDog(next.dog);
 if(mark!==recordTicket||(!options.resume&&options.inModal&&!modal.open))return;
 if(modal.open)modal.close();
 ++artJob;state=next;art=im;past=[];future=[];zone=0;
 fields.forEach(k=>$(k).value=item.form[k]);
 prior=item.prior.map(x=>({summary:x.summary,decision:x.decision}));
 edition=item.edition;currentId=null;pendingInfo=null;draft=null;
 if(item.detail?.agreed){prior.push({summary:item.summary,decision:item.detail.text});edition++;notify('已保留上一版确认记录，当前为第 '+edition+' 版')}
 await dog(state.dog);
 update();spin(false);aim(0);setActive('[data-view]',0);tab(options.resume?clip(Number(item.tab)||0,0,3):0);
 if(item.draft&&!item.detail?.agreed)keepDraft({...item.draft})
}
async function library(){
 let turn=++libTicket;
 openBox('我的方案','<div id="list" aria-live="polite">正在载入方案…</div><p class="muted">方案保存在当前浏览器。重要记录请导出，换设备后可导入。</p><label class="file">导入方案文件<input id="infile" type="file" accept=".json"></label><button class="btn" id="backup">导出当前设计</button><p class="muted" id="importState" role="status"></p>');
 const list=$('list');
 const libraryMessage=(msg)=>{if($('importState'))say('importState',msg)};
 $('backup').onclick=()=>exportRecord(record());
 $('infile').onchange=async e=>{
  let file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   if(file.size>32e6)throw Error('导入文件不得超过 32MB。');
   const x=JSON.parse(await file.text());if(!list.isConnected||!modal.open)return;
   await applyRecord(x,{inModal:true})
  }catch(err){libraryMessage('未导入，原设计已保留。'+(err instanceof SyntaxError?'请选择有效的方案 JSON。':err.message||'请检查文件。'))}
 };
 let items=[];
 try{items=await storeOrder('getAll')}
 catch{libraryMessage('无法访问本地存储。仍可导入或导出 JSON。')}
 if(turn!==libTicket||!list.isConnected||!modal.open)return;
 list.replaceChildren();
 if(!items.length)list.textContent='暂无已保存的方案。搭配完成后点击「保存方案」。';
 for(const item of items.reverse()){
  const line=document.createElement('div');line.className='archiveItem';
  line.innerHTML='<img alt="方案缩略图"><div class="block"><b></b><small></small><div class="row"><button class="textbtn">导出</button><button class="textbtn">删除</button><button class="textbtn">实穿反馈</button></div></div><button class="btn">打开</button>';
  if(/^data:image\/(?:jpeg|png);base64,/.test(item.pic))line.querySelector('img').src=item.pic;
  line.querySelector('b').textContent=String(item.title);
  line.querySelector('small').textContent='第 '+item.edition+' 版 · '+(item.detail?.agreed?'已确认':'草稿')+' · '+item.date;
  let [ex,del,feedback,open]=line.querySelectorAll('button');
  ex.onclick=()=>exportRecord(item);
  del.onclick=async()=>{if(!confirm('删除这份本地方案？'))return;try{await storeOrder('delete',item.id);if(line.isConnected&&modal.open)library()}catch{libraryMessage('删除失败，原方案仍可导出。')}};
  feedback.onclick=()=>showFeedback(item);
  open.onclick=async()=>{try{await applyRecord(item,{inModal:true})}catch{libraryMessage('方案读取失败，请导出备份后核对记录。')}};
  list.append(line)
 }
}
function showFeedback(item){
 openBox('实穿回访','<img id="comparepic" alt="已保存的三维款式"><div id="historyText"></div><label>实际穿着及返修意见<textarea rows="3" maxlength="4000" id="after" placeholder="例如，衣摆刚好，前腿需要放宽"></textarea></label><div class="twos"><button id="reviewSave" class="btn">保存回访</button><button id="fix" class="btn main">开始改版</button></div><p class="muted" id="reviewState" role="status"></p>');
 $('comparepic').src=item.pic;$('after').value=item.review||'';
 say('historyText',item.summary+'\n'+(item.detail?.text||'待确认'));
 async function keep(fix){
  const block=$('reviewState'),next={...item,review:val('after')};
  if(fix&&!next.review){block.textContent='请先记录需要调整的位置。';$('after').focus();return}
  $('reviewSave').disabled=$('fix').disabled=true;
  try{
   await storeOrder('put',next);
   if(!modal.open||!block.isConnected)return;
   if(fix){await applyRecord(next,{inModal:true});$('req').value=[val('req'),'实穿反馈　'+next.review].filter(Boolean).join('\n');fit();tab(3)}
   else{modal.close();notify('已保存实穿反馈。')}
  }catch{block.textContent='保存失败，请保留回访内容并重试。'}
  finally{if(block.isConnected)$('reviewSave').disabled=$('fix').disabled=false}
 }
 on('reviewSave',()=>keep(false));on('fix',()=>keep(true))
}
on('orders',library);
function dialogOrder(){
 if(!model||savePending)return;
 if(state.kind===5&&!state.hat&&!state.tie&&!state.boot){notify('请先选择至少一件衣服或配饰。');tab(0);return}
 const report=sizing(),image=photo(true),captured=summary(),saved=readDraft(),identity=currentDesignKey();
 openBox('服装定制单','<img id="orderpic" alt="三维试穿预览"><div id="summary"></div><div class="note">预览用于核对外观。裁剪前请版师确认实际尺寸、面料和加放量。</div><div id="orderHealth" class="notice" role="status"></div><button class="btn" id="fixSizes">回到量体页补充</button><div class="twos"><label>最终版号<input id="sku" maxlength="96" placeholder="由版师填写"></label><label>报价与交期<input id="quote" maxlength="200" placeholder="金额与预计日期"></label></div><label>制作意见<textarea rows="3" maxlength="4000" id="opinion" placeholder="核对实测尺寸、工艺和修改要求"></textarea></label><label class="confirmRow"><input type="checkbox" id="maker">版师已核对本版工艺与尺寸</label><label class="confirmRow"><input type="checkbox" id="owner">宠主已核对字样、方案和报价</label><label>实穿反馈<textarea rows="2" maxlength="4000" id="review" placeholder="可在实穿后填写，发起下一版修改"></textarea></label><details id="hist"><summary>历史确认记录</summary><div id="historyText"></div></details><div class="twos"><button class="btn" id="paper">打印或存为 PDF</button><button class="btn primary" id="approve">保存确认版</button></div><p id="approvalStatus" class="muted" role="status"></p><p class="muted">本机同屏确认，不包含线上签约、支付和生产下单。</p>');
 const idFields=['sku','quote','opinion'],draftIds=[...idFields,'review'];
 const feedback=$('approvalStatus'),approve=$('approve');
 $('orderpic').src=image;say('summary',captured);$('hist').hidden=!prior.length;
 say('historyText',prior.map(x=>x.summary+'\n'+x.decision).join('\n——\n\n'));
 if(saved)for(const k of draftIds)$(k).value=saved[k]||'';
 const problem=report.invalid;
 $('fixSizes').hidden=!problem;
 let message=problem?report.text:saved?'已恢复本版未提交的内容，确认前请再次核对。':draft?'已更改设计或量体，请重新填写制作意见和报价。':'';
 $('orderHealth').hidden=!message;say('orderHealth',message);
 on('fixSizes',()=>{modal.close();tab(3);$(problem)?.focus()});
 function verify(){
  const complete=!problem&&idFields.every(val);
  if(!complete)$('maker').checked=false;
  $('maker').disabled=!complete;
  if(!$('maker').checked)$('owner').checked=false;
  $('owner').disabled=!$('maker').checked;
  approve.disabled=!$('owner').checked||savePending;
  const missing=idFields.filter(k=>!val(k)).map(k=>({sku:'版号',quote:'报价与交期',opinion:'制作意见'})[k]);
  feedback.textContent=problem?'请先核对量体和尺码表。':missing.length?'待补充'+missing.join('、')+'。':!$('maker').checked?'请版师先核对尺寸与工艺。':!$('owner').checked?'请宠主核对本版方案和报价。':'本版双方均已核对，可以保存。';
 }
 for(const k of draftIds)$(k).oninput=()=>{
  if(k!=='review')$('maker').checked=$('owner').checked=false;
  keepDraft(Object.fromEntries(draftIds.map(x=>[x,$(x).value])));verify()
 };
 $('maker').onchange=$('owner').onchange=verify;
 verify();
 function details(){
  const agreed=!problem&&identity===currentDesignKey()&&$('maker').checked&&$('owner').checked&&idFields.every(val);
  return {agreed,text:[agreed?'本版已同屏确认':'待确认草稿','版号　'+val('sku'),'报价与交期　'+val('quote'),'制作意见　'+val('opinion'),'实穿反馈　'+val('review')].join('\n')}
 }
 on('paper',async()=>{
  const doc=details(),im=new Image();im.src=image;
  try{await im.decode()}catch{feedback.textContent='试穿图片尚未准备好，请稍后重试。';return}
  if(!feedback.isConnected||!modal.open)return;
  $('print').replaceChildren(im,document.createTextNode('宠物服装定制单　'+new Date().toLocaleDateString('zh-CN')+'\n'+captured+'\n'+doc.text+'\n效果图仅供外观参考，开裁前需核定工艺与尺寸。'));
  modal.close();window.print()
 });
 on('approve',async()=>{
  if(savePending||approve.disabled)return;
  const info=details();
  if(!info.agreed){feedback.textContent='当前方案已发生变化，请重新打开定制单。';return}
  approve.disabled=true;
  const item={...record(image),summary:captured,detail:info,draft:null,review:val('review')};
  for(const k of [...draftIds,'maker','owner','paper'])$(k).disabled=true;
  const stored=await savePlan(item);
  if(stored){
    if(identity===currentDesignKey()){prior.push({summary:captured,decision:info.text});edition++;draft=null}
    if(feedback.isConnected&&modal.open)modal.close()
  }else if(feedback.isConnected){
    for(const k of [...draftIds,'paper'])$(k).disabled=false;
    verify();feedback.textContent='未写入本地记录，本版保留在页面中。请保存已导出的文件，或重试。'
  }
 })
}
on('sheetBtn',dialogOrder);
window.ready=false;
async function suggest(im){return nearest(await embed(im))}
on('matchBtn',()=>{
 openBox('用照片选犬模','<p class="muted">上传清晰的单犬全身照。视觉模型会在 3 个标准犬模中推荐相近外观，可手动更换。照片仅在本机分析，不会生成宠物专属扫描模型。</p><label class="file">选择宠物照片<input id="photoPick" type="file" accept="image/png,image/jpeg,image/webp"></label><img id="animalShot" alt="宠物原照" hidden><p id="matchStatus" role="status"></p><div class="matchPick"></div><button class="btn primary" id="useModel">使用选中的犬模</button>');
 let selected=state.dog,tid=0;
 function select(i){selected=i;setActive('.matchPick button',i)}
 dogs.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML='<img alt="" src="'+imgs['avatar'+i]+'">'+s;b.onclick=()=>select(i);document.querySelector('.matchPick').append(b)});select(selected);
 $('photoPick').onchange=async e=>{
 let file=e.target.files[0];if(!file)return;e.target.value='';let token=++tid,url=URL.createObjectURL(file),btn=$('useModel'),status=$('matchStatus');
 try{
 btn.disabled=true;status.textContent='正在本机比较外观…';if(file.size>20000000)throw Error();let im=await loadImg(url);
 if(!status.isConnected||tid!==token)return;
 let c=cvs(450,420),g=c.getContext('2d'),k=Math.min(450/im.width,420/im.height);g.drawImage(im,(450-im.width*k)/2,(420-im.height*k)/2,k*im.width,k*im.height);$('animalShot').src=c.toDataURL();$('animalShot').hidden=false;
 await new Promise(r=>setTimeout(r,45));let i=await suggest(im);if(!status.isConnected||tid!==token)return;
 select(i);status.textContent='推荐参考犬模　'+dogs[i]+' · 请核对体型和毛色'
 }catch{status.textContent='本次匹配未完成，可直接选择犬模。'}finally{URL.revokeObjectURL(url);if(token===tid)btn.disabled=false}
 };
 on('useModel',()=>{modal.close();all('.dogItem')[selected].click()})
});modal.addEventListener('close',()=>{if(!modal.open)contents.replaceChildren()});
;
let zone=0;
function paintColor(c){
 let p=[...palette()];p[zone]=c;state.paint=p;update()
}
function chips(id,arr,fn){arr.forEach((x,i)=>{let b=document.createElement('button');b.textContent=x;b.onclick=()=>fn(i);$(id).append(b)})}
function kind(n){
 state.kind=n;
 const v=[[85,3,3,10,5,5,2,1],[62,1,1,5,8,7,0,0],[94,7,6,13,7,10,4,2],[81,3,1,6,7,5,8,0],[78,9,6,14,12,1,5,2]][n];
 if(v)[state.len,state.ease,state.neck,state.band,state.arm,state.cover,state.flare,state.detail]=v
}
chips('kinds',kinds,i=>{saveUndo();kind(i);update()});
chips('zones',zones,i=>{zone=i;syncGear()});
chips('ornament',['无装饰','缝制皮标','金属背扣'],i=>{saveUndo();state.detail=i;update(2);if(i===2)aim(3);if(i===1)aim(1)});
for(let [key,group,names] of [['hat','hats',hats],['tie','ties',ties],['boot','shoes',boots]]){
 chips(group,names,i=>{saveUndo();state[key]=i;update(2);spin(false);aim(0)});
 let r=$(key+'Color');r.onpointerdown=saveUndo;r.oninput=e=>{state[key+'Color']=r.value;if(!state[key])state[key]=1;update(2)}
}
function syncGear(){
 for(let [id,n] of [['kinds',state.kind],['ornament',state.detail],['hats',state.hat],['shoes',state.boot],['ties',state.tie],['zones',zone]])setActive('#'+id+' button',n);
 for(let k of ['hatColor','tieColor','bootColor'])$(k).value=state[k];
 let c=palette()[zone];$('colorIn').value=c;say('colorText',c.toUpperCase());$('hatAdjust').hidden=!state.hat;
 all('.swatches button').forEach((e,i)=>{let active=c===colors[i][0];e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active));e.innerHTML=active?svg('check'):'';e.style.color=i===10||i===5?'#242424':'white'});
 for(let x of ['shapeBox','zoneBox','fabricBox','uploadButton'])$(x).hidden=state.kind===5;
 $('tint').checked=state.tint
}
$('colorIn').onpointerdown=saveUndo;
$('colorIn').oninput=e=>{let hex=e.target.value;let list=[...palette()];list[zone]=hex;state.paint=list;say('colorText',hex.toUpperCase());cancelAnimationFrame(task);task=requestAnimationFrame(()=>update())};
on('removeAll',()=>{saveUndo();state.hat=state.tie=state.boot=0;update()});
on('tint',()=>{saveUndo();state.tint=$('tint').checked;update(false)});
on('macro',()=>{spin(false);ctl.target.set(0,.13,.09);camera.position.set(1.7,.61,.28);ctl.update();setActive('[data-view]',-1);dirty=true});
function gearSummary(){return [state.kind===5?'无上衣':['分区颜色　'+zones.map((x,i)=>x+palette()[i]).join('　'),'领边 '+label('band')+'，前腿开口 '+label('arm')+'，侧腹 '+label('cover')+'，下摆外扩 '+label('flare')+'。以上数值为外观档位。'].join('\n'),state.hat?hats[state.hat]+' '+state.hatColor+' · 帽围 '+label('hatSize'):'',state.tie?ties[state.tie]+' '+state.tieColor:'',state.boot?boots[state.boot]+' '+state.bootColor:''].filter(Boolean).join('\n')}

const sets=[
['初雪散步',0,0,2,0,0,'#922436','#503424','#532918'],
['周末球场',1,1,1,4,0,'#214835','#b5381e','#855138'],
['山野徒步',2,2,3,1,1,'#68553a','#59391e','#6a3d1e'],
['格纹小镇',4,3,4,2,0,'#952323','#8c3119','#4d2520'],
['雏菊花园',3,4,0,2,0,'#8d6795','#d08777','#623935'],
['暖棕日常',0,5,1,3,2,'#62442c','#8d3327','#593820']
];
function suit(i){let [title,body,style,hat,tie,boot,hatColor,tieColor,bootColor]=sets[i];saveUndo();art=null;
 let {dog}=state;state={...initial,dog};chooseStyle(style);kind(body);Object.assign(state,{hat,tie,boot,hatColor,tieColor,bootColor});zone=0;spin(false);update();aim(0);tab(0)}
on('looksBtn',()=>{openBox('整套搭配','<p class="muted">选一套应用到当前犬模。可以在搭配后分别换色、调整版型，或撤销恢复原方案。</p><div id="looksGrid"></div>');
 sets.forEach(([name],i)=>{let b=document.createElement('button');b.className='suit';b.innerHTML='<img alt="" src="'+imgs['suit'+i]+'">'+name;b.onclick=()=>{modal.close();suit(i)};$('looksGrid').append(b)})});
;
let aligned=null;
function solveCamera(obs,w,h){
 if(!obs)return null;
 let m={};
 for(let [k,p] of Object.entries(obs)){let key=k.match(/joint_([a-z_]+)/)?.[1];if(key)m[key]=[p[0]*w,p[1]*h,p[2]]}
 let id=state.dog,cx=id===2?-.126:0;
 const points={nose:[[0,.438,.943],[0,.526,.93],[-.16,.54,.936]][id],heck:[cx,[.245,.22,.129][id],[.481,.452,.47][id]],tail_bottom:[cx,[.229,.233,.041][id],[-.685,-.788,-.72][id]]};
 for(let j of ['left','right']){
 let s=j==='left'?1:-1;
 points[j+'_eye']=[[s*.097,.557,.75],[s*.11,.63,.691],[-.166+s*.131,.70,.697]][id];
 points[j+'_front_paw']=[cx+s*[.205,.239,.286][id],-.819,[.38,.35,.364][id]];
 points[j+'_back_paw']=[cx+s*[.213,.23,.295][id],-.81,[-.72,-.79,-.75][id]]
 }
 let pairs=Object.entries(points).filter(([k])=>m[k]).map(([k,q])=>[new V(...q),m[k],/heck|bottom/.test(k)?1.95:m[k][2]]);
 if(pairs.length<5)return null;
 let best=null,sign=(m.heck?.[0]||0)<m.tail_bottom?.[0]?1:-1;
 for(let yaw=-54;yaw<=60;yaw+=6)for(let pitch=-4;pitch<44;pitch+=5){
 let cam=new T.PerspectiveCamera(31,1,.02,80),a=yaw*PI/180,b=pitch*PI/180;
 cam.position.set(sign*Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)).multiplyScalar(4.3);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 let list=pairs.map(([q,[X,Y],weight])=>{let p=q.clone().project(cam);return [p.x,-p.y,X,Y,weight]});
 let sx=0,sy=0,dx=0,dy=0,total=0;
 for(let [x,y,X,Y,f] of list){sx+=x*f;sy+=y*f;dx+=X*f;dy+=Y*f;total+=f}
 sx/=total;sy/=total;dx/=total;dy/=total;
 let cross=0,dot=0,l=0;
 for(let [x,y,X,Y,f] of list){x-=sx;y-=sy;X-=dx;Y-=dy;cross+=(x*Y-y*X)*f;dot+=(x*X+y*Y)*f;l+=(x*x+y*y)*f}
 let A=dot/l,B=cross/l;
 if(A<=0||Math.abs(B)>A*.67)continue;
 let error=0;
 let px=dx-A*sx+B*sy,py=dy-B*sx-A*sy;
 for(let [x,y,X,Y,f] of list)error+=f*((px+A*x-B*y-X)**2+(py+B*x+A*y-Y)**2);
 if(!best||error<best.error)best={error,yaw,pitch,sign,A,B,px,py}
 }
 if(!best||Math.sqrt(best.error/pairs.length)>Math.min(w,h)*.1)return null;
 return best
}
function calibrated(w,h,sideZoom){
 let {A,B,px,py,sign,yaw,pitch,initial}=aligned;
 let [p,q]=pins,[x,y]=initial;
 let start=Math.atan2((y[1]-x[1])*h,(y[0]-x[0])*w),end=Math.atan2((q[1]-p[1])*h,(q[0]-p[0])*w);
 let scale=sideZoom*Math.hypot((q[0]-p[0])*w,(q[1]-p[1])*h)/Math.max(1,Math.hypot((y[0]-x[0])*w,(y[1]-x[1])*h));
 let c=scale*Math.cos(end-start),s=scale*Math.sin(end-start);
 let u=px-x[0]*w,v=py-x[1]*h;
 px=p[0]*w+c*u-s*v;py=(p[1]+val('arLift')/200)*h+s*u+c*v;
 let a=A*c-B*s,b=B*c+A*s;
 let cam=new T.PerspectiveCamera(31,1,.02,80),theta=(yaw+(+val('arYaw')))*PI/180,phi=clip(pitch+(+val('arSpin')),-38,80)*PI/180;
 cam.position.set(sign*Math.cos(theta)*Math.cos(phi),Math.sin(phi),Math.sin(theta)*Math.cos(phi)).multiplyScalar(4.3);cam.lookAt(0,0,0);
 let warp=new T.Matrix4().set(2*a/w,2*b/w,0,2*px/w-1,-2*b/h,2*a/h,0,1-2*py/h,0,0,1,0,0,0,0,1);
 cam.projectionMatrix.premultiply(warp);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();return cam
}
const localKey=document.querySelector('meta[name=engine]').content,autoPose=localKey!=='offline';
async function apple(mode,im){
 let w=im.videoWidth||im.width,h=im.videoHeight||im.height,k=Math.min(1,(mode==='pose'?720:1200)/Math.max(w,h));
 let b=cvs(Math.round(w*k),Math.round(h*k));b.getContext('2d').drawImage(im,0,0,b.width,b.height);
 let file=await new Promise(r=>b.toBlob(r,mode==='pose'?'image/jpeg':'image/png',.84));
 let res=await fetch('/'+mode,{method:'POST',headers:{'X-Local':localKey},body:file,signal:AbortSignal.timeout(18000)});
 if(!res.ok)throw Error();return await res.json()
}
on('cutOut',async()=>{
 if(!art)return;
 let src=art;
 try{
 let img;
 if(autoPose){let result=await apple('cut',src);if(!result.png)return notify(result.error);img=await loadImg('data:image/png;base64,'+result.png)}
 else{
 let w=src.width,h=src.height,c=cvs(w,h),g=c.getContext('2d');g.drawImage(src,0,0);
 let pic=g.getImageData(0,0,w,h),data=pic.data,Q=new Int32Array(w*h),u=0,v=0,visited=new Uint8Array(w*h);
 let samples=[0,w-1,w*(h-1),w*h-1].filter(i=>data[4*i+3]>240).map(i=>[...data.slice(i*4,i*4+3)]);
 function mark(i){if(visited[i])return;visited[i]=1;
 if(data[i*4+3]<40||samples.some(s=>Math.abs(s[0]-data[i*4])+Math.abs(s[1]-data[i*4+1])+Math.abs(s[2]-data[i*4+2])<64)){data[i*4+3]=0;Q[v++]=i}}
 for(let k=0;k<w;k++){mark(k);mark(k+w*(h-1))}for(let k=0;k<h;k++){mark(k*w);mark(k*w+w-1)}
 while(u<v){let i=Q[u++];if(i>=w)mark(i-w);if(i<w*(h-1))mark(i+w);if(i%w!==0)mark(i-1);if(i%w!==w-1)mark(i+1)}
 if(v>=w*h*.92)return notify('主体与背景过于相似，请换一张有明显色差的图片。');
 g.putImageData(pic,0,0);img=await loadImg(c.toDataURL())
 }
 if(art!==src)return;saveUndo();art=img;update(false);notify('已移除背景，可撤销或更换图片。')
 }catch{notify('处理失败，已保留原图。')}
});
if(!autoPose)say('cutOut','去除纯色背景');
let shot=null,stream=null,liveTick=0,playing=false,runID=0,detectorBusy=false,poseValid=true,pins=[],drag=-1,livePhoto=null;
const vid=document.createElement('video');vid.muted=true;vid.playsInline=true;
function finishAR(){
 runID++;playing=false;cancelAnimationFrame(liveTick);
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null;
 modal.classList.remove('liveBox');shot=null;dirty=true;window.updateLight=true
}
modal.addEventListener('close',()=>{if(!modal.open)finishAR()});
window.addEventListener('pagehide',finishAR);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){modal.close();finishAR()}});
function computeOverlay(w,h){
 const [[x,y],[X,Y]]=pins,flip=X>=x?1:-1,dist=Math.hypot(X-x,Y-y);if(dist<.065)return;
 let sideZoom=+val('arSize')/100,angle=+val('arSpin')*PI/180;
 let cam=new T.OrthographicCamera(-1,1,1,-1,.02,12);
 let yaw=val('arYaw')*PI/180;cam.position.set(flip*Math.cos(angle)*Math.cos(yaw)*4,Math.sin(angle)*4,4*Math.sin(yaw));cam.lookAt(0,0,0);
 let d=state.dog,head=[.40,.36,.35][d],tail=[-.48,-.57,-.61][d],top=[.39,.32,.17][d],mid=d===2?-.126:0;
 const dx=(X-x)*w,dy=(Y-y)*h,scale=Math.hypot(dx,dy)/(head-tail)*sideZoom;
 cam.rotateZ(Math.atan2(dy*flip,dx*flip));cam.updateMatrixWorld();
 let anchor=new V(mid,top,head).applyMatrix4(cam.matrixWorldInverse);
 cam.left=anchor.x-x*w/scale;cam.right=cam.left+w/scale;cam.top=anchor.y+(y+(+val('arLift'))/200)*h/scale;cam.bottom=cam.top-h/scale;cam.updateProjectionMatrix();
 let oldSize=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),vis=outfit.visible,mask=model.children[0].material;
 const others=model.children.slice(1),extras=aligned&&$('allGear')?.checked?[]:outfit.children.filter(m=>['足饰','头饰'].includes(m.userData.zone));let c=cvs(w,h);
 try{
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);outfit.visible=true;shadeGroup.visible=floor.visible=false;
 mask.colorWrite=false;model.children[0].renderOrder=-3;others.forEach(o=>o.visible=false);extras.forEach(o=>o.visible=false);
 renderer.render(scene,aligned?calibrated(w,h,sideZoom):cam);c.getContext('2d').drawImage(renderer.domElement,0,0,w,h)
 }finally{
 mask.colorWrite=true;model.children[0].renderOrder=0;others.forEach(o=>o.visible=true);extras.forEach(o=>o.visible=true);
 shadeGroup.visible=floor.visible=true;outfit.visible=vis;
 renderer.setPixelRatio(ratio);renderer.setSize(oldSize.x,oldSize.y,false);dirty=true
 }
 return c
}
let cacheKey='',arLayer;
function paintAR(clean=false){
 const c=$('liveCanvas');if(!c||!shot)return;let w=c.width,h=c.height,g=c.getContext('2d');
 g.drawImage(shot,0,0,w,h);
 if(poseValid){
 let key=JSON.stringify([w,h,...pins,$('allGear')?.checked,val('arYaw'),val('arSize'),val('arLift'),val('arSpin')]);
 if(key!==cacheKey){arLayer=computeOverlay(w,h);cacheKey=key}
 if(arLayer)g.drawImage(arLayer,0,0,w,h);
 if(!clean&&$('showPins').checked)for(let i=0;i<2;i++){
 let r=clip(w/39,10,27),px=pins[i][0]*w,py=pins[i][1]*h;g.lineWidth=3;g.strokeStyle='#fff';g.fillStyle='#973818';g.beginPath();g.arc(px,py,r,0,TAU);g.fill();g.stroke();g.fillStyle='white';g.font='bold '+r*1.22+'px system-ui';g.textAlign='center';g.fillText(i?'尾':'颈',px,py+r*.4)
 }
 }
}
async function identifyPose(){
 if(!autoPose||detectorBusy||!shot)return;let id=runID;
 detectorBusy=true;
 try{
 let r=await apple('pose',shot);if(id!==runID||!modal.open||!$('liveCanvas'))return;
 if(!r.points||Math.hypot(r.points[2]-r.points[0],r.points[3]-r.points[1])<.1){
 poseValid=!stream;aligned=null;cacheKey='';say('liveInfo',stream?'未稳定识别到颈部和尾根，已隐藏衣物。':'无法自动定位，请手动拖动两个定位点。')
 }else{
 let next=[r.points.slice(0,2),r.points.slice(2)];pins=stream&&poseValid?next.map((p,i)=>p.map((x,j)=>pins[i][j]*.21+.79*x)):next;
 aligned=solveCamera(r.landmarks,$('liveCanvas').width,$('liveCanvas').height);if(aligned)aligned.initial=pins.map(p=>[...p]);$('gearCheck').hidden=!aligned;poseValid=true;say('liveInfo',aligned?'已对齐多处身体关键点，可以调整视角和大小。':'已识别颈部和尾根，可手动调整位置。')
 }
 paintAR()
 }catch{if(id===runID&&modal.open&&$('liveInfo')){poseValid=!stream;say('liveInfo','识别暂不可用，请定格后手动定位。')}}finally{detectorBusy=false}
}
async function beginFrame(im,live){
 shot=im;aligned=null;let c=$('liveCanvas'),w=im.videoWidth||im.width,h=im.videoHeight||im.height;
 if(!(w>0&&h>0&&w*h<=64000000))throw Error('素材尺寸不支持');let k=Math.min(1,(live?800:1800)/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);c.style.width='auto';c.style.maxWidth='100%';c.style.margin='auto';c.style.aspectRatio=w+'/'+h;
 $('cameraBox').hidden=$('liveKnobs').hidden=$('camTools').hidden=false;
 pins=[[.35,.41],[.71,.41]];poseValid=!autoPose||!live;cacheKey='';$('gearCheck').hidden=true;
 $('freeze').hidden=!live;$('liveSave').hidden=live;$('showPins').checked=!live||!autoPose;
 say('liveInfo',autoPose?'正在识别宠物…':'将「颈」放在颈后背线，「尾」放在尾根。当前使用手动定位。');
 paintAR();if(!live)await identifyPose()
}
on('liveBtn',()=>{
 if(state.kind===5&&!(state.tie||(autoPose&&(state.hat||state.boot))))return notify('请先选择一件衣服或颈饰。');
 spin(false);modal.classList.add('liveBox');
 openBox('实拍试穿','<p class="muted">选择单只宠物的侧身照片，或让宠物侧身站进镜头。默认展示衣服和颈饰。多点识别成功后还可试戴配饰。</p><div class="twos"><label class="file">选择照片<input id="liveFile" type="file" accept="image/png,image/jpeg,image/webp"></label><button class="btn" id="startCam">打开相机</button></div><div id="cameraBox" hidden><canvas id="liveCanvas"></canvas></div><div id="liveInfo"></div><div class="threes" id="liveKnobs" hidden><label>整体大小<input id="arSize" type="range" min="45" max="165" value="100"></label><label>上移或下移<input id="arLift" type="range" min="-50" max="50" value="0"></label><label>俯仰角<input id="arSpin" type="range" min="-30" max="50" value="0"></label><label>左右转向<input id="arYaw" type="range" min="-50" max="50" value="0"></label></div><div class="row spread" id="camTools" hidden><div class="line" id="dotSwitch"><input id="showPins" type="checkbox"><label for="showPins">定位点</label></div><div class="line" hidden id="gearCheck"><input type="checkbox" id="allGear"><label for="allGear">帽子和鞋袜</label></div><button class="btn" id="flip">交换颈尾</button><button id="freeze" class="btn primary">定格并关闭相机</button><button id="liveSave" class="btn primary">保存试穿图</button></div>');
 say('liveInfo',autoPose?'本机识别模式 · 摄像头画面只传给本机识别进程。':'手动定位模式 · Mac 版通过「启动本机识别」可启用相机自动跟随。');
 let c=$('liveCanvas');
 function where(e){let r=c.getBoundingClientRect();return [clip((e.clientX-r.left)/r.width),clip((e.clientY-r.top)/r.height)]}
 c.onpointerdown=e=>{if(!$('showPins').checked||stream&&autoPose)return;let [x,y]=where(e);drag=pins.findIndex(([a,b])=>Math.hypot(x-a,y-b)<.09);if(drag!==-1)c.setPointerCapture(e.pointerId)};
 c.onpointermove=e=>{if(drag>=0){pins[drag]=where(e);paintAR()}};c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>drag=-1;
 for(let f of ['allGear','arSize','arLift','arSpin','arYaw','showPins'])$(f).oninput=()=>paintAR();
 on('flip',()=>{aligned=null;pins.reverse();paintAR()});
 $('liveFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;if(f.size>20e6||!/^image\/(png|jpeg|webp)$/.test(f.type)){say('liveInfo','请选择不超过 20MB 的 JPG、PNG 或 WebP 图片。');return}stopStream();let u=URL.createObjectURL(f),id=runID;try{let im=await loadImg(u);if(id!==runID)return;await beginFrame(im,false);if(id===runID)livePhoto=im}catch{say('liveInfo','无法打开此图片。')}finally{URL.revokeObjectURL(u)}};
 function stopStream(){runID++;cancelAnimationFrame(liveTick);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;vid.srcObject=null;playing=false}
 on('startCam',async()=>{
 stopStream();let id=runID;
 try{
 let feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
 if(id!==runID||document.hidden||!modal.open){feed.getTracks().forEach(t=>t.stop());return}
 vid.srcObject=stream=feed;feed.getVideoTracks()[0].onended=()=>{if(stream===feed){stopStream();shot=null;$('cameraBox').hidden=$('liveKnobs').hidden=$('camTools').hidden=true;say('liveInfo','镜头已断开，可以重新打开相机或选择照片。')}};await vid.play();if(id!==runID)return;
 await beginFrame(vid,true);playing=true;let last=0;
 function tick(t){if(!playing||id!==runID)return;if(autoPose&&!detectorBusy&&t-last>140){identifyPose();last=t}paintAR();liveTick=requestAnimationFrame(tick)}
 tick(160)
 }catch{if(id===runID&&$('liveInfo')){stopStream();say('liveInfo','无法打开相机，请检查权限或使用照片。')}}
 });
 on('freeze',()=>{let im=cvs(c.width,c.height);im.getContext('2d').drawImage(vid,0,0,c.width,c.height);stopStream();shot=livePhoto=im;poseValid=true;$('freeze').hidden=true;$('liveSave').hidden=false;$('showPins').checked=true;say('liveInfo','已关闭相机，拖动圆点调整位置。');paintAR()});
 on('liveSave',()=>{paintAR(true);download('宠物实拍试穿.png',c.toDataURL());paintAR()});
 if(livePhoto)beginFrame(livePhoto,false)
});

;// 从当前三维场景独立渲染服饰。没有把犬模、量体数据或订单放入参考图。
function renderMerch(zone){
 const w=960,h=810,localCamera=new T.PerspectiveCamera(30,w/h,.02,20),box=new T.Box3();
 const vis=outfit.children.map(o=>o.visible),was=outfit.visible,original=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();
 let result='';
 try{
  outfit.visible=true;model.visible=false;floor.visible=false;shadeGroup.visible=false;
  outfit.children.forEach(o=>{const z=o.userData.zone||'衣服';o.visible=zone==='整套'||z===zone;if(o.visible)box.expandByObject(o)});
  if(box.isEmpty())return '';
  let p=box.getCenter(new V()),s=box.getSize(new V()),v=new V(.84,.46,.53).normalize(),r=Math.max(s.x,s.y,s.z);
  localCamera.position.copy(p).addScaledVector(v,r*2.16);localCamera.lookAt(p);
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.shadowMap.needsUpdate=true;renderer.render(scene,localCamera);
  let paper=cvs(w,h),g=paper.getContext('2d');g.fillStyle='#f5f3ed';g.fillRect(0,0,w,h);g.drawImage(renderer.domElement,0,0,w,h);
  result=paper.toDataURL('image/jpeg',.93)
 }finally{
  model.visible=floor.visible=shadeGroup.visible=true;outfit.visible=was;outfit.children.forEach((o,i)=>o.visible=vis[i]);
  renderer.setPixelRatio(ratio);renderer.setSize(original.x,original.y,false);window.updateLight=true;dirty=true
 }
 return result
}
function mirrorURL(){return /https?:/.test(location.protocol)?'/mirror':'AI宠物试衣镜.html'}
function keepDesign(){
 try{
  const x={uid:4,state:{...state},form:form(),edition,prior,draft:readDraft(),art:art?.src||'',tab:all('nav button').findIndex(b=>b.classList.contains('active'))};
  sessionStorage.setItem('joy-studio-return',JSON.stringify(x));return true
 }catch{
  try{sessionStorage.removeItem('joy-studio-return')}catch{}
  notify('当前设计暂存失败。请先保存方案，或单独导出参考图。');return false
 }
}
on('openMirror',()=>{
 if(!model||savePending)return;
 spin(false);
 const items=[...new Set(outfit.children.map(o=>o.userData.zone||'衣服'))];if(items.length>1)items.push('整套');
 openBox('带着搭配去试穿','<p class="muted">选择要生成参考图的部件。试衣镜会先在本机预览，确认后才连接 JoyAI。</p><div id="pieceChoose" class="chips"></div><img id="merch" alt="当前款式的三维参考图" style="width:100%;max-height:35vh;object-fit:contain;background:#f5f3ed;border-radius:15px"><div class="twos"><button id="dlMerch" class="btn">保存参考图</button><button id="copyMerch" class="btn primary">带入当前款</button></div><button id="seeJoy" class="btn">直接看实测回放</button><p class="muted">衣服和配饰分开试穿更容易保留细节。离线版如无法自动带入，可保存参考图再上传。</p>');
 let merch='',zone='';
 function choose(k){zone=k;merch=renderMerch(k);$('merch').src=merch;all('#pieceChoose button').forEach(b=>b.classList.toggle('active',b.textContent===k))}
 items.forEach(k=>{let b=document.createElement('button');b.textContent=k;b.onclick=()=>choose(k);$('pieceChoose').append(b)});
 if(items.length)choose(items[0]);else{$('merch').hidden=true;$('copyMerch').disabled=$('dlMerch').disabled=true}
 on('dlMerch',()=>download('服饰参考-'+zone+'.jpg',merch));
 on('copyMerch',()=>{
  if(!keepDesign())return;
  try{sessionStorage.setItem('pet-joy-outfit',JSON.stringify({ref:merch,zone}))}
  catch{try{sessionStorage.removeItem('pet-joy-outfit')}catch{};download('服饰参考-'+zone+'.jpg',merch);notify('暂存失败，请在试衣镜上传下载的参考图。');return}
  location.href=mirrorURL()+'#studio'
 });
 on('seeJoy',()=>{if(keepDesign())location.href=mirrorURL()})
});
async function restoreStudio(){
 if(location.hash!=='#resume')return false;
 try{
  let x=JSON.parse(sessionStorage.getItem('joy-studio-return')||'null');if(!x)return false;
  if(x.uid===3){
   const {uid,art:raw,...look}=x;
   x={state:look,art:raw,form:form(),edition:1,prior:[],tab:0}
  }else if(x.uid!==4)return false;
  await applyRecord(x,{resume:true});return true
 }catch{notify('未能恢复上次搭配。请尝试从「我的方案」打开。');return false}
}
async function startStudio(){
 try{
  await warmTextures();
  if(!await restoreStudio()){await dog(0);update()}
  draw();window.ready=true;$('loading').hidden=true;
  $('work').inert=false;document.querySelector('header').inert=false
 }catch(e){
  window.bootProblem('载入犬模失败。可重新载入，或直接打开 AI 试衣镜。');
  console.error('三维工作区加载失败',e)
 }
}
document.addEventListener('DOMContentLoaded',startStudio,{once:true});
// 公开的实物照片只作为参照。渲染区仍是可编辑、可导出的三维几何体。
const rawStyles=[
 ['蓝白手织','Sciencia58 · CC0','Dog_sweater_2.jpg','按实物下侧的双腿孔、海蓝色围边和粗针条带重绘。'],
 ['雪地夹克','Magda K · CC0','Dog_in_snow_jacket.jpg','参考雪地蓝夹克的黑色嵌条、金色爪印与背部轮廓。'],
 ['橘色绗缝','Savexig63 · CC0','Dog_wearing_warm_cloth.jpg','实拍只露出橙色绗缝与灰色绒领，背部结构按参考犬模推定。']
];
function realStyle(i){
 saveUndo();let item=i+6;
 if(state.kind===5)state.kind=0;
 chooseStyle(item);
 Object.assign(state,{kind:0,hat:0,tie:0,boot:0,detail:0,name:'',panel:false,repeat:false,tint:false});
 art=null;zone=0;update();tab(0);spin(false);aim(0);setActive('[data-view]',0)
}
function focusView(part){
 spin(false);let id=state.dog;let [x,y,z]=[[0,.566,.64],[0,.61,.62],[-.146,.665,.622]][id],cam,target;
 if(part==='head'){target=new V(x,y-.025,z-.05);cam=new V(.88,.13,1.17)}
 if(part==='hat'){target=new V(x,y+.198,z-.11);cam=new V(.78,.28,1.02)}
 if(part==='weave'){target=new V(x*.53,.10,.02);cam=new V(1.68,.5,.34)}
 if(part==='detail'){target=new V(x*.62,.10,.40-state.len*.0068);cam=new V(1.34,.325,-.04)}
 if(!target){aim(0);setActive('[data-view]',0);return}
 ctl.target.copy(target);camera.position.copy(target).add(cam.multiplyScalar(Math.max(1,1/camera.aspect)));
 ctl.update();setActive('[data-view]',-1);dirty=true;
}
let points4=['head','hat','weave','detail'];
all('#detailStrip button').forEach(b=>b.onclick=()=>focusView(b.dataset.part));
on('macro',()=>focusView('weave'));
on('showRef',()=>{
 const details=rawStyles.map((r,i)=>'<article class="refItem"><img alt="'+r[0]+'原片" src="'+photoReferences[i]+'"><div><strong>'+r[0]+'</strong><p class="small">'+r[3]+'</p><a class="small" href="https://commons.wikimedia.org/wiki/File:'+r[2]+'" target="_blank" rel="noopener noreferrer">'+r[1]+' ↗</a></div><button class="btn" id="loadRef'+i+'">试穿</button></article>').join('');
 openBox('实物参照与三维搭配','<p class="muted">实物摄影来自 Wikimedia Commons。选用一套搭配会切换版型并移除当前配饰，可以撤销。</p>'+details+'<article class="refItem"><img alt="赤柴侧脸" src="'+photoReferences[3]+'"><div><strong>赤柴的五官与被毛</strong><p class="small">参考黑色鼻镜、眼睑、白颊和竖耳。三维犬模为标准体型。</p><a class="small" href="https://commons.wikimedia.org/wiki/File:Redshibaurajiro.jpg" target="_blank" rel="noreferrer">Joseph S Clark · CC0 ↗</a></div></article>');
 rawStyles.forEach((r,i)=>on('loadRef'+i,()=>{modal.close();realStyle(i)}))
});
rawStyles.forEach((s,i)=>{let b=document.createElement('button');b.className='realOption';b.title='按实拍参考重新搭配';b.innerHTML='<img src="'+photoReferences[i]+'" alt=""><b>'+s[0]+'</b>';b.onclick=()=>realStyle(i);$('rawGrid').append(b)});
function syncActual(){setActive('.realOption',state.style-6)}
