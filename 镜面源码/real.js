const filmSources={
 D46:['Gisi-essen.webm','Priwo · 公有领域'],
 D27:['Shiba_hond_die_wil_wandelen,_-Oct,_2012_a.ogv','noritama1954 · CC BY 3.0'],
 C75:['Black_Cat_walking.webm','Dzkouslavia · CC0'],
 C67:['Kitten_jumping_on_bamboo_mat.webm','Fumikas Sagisavas · CC0']
};
const terms={ 'CC BY 3.0':'https://creativecommons.org/licenses/by/3.0/','CC BY 2.0':'https://creativecommons.org/licenses/by/2.0/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/','CC0':'https://creativecommons.org/publicdomain/zero/1.0/' };
function attribution(o){
 if(!o?.src)return '';
 return '<div class="row"><a target="_blank" rel="noreferrer" href="'+o.src+'">实拍来源 · '+o.credit+' ↗</a><a target="_blank" rel="noreferrer" href="'+(terms[o.license]||o.src)+'">'+o.license+' ↗</a></div>'
}
function presentRun(r){
 let o=catalog[r.refid],film=filmSources[r.video];showSheet('实物换装记录 · '+r.name.toUpperCase(),'<div class="pairPreview"><img id="caseAfter" alt="模型首帧"><img id="caseProduct" alt="实物服装原图"></div><div id="caseResult" class="notice"></div><div id="reportRows" class="pairs"></div>'+attribution(o)+'<a id="caseCredit" target="_blank" rel="noreferrer"></a>'+(r.video==='D27'?'<a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0 · 摘取原片并做服装编辑</a>':'')+'<details><summary>查看本次提交的模型指令</summary><p id="casePrompt"></p></details><button class="outline" id="moreCases">全部对照</button>');
 $('caseAfter').src=r.snapshot;$('caseProduct').src=o.ref;put('caseResult',r.obs);put('casePrompt',r.prompt);$('caseCredit').href=originLink(film[0]);put('caseCredit','视频 · '+film[1]+' ↗');
 fillPairs('reportRows',[['实测输入',r.headline+' + '+o.name],['推理','JoyAI-Video-Edit 1.1 · 参考图引导'],['展示帧数',r.n+' 帧，按 12 帧/秒播放'],['处理记录','无音频。截取原片、对齐生成结果并压缩。保留毛色为可选的本机处理，关闭后可看原始推理。']]);
 click('moreCases',openTrials)
}
function openTrials(){
 if(isActive()||busy||exporting)return;
 $('sheet').classList.add('trialGrid');showSheet('6 组实物换装对照','<p id="testNotes">左边是服饰实拍，右边是模型画面。选择任一组进入播放器。复测沿用同一段视频和参考图，只改变编辑指令。</p><div id="tests"></div><p class="muted">用了 4 段视频和 4 张衣物图。两组为同片复测。回放不占云端额度，重新生成不保证复现实测结果。</p>');
 for(let r of actual.runs){
  let b=document.createElement('button');b.className='trial';b.dataset.run=r.name;
  b.innerHTML='<div class="twin"><img alt="商品参考"><img alt="试穿首帧"></div><div class="row apart"><b>'+r.name.toUpperCase()+'　'+r.headline+'</b><em class="'+([0,3,5].includes(r.i)?'weak':'')+'">'+r.outcome+'</em></div><small>'+r.obs+'</small>';
  const im=b.querySelectorAll('img');im[0].src=catalog[r.refid].ref;im[1].src=r.snapshot;b.onclick=()=>{closeSheet();sample(r.name);$('viewer').scrollIntoView({block:'nearest'})};$('tests').append(b)
 }
}
click('experiments',openTrials);
modal.addEventListener('close',()=>{if(!modal.open)modal.classList.remove('trialGrid')});
click('otherTest',()=>{let r=demos[state.source]?.run;if(!isActive()&&r?.other)sample(r.other)});
for(let btn of all('[data-ward]'))btn.onclick=()=>tabsLook(+btn.dataset.ward);
for(let img of all('[data-idx] img'))if(+img.closest('button').dataset.idx>=6)img.classList.add('realImage');
$('furSlider').onchange=()=>{
 let enabled=$('furSlider').checked;
 if(enabled){
  let a=selectHue(selection());
  if(a<0){$('furSlider').checked=false;notice('参考衣物没有明显主色，请使用原始生成结果。');return}
  retention.angle=a;retention.frames=0
 }
 retention.enabled=enabled;put('protectInfo',enabled?'按参考图主色保留原片，关闭即可复原':'适用于衣物与毛色有明显色差的情况');draw()
};
function updateCropButtons(){
 $('selectCut').disabled=busy||exporting||isActive()||!state.useRef;
 show('revertCut',!!state.special?.original);$('revertCut').disabled=exporting||busy||isActive()
}
click('revertCut',()=>{
 if(!state.special?.original)return;let back=state.special.original;
 if(back.idx>=0){state.special=null;state.chosen=back.idx}else state.special=back.custom;
 chooseDisplay();$('prompt').value=localPrompt();resetView()
});
function cropReference(){
 if(isActive()||busy||exporting)return;
 const src=$('garment');if(!src.complete||!src.naturalWidth)return notice('请稍等图片载入');
 const W=src.naturalWidth,H=src.naturalHeight,k=Math.min(1,720/Math.max(W,H));
 showSheet('框选需要的衣服','<p id="cropGuide">在图片上拖出方框，尽量排除背景、其他宠物和无关文字。原图不会被修改。尺寸过小或不完整的部分仍可能被模型补全。</p><canvas id="cropPhoto" aria-label="拖动选择要保留的衣服"></canvas><div class="row apart"><small id="cropSize"></small><button class="link" id="cropClear">重新框选</button></div><button class="primary" id="cropDone">用所选区域试穿</button>');
 const canvas=$('cropPhoto'),g=canvas.getContext('2d');canvas.width=Math.round(W*k);canvas.height=Math.round(H*k);
 let origin=null,box=null;
 function coords(e){let q=canvas.getBoundingClientRect(),ratio=Math.min(q.width/W,q.height/H);return [Math.round(clamp((e.clientX-q.left-(q.width-W*ratio)/2)/ratio,0,W)),Math.round(clamp((e.clientY-q.top-(q.height-H*ratio)/2)/ratio,0,H))]}
 function display(){
  g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(src,0,0,canvas.width,canvas.height);$('cropDone').disabled=!box||box[2]<50||box[3]<50;
  if(!box){put('cropSize','在图上按住并拖动');return}
  g.beginPath();g.rect(0,0,canvas.width,canvas.height);g.rect(...box.map(v=>v*k));g.fillStyle='#16170fb0';g.fill('evenodd');g.lineWidth=3;g.strokeStyle='#fff';g.strokeRect(...box.map(v=>v*k));put('cropSize',box[2]+' × '+box[3]+' 像素')
 }
 canvas.onpointerdown=e=>{origin=coords(e);canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!origin)return;let [x,y]=coords(e);box=[Math.min(origin[0],x),Math.min(origin[1],y),Math.abs(x-origin[0]),Math.abs(y-origin[1])];display()};
 canvas.onpointerup=e=>{canvas.onpointermove(e);origin=null};canvas.onpointercancel=()=>origin=null;
 click('cropClear',()=>{box=null;display()});
 click('cropDone',()=>{
  if(!box||box[2]<50||box[3]<50)return;
  const input=surface(box[2],box[3]);input.getContext('2d').drawImage(src,...box,0,0,box[2],box[3]);
  let base=selection(),original=base.original||{idx:state.chosen,custom:state.special};
  state.special={...base,original,ref:input.toDataURL('image/jpeg',.95),name:'已框选衣物',cut:'自选区域'};state.chosen=-1;closeSheet();chooseDisplay();$('prompt').value=localPrompt();resetView('已采用选区作为参考图。等待生成。')
 });display()
}
click('selectCut',cropReference);
click('lookCloser',()=>{let r=selection();showSheet(r.name,'<div id="photoReference"><img id="refLarge" alt="参考图原片">'+attribution(r)+'</div><p id="largeNote"></p><button class="outline" id="fromBigCrop">裁出需要的衣物</button>');$('refLarge').src=r.ref;put('largeNote',state.useRef?'这张图用于引导换装，隐藏部位和精细花纹需另外核实。':'当前仅发送文字描述。');show('fromBigCrop',state.useRef&&!busy&&!isActive());click('fromBigCrop',cropReference)});
