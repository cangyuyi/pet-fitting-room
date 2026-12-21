const fs=require("fs");eval(fs.readFileSync("shape.js","utf8")+";global.frame=frame");
let data=[];
for(let id=0;id<3;id++){
const b=fs.readFileSync('assets/'+['shiba-inu','beagle','dach'][id]+'.glb'),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),p=28+n;
let a=(i,f)=>{let v=j.bufferViews[i];return new f(b.buffer,b.byteOffset+p+v.byteOffset,v.byteLength/4)},points=a(0,Float32Array),idx=a(3,Uint32Array),rows=[];
for(let k=0;k<=80;k++){
 let u=k/80,[cy,cz,co,si]=frame(u,id),segs=[];
 let vs=[];for(let i=0;i<points.length;i+=3){let x=points[i]+(id===2?.126:0),y=points[i+1]-cy,z=points[i+2]-cz;vs.push([x,y*co-z*si,z*co+y*si])}
 for(let i=0;i<idx.length;i+=3){
  let cut=[];
  for(let l=0;l<3;l++){let [x,y,z]=vs[idx[i+l]],[X,Y,Z]=vs[idx[i+(l+1)%3]];if((z>0)!=(Z>0)){let t=z/(z-Z);cut.push([x+(X-x)*t,y+(Y-y)*t])}}
  if(cut.length===2)segs.push(cut)
 }
 let r=[];for(let l=0;l<128;l++){
  let w=2*Math.PI*l/128,dx=Math.sin(w),dy=Math.cos(w),m=9;
  for(let [[x,y],[X,Y]] of segs){let u=dy*x-dx*y,v=dy*X-dx*Y;if((u>0)!=(v>0)){let t=u/(u-v),d=(x+(X-x)*t)*dx+(y+(Y-y)*t)*dy;if(d>0)m=Math.min(m,d)}}
  r.push(m)
 }
 rows.push(r);if(k%8===0)console.log(id,k, r.filter((v,i)=>i%8===0).map(v=>Math.round(v*1000)).join(' '))
}
data.push(rows.map((row,k)=>row.map((v,l)=>{let avg=0,w=0;for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){let m=Math.exp(-.24*i*i-.17*j*j);w+=m;avg+=m*rows[Math.max(0,Math.min(80,k+i))][(l+j+128)%128]}return Math.round(10000*Math.max(avg/w,v-.009))})))
}
fs.writeFileSync('assets/r.json',JSON.stringify(data))
