// 头部细节的几何位置基于原始犬体的局部采样，嘴唇与触须根部单独投射到曲面。
const clothMaps={},surfaceMemo=new Map();
async function warmTextures(){
 await Promise.all(Object.entries(pbrFiles).map(async ([key,url])=>{
  let im=new Image();im.src=url;await im.decode();clothMaps[key]=im
 }))
}
function textileMap(name,x,y,turn=false){
 let id=[name,x,y,turn].join(':');if(surfaceMemo.has(id))return surfaceMemo.get(id);
 const map=tex(clothMaps[name]);map.wrapS=map.wrapT=T.RepeatWrapping;
 if(name!=='diffuse')map.colorSpace=T.NoColorSpace;
 map.repeat.set(x,y);if(turn)map.rotation=PI*.5;
 map.anisotropy=8;map.userData.shared=true;surfaceMemo.set(id,map);return map
}
function wool(c,x,y,strength=.36,turn=false,source=null){
 let map=source||textileMap('diffuse',x,y,turn);
 let m=new T.MeshPhysicalMaterial({color:c,map,normalMap:textileMap('normal',x,y,turn),normalScale:new T.Vector2(strength,-strength),roughnessMap:textileMap('roughness',x,y,turn),aoMap:textileMap('ao',x,y,turn),aoMapIntensity:.46,roughness:1,side:T.DoubleSide,sheen:.74,sheenRoughness:.84,sheenColor:new T.Color(c).lerp(new T.Color(0xffe8ce),.16).multiplyScalar(source?.115:.23)});
 if(!source)m.color.multiplyScalar(1.50);
 return m
}
function sewTube(points,rootRadius,endRadius,n=6){
 let pts=[],ind=[],uv=[],u=new V(),v=new V(),t=new V(),s=new V(0,1,0);
 for(let i=0;i<points.length;i++){
  let q=i/(points.length-1),r=rootRadius*(1-q)+endRadius*q,p=points[i];
  t.subVectors(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]).normalize();
  if(i===0&&Math.abs(t.y)>.87)s.set(1,0,0);
  u.crossVectors(s,t).normalize();v.crossVectors(t,u).normalize();s.copy(v);
  for(let j=0;j<=n;j++){
   let a=TAU*j/n;pts.push(...p.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a)).toArray());
   uv.push(q,j/n);if(i*j){let k=i*(n+1)+j;ind.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();return geo
}
function shibaSkin(body,id){
 let geom=body.geometry,p=geom.attributes.position,col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(x);
 let warm=1,green=1,blue=1;
 if(id===0){
  let ear=smooth((y-.734)/.117)*smooth((ax-.068)/.1);
  p.setXYZ(i,x*(1+.13*ear),y+ear*.087,z-.038*ear);
  let eye=Math.exp(-(((ax-.11)/.061)**2+((y-.56-.18*(ax-.109))/.034)**2+((z-.748)/.052)**2));
  let rim=smooth((y-.375)*7)*smooth((z-.27)*7);
  let shade=1-eye*.43;
  let bridge=Math.exp(-(((y-.5)/.046)**2+((z-.852)/.055)**2))*smooth((.091-ax)*13);
  let corner=Math.exp(-(((y-.393)/.022)**2+((z-.757)/.045)**2))*smooth((ax-.08)*30);
  warm=shade*(.90+.06*rim-.15*bridge-.33*corner);green=shade*(1.045-.19*bridge-.37*corner);blue=shade*(1.09-.21*bridge-.39*corner)
 }
 let floorDark=.79+.21*smooth((y+.87)/.11);
 let ao=(1-.14*smooth((-y+.04)/.24)*smooth((.37-Math.abs(z))/.2))*floorDark;
 col[i*3]=ao*warm;col[i*3+1]=ao*green;col[i*3+2]=ao*blue
 }
 geom.setAttribute('color',new T.BufferAttribute(col,3));body.material.vertexColors=true;
 return col
}
function leatherGrain(){
 let c=cvs(384,384),g=c.getContext('2d');g.fillStyle='#858585';g.fillRect(0,0,c.width,c.height);
 let z=81,r=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<11500;i++){let x=r()*384,y=r()*384;
 let grad=g.createRadialGradient(x,y,.05,x,y,2.1+r()*2.8);grad.addColorStop(0,'#ededed');grad.addColorStop(.7,'#888');grad.addColorStop(1,'#363636');g.fillStyle=grad;g.fillRect(x-3,y-3,6,6)}
 let t=tex(c);t.colorSpace=T.NoColorSpace;return t
}
function faceGeometry(obj,id,body,eyes){
 let head=new T.Group();head.name='面部微结构';obj.add(head);
 const add=(g,m,name,parent=head)=>{let o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;parent.add(o);return o};
 let black=new T.MeshStandardMaterial({color:0x170e0c,roughness:.56}),wet=new T.MeshStandardMaterial({color:0x100909,roughness:.17}),lash=new T.MeshStandardMaterial({color:0x503c2b,roughness:.78});
 function ell(parent,center,r,mat,label){let m=add(new T.SphereGeometry(1,36,24),mat,label,parent);m.position.copy(center);m.scale.set(...r);return m}
 for(let [j,e] of eyes.entries()){
  let dir=j?-1:1,eye=new T.Group();eye.name='眼睑和眼球';eye.position.set(...e);eye.rotation.order='YXZ';eye.rotation.y=dir*.54;eye.rotation.x=-.008;eye.rotation.z=dir*(id===0?.225:.125);head.add(eye);
  ell(eye,new V(0,0,.002),[.033,.018,.012],black,'眼眶');
  ell(eye,new V(-dir*.003,0,.008),[.019,.016,.011],new T.MeshStandardMaterial({color:0x301b0f,roughness:.27}),'虹膜');
  ell(eye,new V(-dir*.004,.002,.011),[.014,.013,.009],wet,'瞳孔');
  for(let sign of [1,-1]){
   let points=Array.from({length:25},(_,i)=>{let t=PI*i/24;return new V(.033*Math.cos(t),.017*sign*Math.sin(t),.004+.008*Math.sin(t))});
   add(sewTube(points,sign>0?.004:.0022,.0016,8),black,'睑缘',eye)
  }
  let gl=new T.MeshBasicMaterial({color:0xfff9e8});
  ell(eye,new V(.001,.0066,.0199),[.0034,.0023,.0008],gl,'柔光反射');
  ell(eye,new V(-.005,.006,.020),[.0017,.0012,.0008],gl,'窗光');
  let dark=new T.MeshStandardMaterial({color:0x160d0c,roughness:.68});
  for(let i=0;i<8;i++){let r=.014+i*.002,pts=[new V(dir*r,.015,.011),new V(dir*(r+.003),.0175,.013),new V(dir*(r+.005),.019,.016)];add(sewTube(pts,.00052,.00012,4),dark,'上睫毛',eye)}
 }
 if(id!==0)return;
 let grain=leatherGrain();
 let nose=new T.Group();nose.name='鼻镜';nose.position.set(0,.455,.926);nose.rotation.x=-.25;head.add(nose);
 let shape=new T.SphereGeometry(1,128,88),p=shape.attributes.position;let pigment=[];
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  let d=Math.min(1,Math.exp(-(((Math.abs(x)-.55)/.2)**2+((y-.03)/.21)**2)))*smooth(z*2);
  let pit=.011*Math.exp(-x*x*250)*Math.max(0,-y);p.setXYZ(i,x*(.053+.014*y),y*.033,z*.032-d*.0105-pit);let v=.90-.89*Math.pow(d,.48);pigment.push(v,v,v)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(pigment,3));shape.computeVertexNormals();
 add(shape,new T.MeshStandardMaterial({color:0x1d181a,vertexColors:true,bumpMap:grain,bumpScale:.0025,roughness:.58}),'鼻头',nose);
 body.updateMatrixWorld(true);
 let ray=new T.Raycaster();
 const skin=(dir,y,z)=>{ray.set(new V(dir*.5,y,z),new V(-dir,0,0));return ray.intersectObject(body,false)[0]?.point??new V(.09*dir,y,z)};
 let whiskerMat=new T.MeshStandardMaterial({color:'#57473b',roughness:.75,transparent:true,opacity:.58,depthWrite:false});
 for(let k of [-1,1]){
 let lip=[];
 for(let i=0;i<=48;i++){
  let f=i/48,t=f*1.466,y=.395-.012*Math.sin(f*PI)+.006*f;
  let dir=new V(Math.sin(t)*k,0,Math.cos(t)),from=new V(0,y,.74).addScaledVector(dir,.48);
  ray.set(from,dir.clone().negate());let hit=ray.intersectObject(body,false)[0];if(hit)lip.push(hit.point.addScaledVector(dir,.00019))
 }
 let line=new T.CatmullRomCurve3(lip).getPoints(66);
 add(sewTube(line,.0023,.0029,9),black,'唇线');
 for(let i=0;i<12;i++){
 let z=.869-.014*(i%5)+.004*Math.cos(i*11),y=.411+.012*Math.floor(i/5)+.004*Math.sin(i*8),a=skin(k,y,z);
 let size=.0010+i%3*.00028;
 ell(head,a,[size,size*.84,size],lash,'触须根部');
 if(i%4!==2){
  let t=.55-i*.087,curv=.029*Math.cos(2*i);
  let b=a.clone().add(new V(.045*k,t*.028,.004+curv*.6)),c=a.clone().add(new V((.083+.031*Math.sin(i*39))*k,t*.064-.012,-.032+curv));
  add(sewTube(new T.QuadraticBezierCurve3(a,b,c).getPoints(14),.00062,.00008,5),whiskerMat,'触须')
 }
 }
 }
}
// 对立耳犬保留两处真实耳孔，翻折罗纹和帽身分别建网格。
function alpineHat(id,s,cream){
 const shiba=id===0,base=s.hatColor,accent=palette()[5];
 let [cx,cy,cz,rx,rz,height]=[[0,.646,.539,.249,.251,.215],[0,.69,.523,.259,.238,.212],[-.155,.777,.502,.288,.295,.232]][id];
 const ang=s.hatTilt*PI/180,scale=s.hatSize*.01;
 function transform(x,y,z){
  return new V(cx+scale*(x*Math.cos(ang)-y*Math.sin(ang)),cy+s.hatY*.003+scale*(x*Math.sin(ang)+y*Math.cos(ang)),cz+s.hatZ*.003+z*scale)
 }
 function pos(t,v,extra=0,rib=0){
  let phi=v*PI/2,co=Math.cos(phi),si=Math.sin(phi);
  let seam=Math.pow((1+Math.cos(t*6+.14))*.5,18);
  let q=co*(1+.049*Math.sin(v*PI*2)-seam*.018*v+.006*Math.sin(t*11+v*6)+.006*Math.sin(t*22-v*7));
  let edge=(shiba?.012:.004)*Math.sin(t)**2+.021*Math.cos(t)-.008*Math.cos(2*t+.7);
  let y=height*si+edge*(1-si)+.004*Math.cos(t*4-.35)*(1-v);
  let flute=rib?(.5+.5*Math.cos(96*t+.3))*rib:0;
  return transform((rx*q+extra+flute)*Math.sin(t)-.023*v*v,y+extra*.36*v,(rz*q+extra+flute)*Math.cos(t)-.032*v*v)
 }
 function add(g,m,name){const obj=put(g,m,name);obj.userData.zone='头饰';return obj}
 let spin=(u,v)=>{let d=(v-.445)/.257,w=shiba?.382*Math.sqrt(Math.max(0,1-d*d)):0;return (u<0?1.195-w:1.195+w)+Math.abs(u)*(u<0?-1.195+w:PI-1.195-w)};
 function patch(n,m,func,uvFn,name,mat){
  let a=[],uv=[],tri=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   let x=i/n,y=j/m;
   let p=func(x,y);a.push(p.x,p.y,p.z);uv.push(...uvFn(x,y));
   let k=i*(m+1)+j;if(i*j)tri.push(k-m-2,k-1,k,k-m-2,k,k-m-1)
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();add(g,mat,name)
 }
 function ring(fn,diam,color,name,n=176){let ps=Array.from({length:n+1},(_,i)=>fn(i/n));let mat=meshmat({color,roughness:.94});add(sewTube(ps,diam,diam,9),mat,name)}
 let jacquard=cvs(2048,512),g=jacquard.getContext('2d');g.fillStyle=base;g.fillRect(0,0,2048,512);
 for(let x=0;x<2048;x+=128){
   for(let j=0;j<11;j++)for(let k=0;k<11;k++){
    let a=Math.abs(j-5),b=Math.abs(k-5);
    if((a===0||b===0||a===b&&a<4||a+b===4)&&(a+b>1)){
      g.fillStyle=cream;g.fillRect(x+j*8+20,132+k*8,8.1,8.1)
    }
   }
   g.fillStyle=accent;g.beginPath();g.moveTo(x,154);g.lineTo(x+14,176);g.lineTo(x,198);g.lineTo(x-14,176);g.fill()
 }
 for(let y of [112,120,229,237]){g.fillStyle=cream;g.fillRect(0,y,2048,4)}
 g.fillStyle=woven(0);g.globalAlpha=.49;g.fillRect(0,0,2048,512);
 const map=tex(jacquard);
 for(let side of [-1,1])for(let half of [-1,1]){
   let longitude=(a,b)=>side*spin(half*(.00000001+a*.99999999),b);
   patch(88,76,(a,b)=>pos(longitude(a,b),b),(a,b)=>[.5+longitude(a,b)/TAU,b],'帽身提花',wool(0xffffff,4.2,1.12,.36,false,map))
 }
 if(shiba)for(let side of [-1,1]){
  const loop=(a,e)=>pos(side*(1.195+.382*Math.cos(TAU*a)),.445+.257*Math.sin(TAU*a),e);
  ring(q=>loop(q,.002),.008,base,'耳孔包边',108);
  ring(q=>loop(q,.010),.0023,base,'耳孔锁线',108);ring(q=>loop(q,-.011),.013,new T.Color(base).multiplyScalar(.31),'耳孔衬里',112)
 }
 patch(480,16,(a,b)=>pos(a*TAU,.01+.178*b,.009+.006*Math.sin(b*PI),.0045),(a,b)=>[a,b],'翻折罗纹',wool(base,4,.2,.37));
 for(let v of [.01,.188])ring(a=>pos(a*TAU,v,.012,.0035),.0067,base,'帽檐拷边',325);
 ring(a=>pos(a*TAU,.049,.016,.0045),.0017,cream,'帽檐缝线',320);
 for(let i=0;i<6;i++)ring(a=>pos(TAU*i/6,.54+.46*a,.001),.0019,base,'收针线',44)
 let core=pos(0,1);core.y+=.044*scale;
 let fluff=new T.SphereGeometry(.044*scale,38,26);fluff.translate(...core.toArray());add(fluff,wool(cream,.9,.8,.39),'毛球芯');
 let n=10240,pts=new Float32Array(n*9),normal=new Float32Array(n*9),tint=new Float32Array(n*9);
 let seed=1947,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<n;i++){
   let w=rand()*TAU,z=rand()*2-1,u=Math.sqrt(1-z*z),dir=new V(u*Math.sin(w),z,u*Math.cos(w)),side=new V(Math.cos(w),0,-Math.sin(w));
   let shade=.68+.34*rand(),r=(.053+rand()*.010+.005*Math.sin(9*w+12*z)*Math.sin(w*21-7*z))*scale;
   for(let j=0;j<3;j++){
    let p=core.clone().addScaledVector(dir,j===2?r:.042*scale).addScaledVector(side,(j===2?(rand()-.5)*.021:j?.0016:-.0016)*scale);
    p.toArray(pts,i*9+j*3);dir.toArray(normal,i*9+j*3);tint.fill(shade*(j===2?1.15:.78),i*9+j*3,i*9+j*3+3)
   }
 }
 let geom=new T.BufferGeometry();for(let [a,arr] of [['position',pts],['normal',normal],['color',tint]])geom.setAttribute(a,new T.BufferAttribute(arr,3));add(geom,meshmat({color:cream,vertexColors:true,roughness:1}),'绒球纱束')
}
