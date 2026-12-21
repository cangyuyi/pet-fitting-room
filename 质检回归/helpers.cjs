const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core');
const r=path.resolve(__dirname,'..'),files=x=>path.join(r,x);
const base=process.env.URL||'http://127.0.0.1:54940';
const resultdir=path.resolve(r,'run',process.env.LABEL||'trial');
fs.mkdirSync(resultdir,{recursive:true});
const viewport={width:1376,height:920};
async function fixtures(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--no-first-run','--disable-default-apps','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const c=await browser.newContext({viewport,acceptDownloads:true,locale:'zh-CN',reducedMotion:'reduce'});
 const p=await c.newPage();
 let errors=[],warn=[],results=[];
 p.setDefaultTimeout(26000);
 await c.route('**/*',route=>{let u=new URL(route.request().url());if(['127.0.0.1','localhost'].includes(u.hostname)||['data:','blob:','file:','about:'].includes(u.protocol))return route.continue();return route.abort()});
 await p.routeWebSocket(/wss:\/\//,ws=>ws.close({code:1000,reason:'测试不连接外部服务'}));
 p.on('pageerror',err=>{errors.push(err.stack?.slice(0,380)); console.log('PAGE ERR',String(err).slice(0,140))});
 p.on('console',m=>{if(['warning','error'].includes(m.type()))warn.push(m.text().slice(0,200))});
 const pause=ms=>p.waitForTimeout(ms),snap=async(n,fullPage=false)=>{await pause(180);await p.screenshot({path:path.join(resultdir,n+'.png'),fullPage,timeout:45000})};
 const goto=async u=>{await p.goto(u.startsWith('file:')?u:base+u,{waitUntil:'load',timeout:90000});if(u.includes('mirror')||decodeURI(u).includes('AI宠物试衣镜'))await p.waitForFunction(()=>document.getElementById('replay').readyState>=2||window.photoExample,{},{timeout:45000});else await p.waitForFunction(()=>window.ready===true,null,{timeout:65000});await pause(260)};
 const ev=(fn,...a)=>p.evaluate(fn,...a),ok=(name,b,value='')=>{results.push([name,!!b,value]);console.log(b?'PASS':'FAIL',name,typeof value==='object'?JSON.stringify(value).slice(0,250):value);return b};
 const click=s=>p.locator(s).first().click();
 const assertev=async(name,expr)=>ok(name,await ev(expr));
 async function done(){fs.writeFileSync(path.join(resultdir,'out.json'),JSON.stringify({results,errors,warn:[...new Set(warn)]},null,2));console.log('done',results.filter(t=>t[1]).length+'/'+results.length,errors.length+' runtime errors');await browser.close();if(errors.length||results.some(r=>!r[1]))process.exitCode=1;}
 return {browser,c,p,ev,goto,ok,click,assertev,pause,snap,done,errors,results,warn}
}
async function run(fn){let x=await fixtures();try{await fn(x)}catch(e){console.error(e.stack?.slice(0,620));await x.snap('failed').catch(()=>{});process.exitCode=1}finally{await x.done();process.exit(process.exitCode||0)}}
module.exports={fixtures,run,viewport,base,resultdir,files,r,fs,path};
