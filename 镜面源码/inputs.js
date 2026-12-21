// 对私有素材先做本地预览，只有明确同意后才开始视频传输。
const petGuard=new PetMatte();
let checkGen=0,refGen=0,gestureId=null,pickGeneration=0,camTransition=false,gestureState=null;
function guardHint(){
 $('guardLine').classList.toggle('dangerText',!state.protect);
 put('guardLine',state.protect?(nativeEnabled?'在本机分离宠物，识别不清或检测到多只时会暂停发送。':'使用浏览器分离猫狗，遮挡、快速转身或毛色相近会影响识别。'):'完整画面会传给所选服务。仅在你有权分享、且没有其他人或隐私内容时使用。');
 show('maskHint',false);$('protect').checked=state.protect
}
async function nativeRequest(path,c,w=384){
 let x=surface(w,Math.max(1,Math.round(c.height*w/c.width)));x.getContext('2d').drawImage(c,0,0,x.width,x.height);
 const r=await fetch('/'+path,{method:'POST',headers:{'X-Local':nativeKey},body:await blobOf(x,.9),signal:AbortSignal.timeout(9000),cache:'no-store'});
 if(!r.ok)throw Error('本机服务不可用，请重新启动本机识别。');return r.json()
}
async function maskFor(c){
 if(!state.protect)return null;
 let info;
 if(nativeEnabled){
  info=await nativeRequest('matte',c);
  if(info.error)throw Error('本机分离服务未能识别此画面。');
  if(info.ok){
   if(!Number.isInteger(info.w)||!Number.isInteger(info.h)||info.w>800||info.h>800||info.w<=0||info.h<=0)throw Error('分割尺寸无效。');
   info.mask=Uint8Array.from(atob(info.bytes),s=>s.charCodeAt(0));delete info.bytes;
   if(info.mask.length!==info.w*info.h)throw Error('分割结果不完整。')
  }
 }else info=await petGuard.infer(c);
 if(!info?.ok)return {ok:false,why:info?.why||'正在等待目标宠物入镜。'};
 return info
}
function drawMask(input,info){
 let c=$('maskView'),g=c.getContext('2d');g.fillStyle='#eceae5';g.fillRect(0,0,c.width,c.height);
 if(!info||info.ok)g.drawImage(input,0,0,c.width,c.height);
 put('maskDetails',!info?'已选择完整画面。':info.ok?'浅色区域已遮挡。请确认没有多余的人物或隐私内容。':info.why+' 当前帧不会发出。');show('maskHint',true)
}
$('protect').onchange=()=>{++checkGen;state.protect=$('protect').checked;guardHint();if(state.status==='returned')resetView('处理方式已改变，等待再次生成。')};
click('checkGuard',async()=>{
 let token=srcGeneration,attempt=++checkGen;if(!footageReady())return;
 $('checkGuard').disabled=true;put('guardLine','正在检查当前帧…');
 try{
 let src=sourceFrame(...dimensions()),info=await maskFor(src);if(token!==srcGeneration||attempt!==checkGen||busy||isActive())return;
 guardHint();drawMask(info?.ok?applyMask(src,info,true):src,info)
 }catch(e){if(token===srcGeneration&&attempt===checkGen)put('guardLine','无法在当前设备上分离宠物，未发送任何画面。请使用本机识别版。')}
 finally{interaction()}
});
clip.addEventListener('resize',()=>{if(!isActive()&&!busy&&state.status==='source'&&!isExample()){orient();draw()}});
function setSource(type,label){
 const keepPrompt=$('prompt').value.trim()!==localPrompt()&&!isExample();
 state.animal=null;if(!keepPrompt)$('prompt').value=localPrompt();
 state.source=type;state.sourceLabel=label;state.flip=false;$('flipCam').classList.remove('chosen');
 state.protect=true;petGuard.tracked=.5;guardHint();
 show('gestureLabel',nativeEnabled&&!!stream);
 resetView(type==='file'?'已载入本地素材。支持照片或视频，单次最多生成 12 秒。':'相机只在本地预览，确认后才连接模型。');
 show('maskHint',false);showBusy();show('hud',false)
}
click('upload',()=>$('mediaFile').click());
function revokeInput(){if(sourceURL)URL.revokeObjectURL(sourceURL);sourceURL=null}
$('mediaFile').onchange=async e=>{
 let f=e.target.files?.[0];e.target.value='';if(!f||isActive()||busy||exporting)return;
 if(f.size>360*1024*1024)return notice('请选择小于 360MB 的文件。');
 const url=URL.createObjectURL(f),isPic=f.type.startsWith('image/')||/\.(png|jpe?g|webp)$/i.test(f.name);
 const job=++pickGeneration;
 try{
 let image;
 if(isPic){image=await asImage(url);if(image.width*image.height>64000000)throw Error('图片像素过多，请缩小图片再试。');if(image.width<32||image.height<32)throw Error('图片过小。')}
 else{
 let probe=document.createElement('video');probe.muted=true;probe.playsInline=true;probe.preload='auto';let p=waitMedia(probe,'loadeddata',13000);probe.src=url;await p;
 if(!Number.isFinite(probe.duration)||probe.duration<.12)throw Error('视频缺少完整时长或片段过短。');probe.pause();probe.removeAttribute('src');probe.load()
 }
 if(job!==pickGeneration||isActive()||busy||exporting){URL.revokeObjectURL(url);return}
 cleanup(true);sourceURL=url;
 if(isPic)still=image;
 else{let p=waitMedia(clip,'loadeddata');clip.src=url;clip.loop=false;clip.muted=true;await p;if(job!==pickGeneration)return}
 setSource('file',isPic?'我的宠物照':'我的视频')
 }catch(e){URL.revokeObjectURL(url);if(job===pickGeneration){if(!footageReady())sample('cat');notice(e.message||'素材暂不可用')}}
};
function stopCamera(){
 clearTimeout(gestureId);gestureId=null;gestureState=null;
 if(stream){const tracks=stream.getTracks();stream=null;for(let t of tracks)t.stop()}
 if(clip.srcObject)clip.srcObject=null;$('gestureToggle').checked=false
}
async function enableCamera(swap=false){
 if(camTransition||isActive()||busy||exporting)return;
 if(!navigator.mediaDevices?.getUserMedia)return notice('浏览器不支持相机，请在 localhost 或 HTTPS 使用新版浏览器。');
 const job=++pickGeneration;camTransition=true;
 try{
 let direction=swap?(state.face==='environment'?'user':'environment'):state.face;
 let camera=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:innerWidth<innerHeight?720:1280},height:{ideal:innerWidth<innerHeight?1280:720},facingMode:{ideal:direction}},audio:false});
 if(job!==pickGeneration||isActive()||busy||exporting||document.hidden){camera.getTracks().forEach(t=>t.stop());return}
 cleanup(true);stream=camera;state.face=direction;clip.srcObject=camera;clip.muted=true;clip.loop=false;
 let track=camera.getVideoTracks()[0];
 track.onended=()=>{if(stream===camera)leaveCamera('相机已断开。')};
 await clip.play();if(stream!==camera)return;
 if(job!==pickGeneration||document.hidden){leaveCamera();return}
 setSource('camera','镜头预览');if(direction==='user')$('flipCam').click()
 }catch(e){
 if(stream&&stream===clip.srcObject&&(clip.paused||clip.readyState<2))leaveCamera();
 notice('无法打开相机，请确认浏览器权限。也可以导入视频。')
 }finally{camTransition=false}
}
click('webcam',()=>enableCamera());click('swapCamera',()=>enableCamera(true));
function leaveCamera(message='相机已关闭。'){
 ++pickGeneration;++checkGen;
 if((archive.length||memoryLooks.length)&&stream&&clip.readyState>=2){
   try{lastCameraFrame=sourceFrame(...dimensions())}catch{lastCameraFrame=null}
 }
 if(busy&&modal.open)closeSheet();
 stopCamera();
 if(isActive())link.stop('相机已关闭。');
 if(state.status==='returned'&&archive.length){interaction();show('cameraSettings',false);$('start').disabled=true;show('guardBox',false);show('clearSource',true)}
 else if(!busy&&memoryLooks.length){restoreLook(memoryLooks[0])}
 else if(!busy)sample('cat');
 if(message)notice(message)
}
click('offCamera',()=>leaveCamera());
function leavePage(){
 pickGeneration++;++refGen;checkGen++;if(busy&&modal.open)closeSheet();if(isActive())link.stop('页面已隐藏，停止向模型发送画面。');if(stream)leaveCamera();
}
window.addEventListener('pagehide',leavePage);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPlayback();leavePage()}});
function applyCustom(url,title,desc='服饰参考图'){
 if(!url||!url.startsWith('data:image/'))return;
 state.special={ref:url,name:title,color:'自选款',cut:desc,en:''};state.chosen=-1;state.useRef=true;chooseDisplay();$('prompt').value=localPrompt();resetView('将按新的参考图试穿，商品细节可能与实物不同。')
}
click('refUpload',()=>$('referenceFile').click());
$('referenceFile').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f||busy||exporting||isActive())return;
 if(f.size>20e6||!['image/jpeg','image/png','image/webp'].includes(f.type))return notice('请使用 20MB 内的 JPG、PNG 或 WebP 图片。');
 let refTicket=++refGen,origin=srcGeneration,url=URL.createObjectURL(f);
 try{
 let im=await asImage(url);if(im.width<24||im.height<24||im.width*im.height>64000000)throw Error('请使用清晰且分辨率适中的单件商品图片。');const k=Math.min(1,896/Math.max(im.width,im.height)),ref=scaledCopy(im,Math.max(1,Math.round(im.width*k)),Math.max(1,Math.round(im.height*k)));
 if(!isActive()&&!busy&&!exporting&&origin===srcGeneration&&refTicket===refGen)applyCustom(ref.toDataURL('image/jpeg',.92),'我的商品图')
 }catch(e){notice(e.message||'无法读取商品图。')}finally{URL.revokeObjectURL(url)}
};
function studioAddress(){
 return (location.protocol.startsWith('http')?'/':'三维试穿.html')+'#resume'
}
$('toStudio').href=studioAddress();
$('toStudio').onclick=e=>{if(isActive()||busy||exporting){e.preventDefault();notice('请先结束本次处理。')}};
click('toLive',()=>{if(!isActive()&&!busy&&!exporting)$('screen').scrollIntoView({block:'nearest'})});
function fromStudio(){
 let snapshot;
 try{snapshot=JSON.parse(sessionStorage.getItem('pet-joy-outfit')||'null')}catch{}
 if(!snapshot||!snapshot.ref?.startsWith('data:image/jpeg;base64,')||snapshot.ref.length>2500000)return false;
 applyCustom(snapshot.ref,'我的 3D 搭配',snapshot.zone||'服装渲染图');return true
}
click('useStudio',()=>{
 if(fromStudio()){notice('已导入最近一次从 3D 定制送来的搭配。');return}
 showSheet('从 3D 定制带入服装','<p>在 3D 定制中搭配好衣服，点击顶部「AI 试衣镜」，再选择「带入当前款」。衣服会单独渲染成参考图，不会包含犬模。</p><p>文件版如果无法跨页读取，可先在 3D 页面保存参考图，然后在试衣镜中上传。</p><a id="go3d">前往 3D 定制 ↗</a>');$('go3d').href=studioAddress()
});
function beginGesture(){
 if(!nativeEnabled||!$('gestureToggle').checked||!stream)return;
 clearTimeout(gestureId);let token=srcGeneration;
 gestureState={last:0,x:0,hands:0};
 async function scan(){
  if(!stream||token!==srcGeneration||!$('gestureToggle').checked||!gestureState)return;
  if(modal.open||busy){gestureId=setTimeout(scan,350);return}
  try{
   let c=sourceFrame(...(portrait?[256,448]:[448,256])),r=await nativeRequest('hand',c,368);
   if(!stream||token!==srcGeneration||!$('gestureToggle').checked||!gestureState)return;
   let gs=gestureState,t=performance.now(),pos=state.flip?1-r.x:r.x;
   if(r.kind!==gs.kind){gs.kind=r.kind;gs.hands=0;gs.x=pos;gs.since=t}
   gs.hands++;
   if(r.kind==='none'&&gs.hands>=2)gs.latch='';
   if(t-gs.last>1550&&gs.latch!==r.kind){
    if(r.kind==='open'&&t-gs.since<1500&&Math.abs(pos-gs.x)>.18){
      gs.last=t;gs.x=pos;nextGarment(pos<gs.x?1:-1);screenAlert('已切换到'+selection().name)
    }else if(r.kind==='thumb'&&gs.hands>=3&&fb()&&!busy){
      gs.last=t;gs.latch=r.kind;$('photo').click();screenAlert('试穿照已保存')
    }else if(r.kind==='ok'&&gs.hands>=3){
      gs.last=t;gs.latch=r.kind;if(isActive())link.stop('已用手势停止试穿。');else $('start').click()
    }
   }
   if(t-gs.since>1500){gs.x=pos;gs.since=t}
  }catch{}
  gestureId=setTimeout(scan,135)
 }
 scan()
}
$('gestureToggle').onchange=()=>{if($('gestureToggle').checked){notice('左右挥掌切款，点赞拍照，OK 手势发起或停止试穿。启动仍需确认。',5500);beginGesture()}else{clearTimeout(gestureId);gestureState=null}};

