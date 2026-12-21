const {run,files,r,fs,path,resultdir}=require('./helpers.cjs');
run(async({p,c,ev,goto,click,pause,ok,assertev,snap,errors})=>{
const until=(fn,timeout=15000)=>p.waitForFunction(fn,undefined,{timeout});
const upload=(sel,f)=>p.locator(sel).setInputFiles(f);
const select=async id=>{await click('[data-source='+id+']');await until('footageReady()&&state.source==="'+id+'"');await pause(220)}
const local=async()=>{await click('#service');await p.selectOption('#backend','self');await p.fill('#endpoint','ws://127.0.0.1:54925/ws');await click('#applyServer');await pause(100)};
const start=async()=>{await click('#start');await until("!!$('yesSend')&&!$('yesSend').disabled");await click('#yesSend')};
await goto('/mirror');
await assertev('默认回放不连接模型',"state.status==='demo'&&!link&&nativeEnabled&&movie.readyState>1");
for(let id of ['beagle','dog','cat']){await select(id);await assertev('样片状态 '+id,'!link&&fb()&&state.source==="'+id+'"&&state.view==="edited"')}
for(let id of ['a01','a02','a03','a04','b01','b02']){
 await click('#experiments');await click('[data-run='+id+']');
 await until('state.source==="'+id+'"&&movie.readyState>1');await pause(120);
 await assertev('样片参考图和帧数 '+id,"selection().code===demos[state.source].run.ref&&Math.round(movie.duration*12)===demos[state.source].frames");
 await click('#evidence');await assertev('试穿证据 '+id,"!!$('caseCredit')&&$('caseCredit').href.includes('commons.wikimedia.org')");await click('#dismiss')
}
await ev("sample('a01');true");await until("movie.readyState>1&&state.source==='a01'");await click('#furSlider');await pause(150);await assertev('开启保留毛色',"retention.enabled&&retention.support>.006");
await click('#otherTest');await until("state.source==='b01'&&movie.readyState>=2");await assertev('复测切换恢复原始结果',"!retention.enabled&&!$('furSlider').checked");
await click('[data-mode=split]');await p.focus('#splitAmt');await p.keyboard.press('ArrowRight');await pause(150);await assertev('键盘微调对比线','state.ratio>.50');
await click('#selectCut');let box=await p.locator('#cropPhoto').boundingBox();let point=(k,m)=>[box.x+box.width*k,box.y+box.height*m];await p.mouse.move(...point(.2,.22));await p.mouse.down();await p.mouse.move(...point(.71,.82),{steps:5});await p.mouse.up();await click('#cropDone');await assertev('裁图不错误沿用生成图',"!!state.special?.original&&state.status==='source'&&!link");await click('#revertCut');
await assertev('恢复商品图','state.chosen===6&&!state.special');
await select('cat');
await click('#start');await until("$('yesSend')&&!$('yesSend').disabled");await assertev('确认前不发送','!link&&modal.open');await click('#noSend');await assertev('取消不申请 GPU','!link&&!busy');
await local();await start();await until("archive.length>=4");await assertev('协议收到真实 JPEG 字节（回环测试）','outputLive&&archive.length>0');
await click('#choices [data-idx="2"]');await until("link?.cycle===2&&archive.length>=3");await assertev('换款不串帧','archive.every(f=>f.id>=link.firstSeq)&&memoryLooks.length===1');
await ev("link.ws.close(4000,'disconnect');true");await until("!link");await pause(150);
await assertev('断开后保留帧可保存',"archive.length>=3&&state.status==='returned'&&!$('download').disabled&&!$('recentBlock').hidden");await snap('after-disconnect');
await click('#recentRows button');await until("state.chosen===0&&!!cleanResult");await assertev('无需联网回看前一款','!link&&archive.length>=4&&memoryLooks.length===1');
await click('#eraseRecent');await assertev('清空已试款','!memoryLooks.length');
await select('beagle');await assertev('换素材清空历史','archive.length===0&&memoryLooks.length===0&&state.chosen===3');
await upload('#referenceFile',files("镜面源码/ref1.jpg"));await until("!!state.special");await click('#refToggle');await assertev('商品图切文字，空描述无法发送',"$('start').disabled&&!$('prompt').value.trim()");await p.fill('#prompt','保持毛色，换成蓝色衬衣。');await assertev('新指令不混入旧款式描述',"modelPrompt().includes('蓝色衬衣')&&!modelPrompt().includes('requested pet garment')");
await select('cat');await upload('#mediaFile',files('比格犬-原始画面.png'));await until("!!still&&isVideo()===false&&state.source==='file'");
await assertev('上传后明确选择猫狗',"state.animal===null&&!$('petConfirm').hidden");
await click('#start');await click('#petDog');await until("$('yesSend')&&!$('yesSend').disabled");await assertev('确认页展示正确对象和遮罩',"state.animal==='dog'&&state.protect&&$('destination').innerText.includes('狗狗')&&$('toSend').naturalWidth>0");await snap('consent');
await click('#yesSend');await until("!link&&archive.length>=1",13000);await assertev('照片短序列合成','archive.length===9&&!!archive[0].mask&&!!streamInfo.received');
let download=async id=>{const [res]=await Promise.all([p.waitForEvent('download',{timeout:52000}),click(id)]);let dest=path.join(resultdir,res.suggestedFilename());await res.saveAs(dest);ok('导出 '+res.suggestedFilename(),fs.statSync(dest).size>1024,fs.statSync(dest).size)};
await download('#photo');
await upload('#mediaFile',path.join(__dirname,'vertical.mp4'));await until('state.source==="file"&&portrait&&isVideo()');await pause(350);
await assertev('竖版首帧可见',"canvas.height>canvas.width&&ctx.getImageData(350,500,1,1).data[0]>10");await click('#checkClip');await until("all('#sampleFrames button').length===6");await p.locator('#sampleFrames button').nth(1).click();await pause(400);await assertev('本机选段不耗 GPU','segmentStart>0&&!link');
await click('#clipTop');await click('[data-animal=cat]');await start();await until('archive.length>=2');await assertev('回环尺寸和遮罩方向','link.width===480&&link.height===840&&archive[0].mask.h>archive[0].mask.w');await until("!link",21000);await click('#play');await pause(550);await assertev('新生成结果能播放','showing>=1');if(await ev("autoPlay"))await click('#play');
await click('[data-mode=split]');await click('#enterFull');await pause(600);await assertev('竖版全屏对比线匹配','Math.abs($("splitBar").getBoundingClientRect().left-innerWidth/2)<4');await click('#enterFull');await pause(420);await download('#download');
await select('cat');await click('[data-mode=split]');await download('#download');await pause(250);await assertev('恢复播放器','!exporting&&!modal.open');
await click('#service');await p.selectOption('#backend','self');await p.fill('#endpoint','ws://remote.example.org:8080/ws');await click('#applyServer');await assertev('拒绝非加密外部地址',"modal.open&&$('modalNote').innerText.includes('地址')");await click('#dismiss');await assertev("运行时无未捕获异常","document.readyState==='complete'");ok('没有页面错误',!errors.length)
})
