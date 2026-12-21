// 处理分层：本机源帧、实际发出的图像、云端输出。按服务器返回的 source_seq 逐帧配对。
let pending=new Map(),epoch=0,lastId=0,seen=new Set(),reportStart=0;
let stopAfter=null,lastSent=null,latestLatency=null,streamStarted=0,firstAt=0,readiness=0;
let sourceCursor=0,sourceLimit=144,sampleRate=12,smartPause=false,prepTicket=0;
let currentOrder=null,previewPayload=null;
const guardFail='当前无法可靠分离宠物，未发送这一帧。';
function detailsConfig(){
 const publicMode=config.kind==='public';
 put('provider',publicMode?'JoyAI 官方公开体验':'自有 JoyAI 服务');
 formatLabel();
 put('linkName',publicMode?'JoyAI':'自有服务')
}
function releasePending(){
 pending.clear();seen.clear();lastId=0;sourceCursor=0;streamStarted=0;firstAt=0;reportStart=0;latestLatency=null;
 clearTimeout(stopAfter);stopAfter=null;lastSent=null;previewPayload=null
}
function fmt(ms){return (ms/1000).toFixed(1)+' 秒'}
async function decodeFrame(item){
 let [src,out]=await Promise.all([createImageBitmap(item.src),createImageBitmap(item.out)]);
 if(item.mask){
  const m=item.mask,c=surface(out.width,out.height),a=c.getContext('2d');
  a.drawImage(out,0,0);a.globalCompositeOperation='destination-in';
  // 羽化只作用在模型输出层，保留被遮挡的人物和背景。
  if('filter' in a)a.filter='blur(2px)';
  a.drawImage(stencil(m),0,0,c.width,c.height);a.filter='none';
  a.drawImage(stencil(m),0,0,c.width,c.height);a.globalCompositeOperation='destination-over';
  a.drawImage(src,0,0,c.width,c.height);out.close();out=await createImageBitmap(c)
 }
 return [src,out]
}
function stats(){
 if(!streamInfo)return;
 show('metricBar');
 put('metricOne',streamInfo.first?('首帧 '+fmt(streamInfo.first)):'等待首帧');
 put('metricTwo','已生成 '+archive.length+' 帧');put('metricThree',latestLatency==null?'':('最近延迟 '+fmt(latestLatency)))
}
function collect(jobId){
 return async (blob,meta,seq,c)=>{
  const source=pending.get(meta.source_seq);
  if(jobId!==epoch||c!==link||!source||seen.has(meta.source_seq))return;
  pending.delete(meta.source_seq);seen.add(meta.source_seq);
  const item={src:source.src,mask:source.mask,out:blob,id:meta.source_seq,time:source.time};
  const ticket=c.sid,pair=await decodeFrame(item);
  if(c!==link||c.finished||ticket!==c.sid||jobId!==epoch){pair[0].close();pair[1].close();return}
  archive.push(item);
  if(item.id<=lastId){pair[0].close();pair[1].close();return}
  lastId=item.id;
  if(!firstAt){
    firstAt=performance.now();streamInfo.first=firstAt-streamStarted;streamInfo.totalFirst=firstAt-reportStart;
    showBusy();mark('live','实时生成');outputLive=true;state.status='returned';put('stamp','JoyAI · 实时生成');
    state.view='edited';interaction();showMode('edited');
    report('当前是模型返回的画面，停止后可逐帧对比并保存。');
    note(state.protect?'只发送通过检查的宠物区域。换款将重启本轮编辑。':'整幅画面正在发送。切换预置款会重新生成。')
  }
  latestLatency=Math.max(0,Date.now()-item.time);
  releasePair();[cleanSource,cleanResult]=pair;showing=archive.length-1;draw();stats();
  if(archive.length>=sourceLimit||still&&archive.length>=9){c.stop('本次生成已完成。')}
 }
}
function updateError(message){
 showBusy();mark('fail','未生成');report('当前显示原画面。');note(message,true);show('hud',false)
}
function complete(why,code,c){
 if(c!==link)return;
 let count=archive.length;
 ++epoch;let received=streamInfo?.first;link=null;outputLive=false;busy=false;closing=false;
 $('serverLed').classList.remove('hot');showBusy();show('hud',false);show('haltLarge',false);
 if(streamInfo){streamInfo.sent=c.sent||0;streamInfo.received=count;streamInfo.reason=why;streamInfo.code=code;streamInfo.completed=Date.now();streamInfo.finalDelay=latestLatency}
 releasePending();detailsConfig();
 if(count&&received){
   if(code&&code!==1000){why='网络已断开，已保留收到的 '+count+' 帧。';streamInfo.reason=why}
   archive.sort((a,b)=>a.id-b.id);state.status='returned';mark('demo',still?'本次生成':'本次回放');updateSourceLine();
   report(still?'本次照片结果 · 可切换原图或拍照保存。':'本次实收 '+count+' 帧 · 按原片帧号对齐，不含等待时间。');stats();put('metricThree','已断开云端');
   note(why+(stream?' 相机仍在本地预览。':'')+' 可保存本次结果。');
   showMode('edited');autoPlay=false;showing=0;playerKey++;toPreview(0).catch(()=>{});
 }else{
   dropResults();state.status='source';showMode('plain');show('metricBar',false);
   if(why==='已停止试穿。'||why==='已取消连接。'){mark('local','本机预览');note(why+' 没有保存新结果。');report('素材未改变。')}
   else updateError(why+(memoryLooks.length?' 上次结果可从「已试款」恢复。':' 可使用实测回放，或在服务设置中切换到自有 GPU。'))
 }
 interaction()
}
function lifeEvent(phase,m,c){
 if(link!==c)return;
 if(phase==='connecting'){showBusy('连接 JoyAI','尚未发送视频画面。');mark('busy','连接中')}
 if(phase==='connected')showBusy('等待服务分配算力','已建立连接，正在申请本次会话。');
 if(phase==='gpu_wait')showBusy('等待公共 GPU','如额度不足，可取消并使用实测回放。');
 if(phase==='queue_position')showBusy('模型服务正在排队','前方还有 '+Math.max(0,Number(m.ahead??m.position??0))+' 个会话。');
 if(phase==='gpu_ready')showBusy('已分配 GPU','正在预热视频编辑模型，尚未收到生成画面。');
 if(phase==='loading')showBusy('正在加载款式','提交本次指令和选定的参考图。');
 if(phase==='lease_left'){
   if(Number.isFinite(m.left_s)&&!firstAt&&m.left_s>0)put('busySub','本轮 GPU 时间剩余约 '+Math.ceil(m.left_s)+' 秒。');
   if(firstAt&&m.left_s>0)put('format','剩余约 '+Math.ceil(m.left_s)+' 秒')
 }
 if(phase==='started'){
   interaction();orient();streamStarted=performance.now();$('serverLed').classList.add('hot');
   mark('busy','模型就绪');showBusy('正在处理首批画面','模型已启动，等待第一帧。');
 }
 if(phase==='server_error'&&streamInfo){streamInfo.errCode=m.code;streamInfo.detail=m.detail}
}
async function getInputAt(i,w,h){
 if(!stream&&!still){
  let el=getPlayer(),time=(isVideo()?segmentStart:0)+i/sampleRate;
  await seek(el,time)
 }
 if(!footageReady())return null;
 return sourceFrame(w,h)
}
async function packageFrame(raw,knownInfo){
 const info=state.protect?(knownInfo||await maskFor(raw)):null;
 if(state.protect&&!info?.ok)return {fail:true,reason:info?.why||guardFail};
 let send=info?applyMask(raw,info,true):raw;
 let original=await blobOf(raw,.92);
 return {src:original,payload:info?await blobOf(send,.87):original,mask:info}
}
async function sendFrame(w,h,i,t){
 const c=link,tid=c?.sid,ticket=epoch;if(!c||!c.started)return null;
 if(i>=sourceLimit){
  if(!stopAfter)stopAfter=setTimeout(()=>{if(c===link)c.stop('本段试穿已结束。')},4800);
  return null
 }
 // 首次预热会使实时服务丢弃积压帧。发完首批先等结果。
 if(!firstAt&&i>=9)return null;
 if(pending.size>36&&firstAt){
   // 保留最近的原帧用于对比，迟到的结果不与错误帧重合。
   let k=pending.keys().next().value;pending.delete(k)
 }
 let data;
 if(i===0&&previewPayload&&!stream&&w*h===840*480){
   data=previewPayload;previewPayload=null;sourceCursor=1
 }else{
   const idx=sourceCursor;
   if(idx>=sourceLimit&&!stream&&!still){
     if(!stopAfter)stopAfter=setTimeout(()=>{if(link===c)c.stop('本段可用画面已处理完。')},4400);
     return null
   }
   const raw=await getInputAt(idx,w,h);
   if(!raw||c!==link||ticket!==epoch||tid!==c.sid)return null;
   if(!stream&&!still)sourceCursor++;
   data=await packageFrame(raw);
 }
 if(c!==link||ticket!==epoch||tid!==c.sid||document.hidden)return null;
 if(data.fail){
   if(!firstAt)showBusy('等待宠物入镜',data.reason+' 此帧未发送。');
   else {show('hud');put('hud','暂停发送 · '+data.reason)}
   if(performance.now()-(lastSent||streamStarted)>7500)c.stop('连续多帧无法分离宠物，已停止发送。');
   return null
 }
 if(firstAt)show('hud',false);
 lastSent=performance.now();return {...data,time:t}
}
function orderInfo(){
 return {title:selection().name,source:state.sourceLabel,kind:state.animal,started:Date.now(),mode:state.useRef?'参考图与文字':'文字',protect:state.protect,public:config.kind==='public',fps:config.rate,rawPrompt:$('prompt').value,modelText:modelPrompt(),first:0,totalFirst:0}
}
function initRequest(queued=null){
 ++epoch;releasePending();stopPlayback();dropResults();
 state.status='source';outputLive=false;reportStart=performance.now();
 currentOrder=orderInfo();activeLook=lookInfo();streamInfo={...currentOrder};previewPayload=queued;
 sampleRate=config.rate;
 if(isExample())sourceLimit=demos[state.source].frames;
 else sourceLimit=stream?sampleRate*50:still?9:Math.min(sampleRate*12,Math.max(1,Math.floor((clip.duration-segmentStart)*sampleRate)));
 show('metricBar',false);updateSourceLine();showMode('plain');show('backToReplay',false);show('evidence',false)
}
function switchRequest(){
 let c=link;if(!c||!c.granted||!c.started||busy)return;
 initRequest();c.output=collect(epoch);c.start(modelPrompt(),state.useRef?selection().ref:null);report('新款已提交，等待模型生成。');interaction();show('haltLarge',true)
}
function sendStart(preview){
 if(link||!footageReady()||document.hidden||!state.animal){busy=false;interaction();return}
 busy=false;initRequest(preview);if(innerWidth<891)$('viewer').scrollIntoView({block:'center'});
 const client=new JoyStream({
  server:config.server,frame:sendFrame,rate:config.rate,profile:config.profile,cap:config.kind==='public'?120:180,
  feedback:lifeEvent,output:collect(epoch),ended:complete
 });
 [client.width,client.height]=dimensions(config.profile==='720');link=client;link.register=(seq,p)=>{pending.set(seq,{src:p.src,mask:p.mask,time:p.time})};
 show('haltLarge',true);show('busy',false);
 try{
  client.connect(streamInfo.modelText,state.useRef?selection().ref:null);
  report('正在连接模型。');note('模型启动后开始发送。停止后不会自动重连。');interaction()
 }catch(err){client.stop('连接失败，请检查模型服务地址。')}
}
function abortRun(){
 if(link){link.stop('已停止试穿。');return}
 ++prepTicket;busy=false;showBusy();interaction()
}
click('stop',abortRun);click('busyStop',abortRun);click('haltLarge',abortRun);
async function askToStart(){
 if(isActive()||exporting||busy||modal.open)return;
 if(state.source==='camera'&&!stream)return notice('摄像头已关闭，请重新打开。');
 if(!footageReady())return notice('请先选择输入素材。');
 if(!$('prompt').value.trim())return notice('请填写换装要求。');
 if(!state.animal){
   if(fullView())await closeFull();
   showSheet('选择试穿对象','<p>请确认这份素材中的宠物。选好后还可以检查将要发送的画面。</p><div class="row"><button id="petCat" class="outline">猫咪</button><button id="petDog" class="outline">狗狗</button></div>');
   for(let a of ['cat','dog'])click(a==='cat'?'petCat':'petDog',()=>{closeSheet();pickSpecies(a);askToStart()});
   return
 }
 if(fullView())await closeFull();
 if(!footageReady()||document.hidden)return;
 let initialSource=srcGeneration,guard=++prepTicket;
 ++pickGeneration;++refGen;++checkGen;busy=true;interaction();stopPlayback();
 const publicTest=config.kind==='public';
 showSheet('确认本次 AI 试穿','<div class="notice" id="consentLine"></div><div class="pairPreview"><img id="toSend" alt="本次将发送的首帧"><img id="productImg" alt="本次服饰参考图"></div><p id="preStatus">正在本机准备发送预览…</p><div id="destination" class="pairs"></div><details><summary>查看模型收到的编辑指令</summary><p id="instruction"></p></details><p class="muted">仅使用有权分享的素材。服务提供方可能处理或留存输入。建议画面中只有一只宠物；请勿发送隐私或未经同意的人物影像。换款时会发送所选内置服饰图。</p><div class="row"><button id="noSend" class="outline">取消</button><button class="primary" disabled id="yesSend">同意并开始</button></div>');
 let ok=false;
 put('consentLine',publicTest?'本次连接 Hugging Face 上的 JoyAI 演示，使用共享或访客额度，可能排队、限时或中断。':'本次连接你设置的推理服务。请确认你信任该地址并了解使用费用。');
 put('instruction',modelPrompt());
 const pairs=[['试穿对象',state.animal==='cat'?'猫咪':'狗狗'],['目标',new URL(config.server).host],['输入',state.sourceLabel+' · '+(state.protect?'仅分离区域':'整幅画面')+' · 不含音频'],['方式',state.useRef?'参考图引导 · '+selection().name:'文字引导'],['画幅',dimensions(config.profile==='720').join(' × ')],['发送上限',stream?'每轮最多约 50 秒，公共服务可能提前断开':still?'重复短序列，返回静态试穿效果':'从 '+segmentStart.toFixed(1)+' 秒开始，最长 12 秒']];
 fillPairs('destination',pairs);
 show('productImg',state.useRef);show('toSend',false);$('productImg').src=selection().ref;
 click('noSend',()=>closeSheet());
 onSheetDone=()=>{if(!ok&&guard===prepTicket){busy=false;++prepTicket;interaction()}};
 try{
  let candidate=stream||still?sourceFrame(...dimensions()):await getInputAt(0,...dimensions());
  let ready=await packageFrame(candidate);
  if(!modal.open||guard!==prepTicket||initialSource!==srcGeneration)return;
  if(ready.fail){put('preStatus',ready.reason+' 本次未连接服务。请调整画面后重试。');return}
  let pic=ready.mask?applyMask(candidate,ready.mask,true):candidate;
  $('toSend').src=pic.toDataURL('image/jpeg',.8);show('toSend');
  put('preStatus',state.protect?'灰色区域已被挡住。自动分离可能遗漏，请核对后再继续。':stream?'预览仅代表当前帧，开启后将持续发送完整相机画面。':'上方为输入首帧'+(state.useRef?'和款式参考图。':'。'));
  $('yesSend').disabled=false;
  click('yesSend',()=>{if(ok||guard!==prepTicket||document.hidden||initialSource!==srcGeneration||!footageReady())return;ok=true;closeSheet();sendStart(ready)})
 }catch(err){if(modal.open&&guard===prepTicket)put('preStatus','无法准备画面，未发送任何数据。请检查输入素材或使用本机识别版。')}
}
click('start',askToStart);click('startLarge',askToStart);
