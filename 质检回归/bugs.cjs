const {run,files,r,path}=require('./helpers.cjs');
run(async({p,ev,goto,click,pause,ok,snap,errors})=>{
await goto('/');
await ev("state.len=83;$('req').value='不需要缩短衣长，领口先不收紧';$('infer').click();true")
ok("否定语句不改版",await ev('state.len===83&&state.neck===2'),await ev('[state.len,state.neck]'));
await ev("$('req').value='背长改成 38cm，短袖保持原样';$('infer').click();true");await ev("state.len=86;$('req').value='短袖加个名字';$('infer').click();true");ok("短袖不影响衣长",await ev('state.len===86'));
await ev("state.kind=0;state.panel=false;update();true");await click('#uploadButton');ok("未选文件时原方案保持不变",await ev("state.kind===0&&!state.panel"));
await ev("state.kind=0;state.hat=1;update();true");
await p.locator("nav button").nth(2).click();let image=files('镜面源码/ref2.jpg');await p.locator('#art').setInputFiles(image);await p.waitForFunction('!!art');await click('#clearArt');await pause(500);ok('移除印花后恢复皮标',await ev("outfit.children.some(o=>o.name.includes('皮标'))"));
await ev("state.dog=0;state.style=4;state.name='小青';update();$('chest').value='48';$('back').value='36';$('girth').value=29;$('req').value='参考蓝色外套';$('sizeMode').selectedIndex=1;$('chart').value='S,43,50,36,40\\n\\nM,47,56,34,37';fit();edition=3;prior=[{summary:'v1',decision:'旧版保留'}];true");
ok('略过尺码表空白行',await ev('fit().includes("S")&&fit().includes("M")'),await ev('fit()'));
await click('#sheetBtn');await p.fill('#sku','第3版');await p.fill('#opinion','绣字朝外');await p.fill('#quote','168');await click('#close');await click('#sheetBtn');ok('关闭再打开，保留未提交的报价和工艺',await ev("$('sku').value==='第3版'&&$('quote').value==='168'"));await click('#close');
await click('#openMirror');await click('#copyMerch');await p.waitForURL(/mirror#studio/);await p.waitForFunction("document.getElementById('itemName').textContent.includes('3D')");await click('#toStudio');await p.waitForFunction("window.ready===true",null,{timeout:60000});await pause(1600);
let back=await ev("[form(),edition,prior.length,state.name]");ok("试衣镜返回恢复尺寸、尺码表与版次",back[0].chest==='48'&&back[0].back==='36'&&back[1]===3&&back[2]===1&&back[3]==='小青',back);
let initial=await ev("JSON.stringify(state)");let q=await ev(`(async()=>{try{await applyRecord({form:{},state:{...initial},prior:[],edition:'不存在的版本',title:'异常导入'});return false}catch{return true}})()`);ok('畸形记录被拒且不改变当前设计',q&&initial===await ev('JSON.stringify(state)'));
await goto('/mirror');await ev("sample('beagle');true");await p.waitForFunction("!!still&&!!photoExample");await p.locator('#referenceFile').setInputFiles(image);await p.waitForFunction("!!state.special");await ev("$('refToggle').click();true");ok('上传图片转文字后没有无意义默认描述',!(await ev('modelPrompt()')).includes('the requested pet garment'),await ev('modelPrompt().slice(0,104)'));
await ev("sample('cat');true");await pause(400);await p.locator('#mediaFile').setInputFiles(files('比格犬-原始画面.png'));await p.waitForFunction("state.source==='file'&&!!still");ok('新上传素材不沿用示例的猫狗种类',await ev("state.animal!=='cat'||!!document.querySelector('#petConfirm')"));
await click('#clearSource');await pause(400);
await ev('showMode("split");true');await click('#enterFull');await pause(350);let state1=await ev('[$("splitBar").getBoundingClientRect().left,innerWidth/2,$("screen").getBoundingClientRect().width]');ok('全屏对比线居中',Math.abs(state1[0]-state1[1])<12,state1);
});
