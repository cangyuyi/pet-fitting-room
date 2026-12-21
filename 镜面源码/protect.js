// 依据参考物的主色收缩生成区，在衣物外使用原片，绝不把修复后的画面写回服务器原始帧。
const retention={enabled:false,angle:0,frames:0};
function imageBuffer(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;
 return [c,c.getContext('2d',{willReadFrequently:true})]
}
function hueOf(r,g,b){
 const hi=Math.max(r,g,b),lo=Math.min(r,g,b),z=hi-lo;
 if(z<1)return -1;
 let degrees=hi===r?(g-b)/z:hi===g?(b-r)/z+2:(r-g)/z+4;
 return (360+degrees*60)%360
}
function hexHue(c){
 let channels=[1,3,5].map(n=>parseInt(c.slice(n,n+2),16));return hueOf(...channels)
}
function selectHue(item){
 if(item.hue!=null)return item.hue;
 let im=document.getElementById('garment');
 if(!im?.naturalWidth)return -1;
 const [_,g]=imageBuffer(76,76);g.drawImage(im,0,0,76,76);
 let sample=g.getImageData(0,0,76,76).data,hist=new Float32Array(36);
 for(let i=0;i<sample.length;i+=4){
  let r=sample[i],gr=sample[i+1],b=sample[i+2],hi=Math.max(r,gr,b),c=hi-Math.min(r,gr,b);
  if(c<32||c<hi*.22||hi<40||!sample[i+3])continue;
  hist[Math.floor(hueOf(r,gr,b)/10)]+=c*c
 }
 let best=-1,weight=0;for(let i=0;i<36;i++){let v=hist[i]+.62*(hist[(i+35)%36]+hist[(i+1)%36]);if(v>weight){weight=v;best=i}}
 return weight>70000?best*10+5:-1
}
function restoreCoat(left,right,sideBySide,hue){
 if(!retention.enabled||hue<0||!left||!right)return right;
 const width=sideBySide?left.videoWidth/2:Math.min(right.width,1008),height=sideBySide?left.videoHeight:Math.round(width*right.height/right.width);
 if(!width||!height)return right;
 const w=width,h=height,stride=4,nx=Math.ceil(w/stride),ny=Math.ceil(h/stride),size=nx*ny;
 if(!retention.canvas||retention.canvas.width!==w||retention.canvas.height!==h){
  [retention.canvas,retention.ctx]=imageBuffer(w,h);retention.q=new Float32Array(size);retention.accum=new Float32Array((nx+1)*(ny+1))
 }
 const {canvas:target,ctx:g,q,accum}=retention;
 q.fill(0);accum.fill(0);
 if(sideBySide)g.drawImage(left,0,0,w,h,0,0,w,h);else g.drawImage(left,0,0,w,h);
 let anchor=g.getImageData(0,0,w,h),a=anchor.data;
 if(sideBySide)g.drawImage(right,w,0,w,h,0,0,w,h);else g.drawImage(right,0,0,w,h);
 let out=g.getImageData(0,0,w,h),z=out.data,weight=0;
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const k=(y*w+x)*4,r=z[k],b=z[k+2],v=z[k+1],hi=Math.max(r,v,b),chroma=hi-Math.min(r,v,b);
  if(chroma<17||hi<28||chroma/hi<.17)continue;
  const d=Math.abs(hueOf(r,v,b)-hue),err=Math.min(d,360-d);
  if(err>48)continue;
  const delta=Math.abs(a[k]-r)+Math.abs(a[k+1]-v)+Math.abs(a[k+2]-b);
  if(delta<21)continue;
  const f=Math.min(1,(48-err)/17,delta/95,chroma/46);
  q[(y>>2)*nx+(x>>2)]+=.25*f;weight+=f
 }
 const part=weight/(w*h*.25);
 retention.frames++;retention.support=part;
 if(part<.006||part>.62)return right;
 const st=nx+1;
 for(let j=0;j<ny;j++){let sum=0;for(let i=0;i<nx;i++){
  sum+=q[j*nx+i];accum[(j+1)*st+i+1]=sum+accum[j*st+i+1]
 }}
 const radius=Math.max(3,Math.round(Math.min(w,h)/133));
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  let x0=Math.max(0,i-radius),x1=Math.min(nx,i+radius+1),y0=Math.max(0,j-radius),y1=Math.min(ny,j+radius+1);
  let density=(accum[y1*st+x1]-accum[y0*st+x1]-accum[y1*st+x0]+accum[y0*st+x0])/((x1-x0)*(y1-y0));
  let t=Math.max(0,Math.min(1,(density-.058)/.30)),m=t*t*(3-2*t);
  q[j*nx+i]=Math.max(m,Math.min(1,q[j*nx+i]*2.35)*Math.min(1,density*9))
 }
 for(let y=0;y<h;y++){
  let row=(y>>2)*nx,next=Math.min(row+nx,size-nx),f=(y%4)*.25;
  for(let x=0;x<w;x++){
    let j=x>>2,k=Math.min(nx-1,j+1),d=(x%4)*.25;
    let blend=((1-d)*q[row+j]+d*q[row+k])*(1-f)+((1-d)*q[next+j]+d*q[next+k])*f;
    if(blend>.999)continue;
    let t=4*(y*w+x);
    z[t]=a[t]+blend*(z[t]-a[t]);z[t+1]=a[t+1]+blend*(z[t+1]-a[t+1]);z[t+2]=a[t+2]+blend*(z[t+2]-a[t+2])
  }
 }
 g.putImageData(out,0,0);return target
}
