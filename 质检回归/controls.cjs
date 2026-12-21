const {run,files,r,path,fs,resultdir}=require('./helpers.cjs');
run(async({p,ev,goto,pause,ok,click,snap,assertev,errors})=>{
await goto('/');
await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
let audit={};
const accessibility=async tag=>{
 let a=await ev(async()=>{let s=await axe.run({runOnly:{type:"tag",values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}});return s.violations.map(v=>[v.id,v.nodes.map(k=>k.target[0]).slice(0,8)])});
 audit[tag]=a;ok(tag+'自动化无障碍',!a.length,a)
};
for(let i=0;i<4;i++){await p.locator('nav button').nth(i).click();await accessibility(['版型','配饰','印花','尺寸'][i])}
for(let g of ['matchBtn','liveBtn','orders','openMirror','looksBtn','showRef']){
 if(g==='showRef')await p.locator('nav button').first().click();
 await click('#'+g);await pause(360);await accessibility(g);await p.keyboard.press('Escape');await pause(140)
}
await ev("suit(0);draw();true");
let s=await ev(`(async()=>{let counts=[],bad=0;for(let i=0;i<10;i++){suit(i%6);draw();if(i===0||i===5||i===6||i===9)counts.push({...renderer.info.memory});if(outfit.children.length<2)bad++}suit(0);draw();counts.push({...renderer.info.memory});return {counts,bad}})()`);
ok("切换 10 次后回到原款，几何和纹理数量不持续增加",s.counts.at(-1).textures<=s.counts[0].textures+3&&s.counts.at(-1).geometries<=s.counts[0].geometries+2&&!s.bad,s);
await click('#dogMenu');await p.keyboard.press('Escape');await assertev('展开犬型菜单后可用 Escape 退出',"$('models').hidden&&$('dogMenu').getAttribute('aria-expanded')==='false'");
await click('#bare');await assertev('脱下衣服后按钮说明同步',"!outfit.visible&&$('bare').getAttribute('aria-label')==='穿上衣服'");await click('#bare');
await ev("window.savedCore={geom:renderer.info.memory.geometries,tx:renderer.info.memory.textures};suit(4);true");
await p.locator('nav button').nth(1).click();
let bad=await ev(`(()=>{let issue=[];for(let id of ['hats','ties','shoes']){let key=id==='hats'?'hat':id==='ties'?'tie':'boot',nodes=all('#'+id+' button');for(let k=0;k<nodes.length;k++){nodes[k].click();if(state[key]!==k||!nodes[k].classList.contains('active'))issue.push([id,k])}}return issue})()`);
ok('帽饰、颈饰、鞋袜逐款切换',!bad.length,bad);
await p.locator('nav button').nth(2).click();await p.locator('#art').setInputFiles(files('镜面源码/ref3.jpg'));await p.waitForFunction("!!art");await p.locator('#pattern button').nth(2).click();await assertev('连续纹样可缩放且不展示无效角度',"!$('artScale').hidden&&$('sliderrot').closest('.range').hidden");await accessibility('有图案');
await goto('/mirror');await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
await click('#service');await p.selectOption('#backend','self');await accessibility('服务设置');await click('#dismiss');
await click('#about');await accessibility('试穿说明');await click('#dismiss');
await click('#start');await p.waitForFunction("!!$('yesSend')&&!$('yesSend').disabled");await accessibility('发送确认');await click('#noSend');
await click('#selectCut');await accessibility('裁图');await click('#dismiss');
await p.locator('#mediaFile').setInputFiles(files('比格犬-原始画面.png'));await p.waitForFunction("state.source==='file'");await accessibility('新素材');await click('#start');await accessibility('选对象');await click('#dismiss');
await p.locator('[data-source=cat]').click();await pause(330);await click('#experiments');await p.locator('[data-run=a01]').click();await p.waitForFunction('movie.readyState>1');await accessibility('试穿实验');
fs.writeFileSync(path.join(resultdir,'audit-pages.json'),JSON.stringify(audit,null,2));ok('无脚本错误',!errors.length)
})
