// 本地推理单独运行，网络中没有相机原始像素的旁路。
function cutPet(category,w,h){
 const all=w*h,seen=new Uint8Array(all),buf=new Int32Array(all),mask=new Uint8Array(all);
 let human=0,first=0,second=0,which=0,accepted=0,area=0;
 const valid=q=>q===8||q===12;
 for(let i=0;i<all;i++){
  if(category[i]===15){human++;continue}
  if(!valid(category[i])||seen[i])continue;
  let begin=accepted,end=begin;buf[end++]=i;seen[i]=1;
  const push=k=>{if(!seen[k]&&valid(category[k])){seen[k]=1;buf[end++]=k}};
  for(let j=begin;j<end;j++){
   let xy=buf[j];
   if(xy>=w)push(xy-w);if(xy<all-w)push(xy+w);
   if(xy%w)push(xy-1);if((xy+1)%w)push(xy+1);
  }
  if(end-begin>first){second=first;first=end-begin;which=begin}else second=Math.max(second,end-begin);
  accepted=end
 }
 const reject=why=>({ok:false,why,human:human/all,share:first/all,w,h});
 if(first<all*.023)return reject('请让一只猫或狗靠近镜头，尽量露出完整身体。');
 if(first>all*.91)return reject('宠物离镜头过近，请留出身体周围的空间。');
 if(second>first*.35&&second>all*.023)return reject('画面里有多个目标，请只保留一只宠物。');
 let x0=w,x1=0,y0=h,y1=0;
 for(let j=which;j<which+first;j++){
  const xy=buf[j],x=xy%w,y=(xy/w)|0;
  // 对人宠相交区域留出保护边界，不扩大动物遮罩。
  if(human){
   let touch=false;
   for(let r=-3;r<=3&&!touch;r++)for(let c=-3;c<=3;c++){if(x+c>=0&&x+c<w&&category[xy+r*w+c]===15){touch=true;break}}
   if(touch)continue
  }
  mask[xy]=255;area++;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
 }
 // 只填补与外部背景不相连、未触及人物标签的窄小孔洞。
 if(human===0){
  seen.fill(0);
  for(let i=0;i<all;i++){
   if(mask[i]||seen[i])continue;
   let edge=false,end=1;buf[0]=i;seen[i]=1;
   const push=k=>{if(!seen[k]&&!mask[k]){seen[k]=1;buf[end++]=k}};
   for(let j=0;j<end;j++){
    let xy=buf[j],x=xy%w;
    if(x===0||x===w-1||xy<w||xy>=all-w)edge=true;
    if(xy>=w)push(xy-w);if(xy<all-w)push(xy+w);
    if(x!==0)push(xy-1);if(x+1<w)push(xy+1);
   }
   if(!edge&&end<=area*.055){for(let j=0;j<end;j++)mask[buf[j]]=255;area+=end}
  }
 }
 if(area/all<.02||x1-x0<w*.084||y1-y0<h*.13)return reject('目标被遮挡，请调整镜头。');
 return {ok:true,mask,w,h,human:human/all,share:area/all,box:[x0/w,y0/h,x1/w,y1/h]}
}
function localMatteWorker(){
 let engine,can,g;
 self.onmessage=async ev=>{
  let {boot,pixels,w,h,id}=ev.data;
  try{
   if(boot){
    const paths=[];
    // 每个浏览器进程自行持有资源，让独立文件模式也能从本地初始化。
    for(const key of ['wasm','js','loader']){
      const url=URL.createObjectURL(new Blob([boot[key]],{type:key==='wasm'?'application/wasm':'text/javascript'}));
      paths.push(url);boot[key]=url
    }
    const {ImageSegmenter}=await import(boot.js);
    engine=await ImageSegmenter.createFromOptions({wasmLoaderPath:boot.loader,wasmBinaryPath:boot.wasm},{
      baseOptions:{modelAssetBuffer:new Uint8Array(boot.model),delegate:'CPU'},runningMode:'IMAGE',outputCategoryMask:true,outputConfidenceMasks:false});
    for(let url of paths)URL.revokeObjectURL(url);
    let types=engine.getLabels();if(types[8]!=='cat'||types[12]!=='dog'||types[15]!=='person')throw Error('labels');
    can=new OffscreenCanvas(1,1);g=can.getContext('2d',{willReadFrequently:true});self.postMessage({ok:true,id});return
   }
   if(can.width!==w||can.height!==h){can.width=w;can.height=h}
   g.putImageData(new ImageData(new Uint8ClampedArray(pixels),w,h),0,0);
   const result=engine.segment(can);
   try{const y=result.categoryMask,answer=cutPet(y.getAsUint8Array(),y.width,y.height);self.postMessage({...answer,id},answer.mask?[answer.mask.buffer]:[])}
   finally{result.close()}
  }catch(e){self.postMessage({error:String(e).slice(0,140),id})}
 }
}
class PetMatte{
 constructor(){
  this.jobs=new Map();this.counter=0;this.locations=[];
  this.input=document.createElement('canvas');this.ctx=this.input.getContext('2d',{willReadFrequently:true});
 }
 async init(){
  if(this.started)return this.started;
  this.started=this.boot().catch(e=>{this.close();throw e});
  return this.started
 }
 async boot(){
  const data=JSON.parse(document.getElementById('guardAssets').textContent);
  let prepared={};
  for(let k of ['model','wasm','js','loader']){
   const raw=Uint8Array.from(atob(data[k]),c=>c.charCodeAt(0));
   const binary=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   prepared[k]=binary;
  }
  let source=URL.createObjectURL(new Blob([cutPet.toString(),'\n(',localMatteWorker.toString(),')()'],{type:'text/javascript'}));this.locations.push(source);
  this.worker=new Worker(source);
  this.worker.onmessage=({data})=>{let j=this.jobs.get(data.id);if(j){clearTimeout(j.timeout);this.jobs.delete(data.id);if(data.error)j.reject(Error(data.error));else j.resolve(data)}};
  this.worker.onerror=()=>this.close();
  await this.ask({boot:prepared},Object.values(prepared),30000)
 }
 ask(data,transfer,ms=10000){
  let id=++this.counter;
  return new Promise((resolve,reject)=>{
   if(!this.worker)return reject(Error('图像分割未就绪'));
   let timeout=setTimeout(()=>{this.jobs.delete(id);reject(Error('分割超时'))},ms);
   this.jobs.set(id,{timeout,resolve,reject});this.worker.postMessage({id,...data},transfer)
  })
 }
 async infer(im){
  await this.init();
  const a=im.videoWidth||im.width,b=im.videoHeight||im.height,w=448,h=Math.max(32,Math.round(b/a*w)),side=Math.min(w,h),n=257;
  if(this.input.width!==n||this.input.height!==n){this.input.width=n;this.input.height=n}
  // 轻量模型按正方形训练。先在镜头中心保持原比例取景，再还原到原画面的准确位置。
  const center=Number.isFinite(this.tracked)?clamp(this.tracked,.28,.72):.5;
  let best=null,lastWhy='';
  for(const size of [side,Math.round(side*1.34)]){
   let x=Math.round(clamp(center*w-size/2,0,Math.max(0,w-size))),y=Math.round((h-size)/2);
   this.ctx.fillStyle='#e7e5df';this.ctx.fillRect(0,0,n,n);
   this.ctx.drawImage(im,-x*n/size,-y*n/size,w*n/size,h*n/size);
   const px=this.ctx.getImageData(0,0,n,n).data.buffer;
   let res=await this.ask({w:n,h:n,pixels:px},[px]);
   if(res.human>.015)return {ok:false,why:'有人入镜，先暂停发送。请让宠物单独出现在镜头中央。'};
   if(!res.ok){lastWhy=res.why;if(res.why.includes('多个目标'))return res;continue}
   if(res.share<.05)continue;
   let [left,top,right,bottom]=res.box;
   if(!best||res.share*size*size>best.res.share*best.size*best.size*.9)best={res,x,y,size};
   if(left>.02&&right<.98)break
  }
  if(!best){this.tracked=.5;return {ok:false,why:lastWhy||'请把一只宠物放在画面中央，露出头和身体。'}}
  const {res,x,y,size}=best,mask=new Uint8Array(w*h);
  let total=0,sx=0;
  for(let r=0;r<h;r++){
   const row=(Math.floor((r-y+.5)*n/size))*n;
   for(let j=Math.max(0,x);j<Math.min(w,x+size);j++){
    const k=row+Math.floor((j-x+.5)*n/size);
    if(res.mask[k]){mask[r*w+j]=255;total++;sx+=j}
   }
  }
  if(total<w*h*.022)return {ok:false,why:'检测到的宠物区域太小，请靠近镜头。'};
  this.tracked=center*.38+.62*sx/total/w;
  return {ok:true,w,h,mask,share:total/(w*h),human:res.human}
 }
 close(){
  this.worker?.terminate();this.worker=null;this.started=null;
  for(let url of this.locations)URL.revokeObjectURL(url);
  this.locations=[];for(let j of this.jobs.values()){clearTimeout(j.timeout);j.reject(Error('分割已停止'))}this.jobs.clear()
 }
}
function stencil(info){
 let mask=document.createElement('canvas');mask.width=info.w;mask.height=info.h;
 const g=mask.getContext('2d'),pic=g.createImageData(info.w,info.h);
 for(let i=0,j=3;i<info.mask.length;i++,j+=4)pic.data[j]=info.mask[i];
 g.putImageData(pic,0,0);return mask
}
function applyMask(frame,info,fill){
 const c=document.createElement('canvas');c.width=frame.width;c.height=frame.height;
 let g=c.getContext('2d');g.drawImage(frame,0,0);
 g.globalCompositeOperation='destination-in';g.drawImage(stencil(info),0,0,c.width,c.height);
 if(fill){g.globalCompositeOperation='destination-over';g.fillStyle='#e5e2dd';g.fillRect(0,0,c.width,c.height)}
 g.globalCompositeOperation='source-over';return c
}
