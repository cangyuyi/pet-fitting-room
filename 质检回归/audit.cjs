const {run,r,fs,path,resultdir,viewport}=require('./helpers.cjs');
run(async ({p,ev,goto,ok,click,pause,snap,errors,warn})=>{
 let stats={};
 for(let [tag,url] of [['mirror','/mirror'],['studio','/']]){
  await p.setViewportSize(viewport);const start=Date.now();await goto(url);
  console.log(tag,Date.now()-start,await ev('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd.toFixed(0)'));
  await snap(tag,true);
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const axe=async n=>{
   let a=await ev(async()=>{let r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}});return r.violations.map(v=>[v.id,v.impact,v.nodes.map(t=>[t.target,t.failureSummary])])});
   fs.writeFileSync(path.join(resultdir,n+'.json'),JSON.stringify(a,null,2)); console.log(n,a.map(t=>t[0]+':'+t[2].length).join(' '));
  };
  await axe(tag);
  if(tag==='studio'){await click('#sheetBtn');await axe('order');await snap('sheet');await click('#close');await pause(220)}
  else{await click('#experiments');await axe('experiments');await snap('lab');await click('#dismiss');await pause(270)}
  let sizes=[[320,568],[375,812],[390,844],[430,932],[768,1024],[850,540],[851,540],[960,700],[1024,768],[1280,720],[1440,900],[1920,1080]];
  stats[tag]={};
  for(let [width,height] of sizes){
   await p.setViewportSize({width,height});await pause(380);
   let d=await ev(()=>{
    let info={overflow:[],invisible:[],overlap:[],excess:document.documentElement.scrollWidth-innerWidth};
    const list=[...document.querySelectorAll('button,a,label.file')].filter(b=>b.offsetWidth>0&&!b.closest('dialog'));
    const id=b=>b.id||b.textContent.slice(0,18);
    for(let a of list){
      let b=a.getBoundingClientRect(),cx=b.x+b.width/2,cy=b.y+b.height/2;
      if(a.scrollWidth>a.clientWidth+2||b.right>innerWidth+1||b.left< -1)info.overflow.push([id(a),a.scrollWidth-a.clientWidth,Math.round(b.right)]);
      if(cx>0&&cx<innerWidth&&cy>0&&cy<innerHeight&&!a.contains(document.elementFromPoint(cx,cy)))info.invisible.push(id(a));
      if(a.closest('#stage,header'))for(let other of list){if(other===a||!other.closest('#stage,header'))continue;const c=other.getBoundingClientRect();
       if(Math.min(b.bottom,c.bottom)>Math.max(b.y,c.y)+1 && Math.min(b.right,c.right)>Math.max(b.x,c.x)+1)info.overlap.push(id(a)+'/'+id(other))
      }
    }
    return info
    });
   stats[tag][width]=d;ok(tag+'-'+width,d.excess<=0&&d.overflow.length===0&&d.overlap.length===0,(d.overflow.length||d.excess||d.overlap.length)?d:'');
   if([320,390,851,1280].includes(width))await snap(tag+width,width<500);
  }
 }
 fs.writeFileSync(path.join(resultdir,'layouts.json'),JSON.stringify(stats,null,2));console.log([...new Set(warn)].slice(0,7))
});
