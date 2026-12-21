function fillPairs(id,pairs){const box=$(id);box.replaceChildren();for(let row of pairs){for(let s of row){let span=document.createElement('span');span.textContent=s;box.append(span)}}}
function fullView(){return !!document.fullscreenElement||$('viewer').classList.contains('big')}
function fullChanged(){
 const yes=fullView();
 action('enterFull',yes?'contract':'expand');$('enterFull').ariaLabel=yes?'退出全屏':'全屏试衣镜';$('enterFull').title=$('enterFull').ariaLabel;
 document.body.style.overflow=yes?'hidden':'';
 show('haltLarge',isActive());draw()
}
async function closeFull(){
 if(document.fullscreenElement)await document.exitFullscreen();
 $('viewer').classList.remove('big');fullChanged()
}
click('enterFull',async()=>{
 if(fullView())return closeFull();
 try{await $('viewer').requestFullscreen()}catch{$('viewer').classList.add('big')}
 fullChanged()
});
document.addEventListener('fullscreenchange',fullChanged);
function nextGarment(direction){if(!busy&&!exporting)changeOutfit(((state.chosen<0?0:state.chosen)+direction+catalog.length)%catalog.length)}
let downAt=null;
canvas.onpointerdown=e=>{downAt=[e.clientX,e.clientY,performance.now()];canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=e=>{
 if(!downAt)return;const [x,y,t]=downAt;downAt=null;
 let dx=e.clientX-x,dy=e.clientY-y;
 if(performance.now()-t>1200)return;
 if(Math.abs(dx)>78&&Math.abs(dy)<Math.abs(dx)*.45)nextGarment(dx<0?1:-1);
 else if(Math.hypot(dx,dy)<9&&!isActive()&&!busy&&!exporting&&$('play').disabled===false)togglePlay()
};
canvas.onpointercancel=()=>downAt=null;
document.addEventListener('keydown',e=>{
 if(modal.open||busy||exporting||e.metaKey||e.ctrlKey||e.altKey||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName))return;
 if(e.code==='Escape'&&fullView()){closeFull();return}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();nextGarment(e.code==='ArrowRight'?1:-1)}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePlay()}
});
function modeLabel(){return state.view==='split'?'对比':state.view==='plain'?'原片':'试穿'}
function outputName(ext){return '宠物试衣镜-'+(state.animal==='cat'?'猫咪':'狗狗')+'-'+selection().name+'-'+modeLabel()+'-'+(portrait?'竖屏':'横屏')+'-'+Date.now()+'.'+ext}
async function takeStill(){
 const [a,b]=pair();if(!a||exporting||busy)return;
 let c=outputCanvas(true);compose(c,a,b,state.view,true);
 download(outputName('png'),await blobOf(c,1,'image/png'));if(fullView())screenAlert('照片已保存');else notice('已保存当前画面')
}
click('photo',takeStill);click('snapLarge',takeStill);
let cancelSave=null;
// 按帧设置显示时间。生成端的预热和本机解码耗时不写进成片。
async function saveVideo(){
 if(still||exporting||isActive()||!fb())return;
 let video=outputCanvas(),rate=state.status==='demo'?12:streamInfo?.fps||12;
 const settings={codec:'avc1.42001f',width:video.width,height:video.height,bitrate:4800000,framerate:rate,latencyMode:'realtime',avc:{format:'avc'}};
 let supported=false;
 if(typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'&&typeof Mp4Muxer!=='undefined'){
  try{supported=(await VideoEncoder.isConfigSupported(settings)).supported}catch{}
 }
 if(!supported)return fallbackVideo();
 if(still||exporting||isActive()||!fb())return;
 exporting=true;stopPlayback();interaction();
 let aborted=false,failed=false,oldTime=movie.currentTime,encoder,error=null,success=false;
 const isSample=state.status==='demo',total=isSample?demos[state.source].frames:archive.length;
 try{
  showSheet('保存'+modeLabel()+'视频','<div class="notice ok">正在本机按帧导出 MP4，不包含声音。请保持页面可见。</div><progress id="saving" value="0" max="100" style="width:100%"></progress><p id="savingText"></p><button id="cancelEncode" class="outline">取消保存</button>');
  cancelSave=()=>{aborted=true};onSheetDone=cancelSave;click('cancelEncode',()=>closeSheet());
  const target=new Mp4Muxer.ArrayBufferTarget();
  const muxer=new Mp4Muxer.Muxer({target,video:{codec:'avc',width:video.width,height:video.height,frameRate:rate},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  encoder=new VideoEncoder({output:(chunk,meta)=>{try{muxer.addVideoChunk(chunk,meta)}catch(e){error=e}},error:e=>error=e});encoder.configure(settings);
  let at=i=>Math.round(i*1e6/rate);
  for(let i=0;i<total;i++){
   if(aborted||document.hidden){aborted=true;break}
   if(error)throw error;
   let frames;
   if(isSample){await seek(movie,(i+.18)/rate);frames=[movie,movie]}else frames=await decodeFrame(archive[i]);
   try{if(aborted)break;compose(video,frames[0],frames[1],state.view,true)}
   finally{if(!isSample)frames.forEach(k=>k.close?.())}
   let vf=new VideoFrame(video,{timestamp:at(i),duration:at(i+1)-at(i)});
   try{encoder.encode(vf,{keyFrame:i%(rate*2)===0})}finally{vf.close()}
   if($('saving')){$('saving').value=(i+1)*100/total;put('savingText','已处理 '+(i+1)+' / '+total+' 帧')}
   if(encoder.encodeQueueSize>7)await encoder.flush();
   if(i%4===0)await sleep(0)
  }
  if(!aborted){
    await encoder.flush();if(error)throw error;muxer.finalize();
    if(!target.buffer||target.buffer.byteLength<1024)throw Error('无可导出的帧');
    download(outputName('mp4'),new Blob([target.buffer],{type:'video/mp4'}));success=true
  }
 }catch(e){failed=true}
 finally{
  if(encoder&&encoder.state!=='closed')encoder.close();
  if(onSheetDone===cancelSave)onSheetDone=null;
  if(isSample)try{await seek(movie,oldTime)}catch{}
  if(modal.open)closeSheet();exporting=false;cancelSave=null;interaction();draw()
 }
 if(failed&&!aborted){await sleep(50);return fallbackVideo()}
 if(success)notice('已导出 '+total+' 帧 MP4。')
}
async function fallbackVideo(){
 if(still||exporting||isActive()||!fb())return;
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return notice('当前浏览器不支持录制，请用新版 Chrome 保存视频。');
 const mime=['video/mp4;codecs=avc1.42001f','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(k=>MediaRecorder.isTypeSupported(k));
 if(!mime)return notice('当前设备没有可用的视频编码器。');
 exporting=true;stopPlayback();interaction();
 let src=outputCanvas(),ms,enc,chunks=[],aborted=false,oldTime=movie.currentTime,rate=state.status==='demo'?12:streamInfo?.fps||12;
 let total=state.status==='demo'?demos[state.source].frames:archive.length;
 const cleanupVideo=()=>{if(ms)ms.getTracks().forEach(t=>t.stop());exporting=false;cancelSave=null;interaction();draw()};
 try{
 showSheet('保存'+modeLabel()+'视频','<div class="notice ok">浏览器正使用兼容录制，处理速度会影响时长。请保持页面可见。</div><progress id="saving" value="0" max="100" style="width:100%"></progress><p id="savingText"></p><button id="cancelEncode" class="outline">取消保存</button>');
 cancelSave=()=>{aborted=true};onSheetDone=cancelSave;click('cancelEncode',()=>closeSheet());
 ms=src.captureStream(24);enc=new MediaRecorder(ms,{mimeType:mime,videoBitsPerSecond:4400000});
 const stopped=new Promise((resolve,reject)=>{enc.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};enc.onerror=()=>reject(Error('当前格式编码失败'));enc.onstop=resolve});
 let t0=0;
 for(let i=0;i<total;i++){
  if(aborted||document.hidden){aborted=true;break}
  let cur=[];
  if(state.status==='demo'){await seek(movie,(i+.15)/rate);cur=[movie,movie]}else cur=await decodeFrame(archive[i]);
  if(aborted){cur.forEach(im=>im.close?.());break}
  compose(src,cur[0],cur[1],state.view,true);
  if(i===0){enc.start();t0=performance.now();src.getContext('2d').fillRect(0,0,1,1)}
  if(state.status!=='demo')cur.forEach(im=>im.close?.());
  if($('saving')){$('saving').value=(i+1)*100/total;put('savingText','已处理 '+(i+1)+' / '+total+' 帧')}
  await sleep(Math.max(5,t0+(i+1)*1000/rate-performance.now()))
 }
 if(enc.state!=='inactive'){enc.stop();await stopped}
 if(!aborted&&chunks.length){let b=new Blob(chunks,{type:mime.split(';')[0]});download(outputName(mime.startsWith('video/mp4')?'mp4':'webm'),b);notice('视频已在本机导出。')}
 }catch(e){notice('视频保存未完成。请保持浏览器可见，或先保存照片。')}
 finally{if(enc&&enc.state!=='inactive')enc.stop();if(state.status==='demo')try{await seek(movie,oldTime)}catch{};if(modal.open)closeSheet();cleanupVideo()}
}
click('download',saveVideo);
click('about',()=>{
 showSheet('试衣镜怎么用','<p><b>先看实测</b>　播放黑猫或柴犬片段，或查看比格犬实拍照片。选择「对比」，左右拖动白线查看同一帧的变化。</p><p><b>再选输入</b>　可导入一段视频、一张照片，或打开相机。请尽量让宠物独自入镜。视频每轮最多截取 12 秒。</p><p><b>选衣并确认</b>　使用内置款或上传商品平铺图，核对左侧输入与参考图后开始。先申请 GPU 再预热，首帧可能等数十秒，公共演示可能没有可用额度。</p><p><b>镜面操作</b>　左右滑动或用方向键切换服饰，点相机拍照。Mac 本机版可选手势，挥掌换款，点赞拍照，OK 发起或结束。新连接需要明确确认。切换款式会重新生成。同一素材的已试款暂存在本页，切换素材或刷新会清空。</p><p><b>画面限制</b>　颜色、纹样、姿态或背景可能变化，生成结果无法判断实际松量。制作前请通过 3D 定制核对尺码和版号。</p>')
});

click('service',()=>{
 if(isActive())return;
 showSheet('JoyAI 服务设置','<label>推理服务<select id="backend"><option value="public">公开演示 · Hugging Face ZeroGPU</option><option value="self">自有服务器 · JoyAI-Video-Edit</option></select></label><div id="selfHost"><label>服务地址<input type="url" id="endpoint" placeholder="ws://127.0.0.1:8080/ws"></label><p class="muted">使用官方 WebSocket 服务。远程节点需使用 WSS，或通过 SSH 转发到本机。不要在地址中放密钥。</p></div><div id="resOptions"><label>输出分辨率<select id="profile"><option value="480">840 × 480</option><option value="720">1248 × 720（需服务端支持）</option></select></label></div><p class="notice" id="serverNote"></p><div class="row"><a href="https://huggingface.co/spaces/wxDai/joyai-video-edit" target="_blank" rel="noreferrer">官方体验 ↗</a><a href="https://github.com/jd-opensource/JoyAI-Video-Edit/blob/main/DEPLOYMENT.md" target="_blank" rel="noreferrer">部署说明 ↗</a></div><button class="primary" id="applyServer">应用设置</button>');
 $('backend').value=config.kind;$('endpoint').value=config.kind==='self'?config.server:'ws://127.0.0.1:8080/ws';$('profile').value=config.profile;
 function showHost(){let local=$('backend').value==='self';show('selfHost',local);show('resOptions',local);
 put('serverNote',local?'请先启动官方 GPU 推理服务，设置只在本页有效。这里不会自动购买算力。':'仅于开始时连接 wxdai-joyai-video-edit.hf.space。使用公开限时体验，无法保证可用性、延迟或稳定性。没有接入付款服务。')}
 $('backend').onchange=showHost;showHost();
 click('applyServer',()=>{
 try{let local=$('backend').value==='self',url=local?joyEndpoint($('endpoint').value):PUBLIC_JOY;
 config={server:url,profile:local?$('profile').value:'480',kind:url===PUBLIC_JOY?'public':'self',rate:12};detailsConfig();closeSheet();notice('设置已应用，尚未发送数据。')}catch(e){notice('地址无效。可填写本机 ws://127.0.0.1:8080/ws 或加密的 wss:// 服务地址。')}
 })
});
click('evidence',()=>{
 if(state.status==='demo'){
 if(demos[state.source]?.run)return presentRun(demos[state.source].run);
 if(state.source==='beagle'){
   showSheet('实测记录','<div class="pairPreview"><img id="petMaskSample" alt="本次发给模型的分离图"><img id="garmentBeagle" alt="商品参考图"></div><div class="pairs" id="reportRows"></div><p class="notice">原照先在 Mac 上分离犬体，再发送灰底宠物和格纹参考图，将模型输出按原犬体遮罩合成。画面用于选款，格纹和真实纸样可能不同。</p><button id="linkInfo" class="outline">查看模型与来源</button>');
   $('petMaskSample').src=assets.beagleInput;$('garmentBeagle').src=assets.ref3;
   fillPairs('reportRows',[['来源','公开授权比格犬实拍'],['模型','JoyAI-Video-Edit 官方服务'],['输入','9 帧同一照片 + 格纹背心'],['输出','返回 9 帧，显示首帧与原背景的合成结果'],['连接至首帧','约 25.1 秒'],['模型启动至首帧','约 4.8 秒']]);
   click('linkInfo',sources);return
 }
 const isCat=state.source==='cat';
 showSheet('实测记录','<div class="pairs" id="reportRows"></div><p id="caution" class="notice"></p><p class="muted">首帧等待包含连接、排队和预热。回放按源帧编号配对，剔除了等待，不代表推理帧率或实时延迟。网络和共享 GPU 负载会改变表现。</p><button class="outline" id="linkInfo">查看模型与来源</button>');
 fillPairs('reportRows',[['模型','JoyAI-Video-Edit · 官方公开演示'],['输入',isCat?'黑猫室外实拍，公开许可片段':'3D 柴犬裸模绕拍'],['方式',isCat?'服装参考图 + 编辑指令':'单独使用编辑指令'],['画幅','840 × 480'],['生成结果',isCat?'105 帧（对应连续 105 个输入）':'64 帧（帧号有跳跃）'],['回放时长',isCat?'8.75 秒':'5.33 秒'],['连接至首帧',isCat?'约 26.5 秒':'约 24.5 秒'],['首个输入到结果',isCat?'约 5.7 秒':'约 4.6 秒']]);
 put('caution',isCat?'参考图中的绿白色、领口和腿孔总体可辨。条纹数量、宽度与背景纹理有变化。':'文字要求背心，生成结果出现了袖子。原始输入来自标准犬模，未经真实犬只验证。');
 click('linkInfo',sources)
 }else if(streamInfo){
 showSheet('本轮生成记录','<div class="pairs" id="reportRows"></div><p class="muted">延迟从发送开始估算，包含网络传输和推理。新生成画面只在当前页面内保留，请及时保存。</p>');
 fillPairs('reportRows',[['来源',streamInfo.source],['模型服务',streamInfo.public?'JoyAI 公开演示':'自有 JoyAI 地址'],['服饰',streamInfo.title],['引导方式',streamInfo.mode],['输入区域',streamInfo.protect?'宠物区域':'完整画面'],['本轮返回',streamInfo.received+' 帧'],['开始到首帧',fmt(streamInfo.totalFirst)],['首帧等待',fmt(streamInfo.first)],['编辑要求',streamInfo.rawPrompt],['结束原因',streamInfo.reason]])
 }
});
function sources(){
 showSheet('模型与素材来源','<a href="https://github.com/jd-opensource/JoyAI-Video-Edit" rel="noreferrer" target="_blank">JoyAI-Video-Edit · 官方项目 ↗</a><a href="https://huggingface.co/jdopensource/JoyAI-Video-Edit" rel="noreferrer" target="_blank">模型权重 ↗</a><a href="https://huggingface.co/spaces/wxDai/joyai-video-edit" target="_blank" rel="noreferrer">官方演示 · wxDai ↗</a><a href="https://commons.wikimedia.org/wiki/File:Black_Cat_walking.webm" target="_blank" rel="noreferrer">黑猫实拍 · Dzkouslavia，CC0 ↗</a><a href="https://commons.wikimedia.org/wiki/File:Beagle-dog.jpg" target="_blank" rel="noreferrer">比格犬实拍 · Karen Arnold，CC0 ↗</a><a href="https://mint.gg/free-3d-models/shiba-inu-dog" rel="noreferrer" target="_blank">柴犬模型 · Mint，CC0 ↗</a><a href="https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter" target="_blank" rel="noreferrer">本机分割 · MediaPipe / DeepLab ↗</a><a href="https://developer.apple.com/videos/play/wwdc2023/10045/" target="_blank" rel="noreferrer">Mac 宠物识别 · Apple Vision ↗</a><p class="muted">前六款为本地 3D 服装渲染，实物照片可点大图查看来源。演示输出来自真实云端推理，不含抖音画面。此应用独立开发，没有获得原作者网站的私有代码。</p>')
}
click('referenceLinks',sources);
$('beagleThumb').src=assets.beagle;$('catThumb').src=assets.cat;$('dogThumb').src=assets.dog;
detailsConfig();show('haltLarge',false);
function followPreview(first=false){
 if(isActive()||busy||exporting)return;
 const id=location.hash.slice(1);
 if(id==='lab'){if(first)sample('cat');openTrials();return}
 if(modal.open)closeSheet();
 if(Object.hasOwn(demos,id))sample(id);
 else if(id==='studio'){if(first)sample('cat');if(!fromStudio())notice('当前浏览器没有跨页参考图。可用「上传商品图」手动选择。',5500)}
 else if(first)sample('cat')
}
followPreview(true);
window.addEventListener('hashchange',()=>followPreview());
