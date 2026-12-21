// 独立实现，按 JoyAI-Video-Edit 公布的 /ws 协议通信。所有二进制输入按帧发送。
const PUBLIC_JOY='wss://wxdai-joyai-video-edit.hf.space/ws';
const JOY_EXAMPLE='https://huggingface.co/spaces/wxDai/joyai-video-edit';
const JOY_ISSUES={gpu_busy:'当前暂无可用的推理显卡。',gpu_quota:'本次没有可用的免费计算额度。',maintenance:'服务正在维护。',session_timeout:'推理会话已结束。',lease_expired:'本轮显卡使用时间已到。'};
function joyEndpoint(raw){
 const address=new URL(raw.trim());
 if(['https:','http:'].includes(address.protocol))address.protocol=address.protocol==='https:'?'wss:':'ws:';
 if(address.username||address.password||address.hash||address.search)throw Error('请使用不含密码、令牌或查询参数的服务地址。');
 if(address.protocol!=='wss:'&&!(address.protocol==='ws:'&&['localhost','127.0.0.1','[::1]'].includes(address.hostname)))throw Error('远程服务必须使用 WSS 加密连接。');
 if(address.pathname==='/')address.pathname='/ws';
 return address.toString()
}
class JoyStream {
 constructor({server,frame,feedback,output,ended,rate=12,profile='480',cap=0}) {
  this.url=joyEndpoint(server);this.source=frame;this.report=feedback;this.output=output;this.ended=ended;
  this.rate=rate;this.cap=cap;[this.width,this.height,this.fps]=profile==='720'?[1248,720,16]:[840,480,24];this.ws=null;this.finished=false;this.cycle=0;this.stamp=0;
 }
 emit(t,msg={}){if(!this.finished)this.report?.(t,msg,this)}
 connect(prompt,ref){
  if(this.ws||this.finished)throw Error('重复连接');this.prompt=prompt;this.ref=ref;
  let socket=this.ws=new WebSocket(this.url);socket.binaryType='arraybuffer';this.t0=performance.now();this.lastPacket=this.t0;
  this.emit('connecting');this.watch=setInterval(()=>{
    if(this.finished)return;let now=performance.now();
    if(!this.granted&&now-this.t0>105000)return this.stop('排队超时，请稍后重试。');
    if(now-this.lastPacket>65000)return this.stop('长时间未收到服务器响应。');
    if(this.started&&now-this.lastOutput>25000)return this.stop('25 秒未收到新画面，已停止上传。');
    if(this.granted&&this.activeAt&&!this.started&&now-this.activeAt>40000)return this.stop('启动模型超时。');
    if(this.cap&&now-this.t0>this.cap*1000)this.stop('已达到本次时间上限。')
  },1000);
  socket.onopen=()=>this.emit('connected');
  socket.onerror=()=>this.emit('network_error');
  socket.onclose=e=>this.stop(this.serial?'连接已结束。':'连接中断，未收到生成画面。',e.code);
  socket.onmessage=e=>{if(this.finished)return;this.lastPacket=performance.now();
    try{if(typeof e.data==='string')this.packet(JSON.parse(e.data));else this.binary(e.data)}
    catch(error){this.stop('返回内容无法处理，请检查服务版本。')}
  };
 }
 json(obj){if(!this.finished&&this.ws?.readyState===1)this.ws.send(JSON.stringify(obj))}
 start(prompt,ref){
  this.prompt=prompt;this.ref=ref;this.cycle++;this.firstSeq=this.stamp+1;this.started=false;this.meta=null;this.serial=0;this.preparing=false;this.sent=0;this.recv=0;this.dim=null;
  clearInterval(this.pump);this.sid=String(this.cycle);
  if(!this.granted||this.finished)return;
  this.activeAt=performance.now();
  let request={type:'start',session_id:this.sid,prompt,width:this.width,height:this.height,num_inference_steps:2,seed:42,kv_reset_frames:600,
    use_pe:false,detection_mode:'off',fps:this.fps,input_codec:'mjpeg',output_codec:'mjpeg',output_quality:75,max_temporal_ids:8,
    freeze_kv_on_static:false,static_diff_thresh:.5,profile_timings:false};
  if(ref)request.ref_image=ref;
  this.json(request);this.emit('loading')
 }
 packet(p){
  if(p.session_id&&String(p.session_id)!==this.sid)return;
  switch(p.type){
  case 'session_granted':if(this.granted)return;this.granted=true;this.start(this.prompt,this.ref);break;
  case 'started':
    if(!this.granted||this.started)return;
    if((p.input_codec&&p.input_codec!=='mjpeg')||(p.output_codec&&p.output_codec!=='mjpeg'))return this.stop('服务不支持已请求的 JPEG 帧格式。');
    if(p.detection_mode&&p.detection_mode!=='off')return this.stop('服务端启用了人体检测，无法保证宠物帧被处理。');
    if(this.ref&&p.ref_image===false)return this.stop('服务器未接受参考图，未发送视频。');
    this.dim=[p.width??this.width,p.height??this.height];
    if(!this.dim.every(v=>Number.isInteger(v)&&v>=128&&v<=2048))return this.stop('服务器返回的尺寸无效。');
    this.started=true;this.lastOutput=performance.now();this.emit('started',p);
    this.pump=setInterval(()=>this.sendOne(),1000/this.rate);this.sendOne();break;
  case 'output_frame':if(this.started)this.meta=p;break;
  case 'chunk_done':if(this.started)this.ack();break;
  case 'ping':this.json({session_id:this.sid,type:'pong',t:p.t});break;
  case 'error':this.emit('server_error',{code:p.code,detail:String(p.message||'').slice(0,220)});this.stop(JOY_ISSUES[p.code]||'推理服务报告错误。');break;
  case 'session_timeout':case 'lease_expired':this.stop(JOY_ISSUES[p.type]);break;
  case 'waiting_face':case 'no_person':this.stop('服务正在等待人体，需使用能关闭人体检测的官方部署。');break;
  case 'queue_position':case 'gpu_wait':case 'gpu_ready':case 'lease_left':case 'session_reset':case 'flow_drop':this.emit(p.type,p);break;
  }
 }
 async sendOne(){
  if(!this.started||this.finished||this.preparing||this.ws?.readyState!==1||this.ws.bufferedAmount>450000)return;
  this.preparing=true;let sid=this.sid,t=Date.now();
  try{
   let part=await this.source(this.dim[0],this.dim[1],this.sent,t);
   if(this.finished||!part||this.ws?.readyState!==1||sid!==this.sid)return;
   let seq=++this.stamp;if(part.payload){this.register?.(seq,part);part=part.payload}this.json({type:'frame_meta',seq,t_capture_ms:t,session_id:sid});
   this.ws.send(part);this.sent++;if(this.sent===1)this.emit('first_upload',{seq})
  }catch(err){if(sid===this.sid)this.stop('无法准备本次输入画面。')}
  finally{if(sid===this.sid)this.preparing=false}
 }
 ack(){this.json({type:'ack',recv:this.recv,session_id:this.sid})}
 binary(buf){
  let p=this.meta;this.meta=null;if(!p||this.finished||!this.started||!buf.byteLength||!Number.isInteger(p.source_seq)||p.source_seq<this.firstSeq||p.source_seq>this.stamp)return;
  let b=new Uint8Array(buf);if(!((b[0]===255&&b[1]===216)||(b[0]===137&&b[1]===80)))return this.stop('服务端未返回有效的 JPEG 或 PNG 图像。');
  this.recv++;this.lastOutput=performance.now();let sid=this.sid;
  if(this.recv%4===0||this.recv===1)this.ack();
  let seq=this.recv,blob=new Blob([buf],{type:b[0]===255?'image/jpeg':'image/png'});
  Promise.resolve(this.output(blob,p,seq,this)).then(()=>{if(!this.finished&&this.sid===sid){this.serial=(this.serial||0)+1;this.emit('decoded',{seq,source:p.source_seq,latency:p.t_capture_ms?Date.now()-p.t_capture_ms:0})}}).catch(()=>{if(this.sid===sid)this.stop('解码失败，请检查模型输出格式。')})
 }
 stop(reason='已停止试穿。',code=0){
  if(this.finished)return;
  clearInterval(this.watch);clearInterval(this.pump);
  if(this.ws?.readyState===1&&this.granted)try{this.json({type:'stop',session_id:this.sid})}catch{}
  this.finished=true;this.started=false;this.granted=false;this.ref=null;
  if(this.ws&&this.ws.readyState<2)this.ws.close(1000);
  this.ended?.(reason,code,this)
 }
}
