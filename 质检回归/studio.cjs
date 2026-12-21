const {run,files,r,resultdir,fs,path}=require('./helpers.cjs');
run(async ({p,ev,goto,click,pause,snap,errors,ok,assertev})=>{
const wait=(fn,ms=30000)=>p.waitForFunction(fn,null,{timeout:ms});
await goto('/');
await assertev('完成三维场景加载',"model&&outfit.children.length>0&&raw.length===3&&renderer.info.render.triangles>300000");
let profile=await ev(`(()=>{let t=performance.now(),total=0,bad=0,empty=0,meshes=0;
for(let type=0;type<5;type++)for(let style=0;style<9;style++){
 state={...initial,hat:0};kind(type);chooseStyle(style);rebuild();total++;
 if(outfit.children.length<2)empty++;
 for(let m of outfit.children){let a=m.geometry.attributes.position;meshes++;for(let j=0;j<a.array.length;j++)if(!Number.isFinite(a.array[j]))bad++}
}
state={...initial};update();return {total,bad,empty,meshes,ms:Math.round(performance.now()-t)}})()`);
ok('5 版型 × 9 花型网格非空且无非法坐标',profile.total===45&&!profile.bad&&!profile.empty,profile);
let grid=await ev(`(()=>{let c=[0,0,0];state.dog=2;$('sizeMode').selectedIndex=2;
for(let x=34;x<=66;x++)for(let y=28;y<=52;y++){$('chest').value=x;$('back').value=y;c[Math.min(sizing().names.length,2)]++}
state.dog=0;$('sizeMode').selectedIndex=0;return c})()`);ok('825 组尺码网格校验',grid.join()==='501,278,46',grid);
await click('#dogMenu');await p.locator('.dogItem').nth(2).click();await wait('state.dog===2');await p.locator('nav button').nth(3).click();
let set=async(k,v)=>p.fill('#'+k,String(v));
await set('chest',48);await set('back',36);await set('girth',31);await p.selectOption('#sizeMode',{index:2});await assertev('边界多候选',"sizing().names.join().includes('C7')&&sizing().names.join().includes('C3')");
for(let [num,name] of [[34,'C7'],[38,'C3'],[42,'C4']]){await set('back',num);await assertev('同胸围背长'+num,'sizing().names.length===1&&sizing().names[0].includes("'+name+'")')}
await click('#dogMenu');await p.locator('.dogItem').nth(1).click();await wait('state.dog===1');await assertev("换犬后专用表失效","$('sizeMode').selectedIndex===0&&$('sizeMode').options[2].disabled");
await p.selectOption('#sizeMode',{index:1});
for(let [row,valid] of [['M,49,48,37,45',false],['M,40,48,20,40,46',false],['M,40,48,20,40',true],['X,0,3,35,50',false],['X，40，48，36，42',true],['\n\n',false],['M\t41\t52\t40\t55',true],['M,40,0x32,40,42',false],['M,40,52,34,44',true]]){await set('chart',row);await assertev('尺码表 '+JSON.stringify(row),'!!sizing().invalid==='+(!valid))}
for(let [id,num] of [['chest','0'],['back','201'],['girth','-1'],['back','42.01']]){
 let old=await p.locator('#'+id).inputValue(); await set(id,num);await assertev('拦截 '+id+'='+num,'!!sizing().invalid');await set(id,old)
}
await set('req','衣摆想短一点，领口宽松些，保留刺绣。');
await click('#infer');await assertev('解析明确的两个改版项',"state.len<86&&state.neck>2");
await click('#undo');await assertev('撤销改版',"state.len===86&&state.neck===2");await click('#redo');await assertev('重做改版',"state.len<86&&state.neck>2");
await p.locator('nav button').nth(2).click();await p.fill('#letters','南瓜');
await p.locator('#art').setInputFiles(files('镜面源码/ref3.jpg'));await wait("!!art&&!$('artBox').hidden");
await ev("window.oldArtwork=art.src");await p.locator('#art').setInputFiles({name:'不是图片.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not a picture')});await pause(400);await assertev('无效图片不覆盖原图','!!art&&oldArtwork===art.src');
await click('#sheetBtn');await assertev('未核价不可确认',"$('approve').disabled&&$('maker').disabled");
await set('sku','X03');await set('quote','260 元，7 天');await set('opinion','衣长参考旧样，核对颈围和袖口。');await assertev('先版师后宠主', "!$('maker').disabled&&$('owner').disabled");
await p.check('#maker');await p.check('#owner');await set('quote','200 元，5 天');await assertev('改报价撤销签核',"!$('maker').checked&&!$('owner').checked&&$('approve').disabled");
await p.check('#maker');await p.check('#owner');await click('#close');await pause(200);await click('#sheetBtn');await assertev('重开不丢报价且签核不沿用',"$('quote').value==='200 元，5 天'&&!$('owner').checked");
await p.check('#maker');await p.check('#owner');await click('#approve');await wait("!modal.open&&edition===2");
await assertev('仅一份确认记录',"(async()=>{let a=await storeOrder('getAll');return a.length===1&&a[0].detail.agreed&&a[0].state.name==='南瓜'&&a[0].form.girth==='31'})()");
await click('#orders');await wait("!!document.querySelector('.archiveItem')");let [file]=await Promise.all([p.waitForEvent('download'),p.getByText('导出',{exact:true}).last().click()]);
let dest=path.join(resultdir,'plan.json');await file.saveAs(dest);let data=JSON.parse(fs.readFileSync(dest,'utf8'));ok('JSON 导出完整',data.detail.agreed&&data.art.startsWith('data:image/png;')&&data.summary.includes('南瓜')&&data.edition===1);
await p.locator('#infile').setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...data,edition:'vX'}))});await wait("$('importState')?.innerText.includes('未导入')");await assertev('错误导入不改变当前版次',"edition===2&&state.name==='南瓜'");
await p.locator('#infile').setInputFiles(dest);await wait("!modal.open&&edition===2&&state.name==='南瓜'");
await assertev('重新导入确认快照',"prior.length===1&&form().chest==='48'&&form().girth==='31'&&art.src===oldArtwork");
await click('#orders');await p.getByText('实穿反馈',{exact:true}).click();await set('after','袖口再放大一点');await click('#fix');await wait("!modal.open&&$('req').value.includes('袖口再放大一点')");await assertev('返修承接且不改旧版',"edition===2&&!prior[0].summary.includes('袖口再放大一点')");
await click('#sheetBtn');await assertev('新一版不复用旧工艺或旧价', "!$('price')&&!$('sku').value&&!$('quote').value&&!$('opinion').value");await set('sku','X04');await click('#close');await pause(200);
await set('girth','30');await click('#sheetBtn');await assertev('重新量体清空旧报价', "!$('sku').value&&$('approve').disabled");
await ev("window.print=()=>window.qaPrint=true");await click('#paper');await wait("!!window.qaPrint");await pagePDF();
async function pagePDF(){
 const b=await p.pdf({format:'A4',printBackground:true});fs.writeFileSync(path.join(resultdir,'order.pdf'),b);
 ok('打印页可生成且标明待确认',b.length>3000&&await ev("$('print').textContent.includes('待确认草稿')&&$('print').textContent.includes('30')"),b.length)
}
await click('#save');await wait("!savePending");let a=await ev("storeOrder('getAll').then(a=>a.length)");ok('另存新方案保留历史',a===2,a);
await click('#orders');await wait("document.querySelectorAll('.archiveItem').length===2");p.once('dialog',d=>d.accept());await p.getByText('删除',{exact:true}).first().click();await wait("document.querySelectorAll('.archiveItem').length===1");await click('#close');await pause(250);
await ev("tab(0);realStyle(1);true");await snap("jacket");await ev("suit(0);true");await pause(400);
let g=await ev(`(async()=>{let b=await glb(),g=(await new GLTFLoader().parseAsync(b,'')).scene,meshes=[];g.traverse(x=>{if(x.isMesh)meshes.push(x.name)});return [b.byteLength,meshes.length,meshes.some(t=>t==='犬衣主片'),meshes.includes('细绒毛'),meshes.includes('帽身提花')]})()`);ok('GLB 实际导出回读保留犬体、主片和毛线帽',g.slice(2).every(Boolean),g);
await ev("window.indexedWas=storeOrder;storeOrder=async()=>{throw Error('模拟存储不可用')}");let [bk]=await Promise.all([p.waitForEvent('download'),click('#save')]);ok('本机存储失败时可下载备份',bk.suggestedFilename().endsWith('.json'));ok('无未处理脚本错误',!errors.length)
});