let segmentStart=0;
function updateClipControls(){
 const actualFile=isVideo()&&Number.isFinite(clip.duration);
 show('videoCheck',actualFile&&state.status==='source'&&!isActive());
 $('checkClip').disabled=busy||exporting;
 $('chooseAt').disabled=busy||exporting;
 $('clipTop').disabled=busy||exporting;
 if(actualFile)put('startAt',segmentStart.toFixed(1)+'–'+Math.min(clip.duration,segmentStart+12).toFixed(1)+' 秒')
}
async function startingHere(t){
 if(!isVideo()||isActive()||busy)return;
 const id=srcGeneration;
 clip.pause();segmentStart=Math.round(clamp(t,0,Math.max(0,clip.duration-.82))*12)/12;
 try{await seek(clip,segmentStart);if(id!==srcGeneration)return;draw();position();updateClipControls();show('maskHint',false);report('已选起点，确认发送后从此处处理，最长 12 秒。')}catch{notice('无法定位到该帧。')}
}
click('chooseAt',()=>startingHere(clip.currentTime));click('clipTop',()=>startingHere(0));
click('checkClip',async()=>{
 if(!isVideo()||!sourceURL||isActive()||busy)return;
 const id=srcGeneration;
 const vid=document.createElement('video');vid.muted=true;vid.playsInline=true;vid.preload='auto';
 let ended=false;
 showSheet('检查视频中的宠物画面','<p>在本机抽查 6 帧。点击清楚的画面，设为试穿起点。这一步不连接 JoyAI。</p><div id="sampleFrames"></div><p class="notice" id="checkOutcome">正在读取本机画面…</p>');
 onSheetDone=()=>{ended=true;vid.pause();vid.removeAttribute('src');vid.load()};
 try{
  const p=waitMedia(vid,'loadeddata',10000);vid.src=sourceURL;await p;
  let list=$('sampleFrames'),seen=0,poseOK=0;
  for(let i=0;i<6;i++){
   if(ended||id!==srcGeneration)break;
   let t=Math.max(0,(vid.duration-.82)*i/5);await seek(vid,t);
   if(ended||id!==srcGeneration)break;
   let v=scaledCopy(vid,...dimensions()),m=nativeEnabled?await nativeRequest('matte',v):await petGuard.infer(v);
   let pose=m.ok&&nativeEnabled?await nativeRequest('pose',v,portrait?480:840):null;
   if(ended||id!==srcGeneration)break;
   if(m.ok)seen++;
   if(pose?.points)poseOK++;
   let b=document.createElement('button'),tag=document.createElement('small');
   b.onclick=()=>{closeSheet();startingHere(t)};
   tag.textContent=t.toFixed(1)+' 秒 · '+(!m.ok?'识别不稳':nativeEnabled?(pose?.points?'颈尾可见':'需核对躯干'):'已分离');
   tag.className=m.ok&&(!nativeEnabled||!!pose?.points)?'passed':'doubt';
   b.append(v,tag);list.append(b);
   put('checkOutcome','已检查 '+(i+1)+' / 6 帧')
  }
  if(!ended&&id===srcGeneration){
   let summary='检测到单只宠物 '+seen+' / 6 帧。'+(nativeEnabled?'颈尾可见 '+poseOK+' / 6 帧。':'');
   put('checkOutcome',summary+(seen<4?'遮挡、距离或视角可能影响生成，建议重新选择视频。':nativeEnabled&&poseOK<=2?'躯干定位不稳，建议换一段站姿或侧身视频。':'优先选择身体完整、未被前腿遮挡的侧面画面。'))
  }
 }catch{if(!ended)put('checkOutcome','当前浏览器无法检查这段视频，可手动选择清楚的起始帧。')}
});
