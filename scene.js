const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,V=T.Vector3,TAU=2*PI,clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>(x=clip(x))*x*(3-2*x);
const dogs=['柴犬','比格犬','腊肠犬'],styles=['雪花针织','学院条纹','菱格绗缝','英伦格纹','雏菊印花','灯芯绒','蓝白手织','雪地夹克','橘色绗缝'],colors=[['#972637','枣红'],['#174f44','松石绿'],['#24436b','海军蓝'],['#c27e23','焦糖黄'],['#72608c','雾紫'],['#e6ceab','燕麦米'],['#ed9f9d','蜜桃粉'],['#97b8cf','晴空蓝'],['#65734c','橄榄绿'],['#33302e','炭灰'],['#fffff8','白色'],['#ed6033','柿橙']];
let state={dog:0,style:0,color:0,len:86,ease:2,neck:2,kind:0,hat:2,tie:0,boot:0,hatColor:'#922436',tieColor:'#206053',bootColor:'#6a3e2a',hatSize:100,hatTilt:0,hatY:0,hatZ:0,paint:null,band:8,arm:5,cover:5,flare:2,detail:1,dx:0,dy:0,rot:0,fontSize:70,tint:false,name:'',place:0,panel:false,repeat:false,mark:25},art=null;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.02,80),stage=$('stage'),renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.domElement.id='view';renderer.domElement.setAttribute('aria-label','三维犬模与服装预览。可拖动旋转，或用下方按钮切换视角。');stage.prepend(renderer.domElement);
renderer.setPixelRatio(Math.min(Math.max(1.28,window.devicePixelRatio),2));renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;
let ctl=new OrbitControls(camera,renderer.domElement);
ctl.enablePan=false;ctl.enableDamping=true;ctl.dampingFactor=.14;ctl.minDistance=1.8;ctl.maxDistance=8;ctl.maxPolarAngle=PI*.534;ctl.minPolarAngle=.06;ctl.rotateSpeed=.75;ctl.autoRotateSpeed=2.5;
let contextLost=false;
renderer.domElement.addEventListener('webglcontextlost',e=>{
 e.preventDefault();contextLost=true;
 if(document.getElementById('modal')?.open)document.getElementById('modal').close();
 window.bootProblem('图形设备连接已中断，正在尝试恢复。重新载入会清空未保存的修改。')
});
renderer.domElement.addEventListener('webglcontextrestored',()=>{
 contextLost=false;window.updateLight=true;dirty=true;
 if(window.ready){document.querySelector('header').inert=false;$('work').inert=false;$('loading').hidden=true;resize()}
});
let pose=0,dirty=true,distance=4.45,center=.04;
function aim(a=0){
 pose=a;let [x,y,z]=[[.778,.195,.63],[1,.06,0],[.001,.1,1],[.24,1,.04],[-.85,.18,-.5]][a];
 ctl.target.set(0,state.hat===2?-.012:state.hat?.048:-.035,0);camera.position.set(x,y,z).normalize().multiplyScalar(distance).add(ctl.target);ctl.update();dirty=true;
}
function resize(){let w=stage.clientWidth,h=stage.clientHeight;if(!h)return;let ratio=w/h;renderer.setSize(w,h,false);camera.aspect=ratio;camera.updateProjectionMatrix();let k=camera.position.distanceTo(ctl.target)/distance;distance=Math.max(innerWidth<=850?5.9:5.32,5.27/ratio);if(k<.01)k=1;camera.position.sub(ctl.target).setLength(distance*clip(k,.5,1.6)).add(ctl.target);ctl.maxDistance=distance*1.7;ctl.minDistance=distance*.226;ctl.update();dirty=true}
ctl.addEventListener('change',()=>dirty=true);new ResizeObserver(resize).observe(stage);resize();aim();
let subject=new T.Group(),outfit=new T.Group(),model,animalCache=[],ticket=0;
scene.add(subject);subject.add(outfit);
scene.add(new T.HemisphereLight(0xf7f9ff,0xf9e4d1,1.59));
function light(x,y,z,c,p){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l}
let key=light(3.5,5,4,0xfff9ef,1.92);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-1.85,right:1.85,top:1.85,bottom:-1.85,near:.4,far:16});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.005;key.shadow.bias=-.00025;key.shadow.radius=4;
light(-3,4,-3,0xfffaea,1.87);light(1,1,-4,0xccd9ef,.61);
let floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.022,color:0x4d3928}));floor.rotation.x=-PI/2;floor.position.y=-.878;floor.receiveShadow=true;scene.add(floor);
function cvs(w,h){let x=document.createElement('canvas');x.width=w;x.height=h;return x}
function tex(c){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return t}
let shadeGroup=new T.Group;scene.add(shadeGroup);
function shadow(x,z,w,h,p){
 let c=cvs(192,192),g=c.getContext('2d'),grad=g.createRadialGradient(96,96,0,96,96,96);
 for(let [i,a] of [[0,p],[.28,p*.66],[.68,p*.17],[1,0]])grad.addColorStop(i,'rgba(48,29,12,'+a+')');
 g.fillStyle=grad;g.fillRect(0,0,192,192);let plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));plane.rotation.x=-PI/2;plane.position.set(x,-.871,z);shadeGroup.add(plane)
}
function clean(group){
 group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map&&!o.material.map.userData.shared)o.material.map.dispose();o.material.dispose()}});group.clear()
}
const dogLoading=[];
function preloadDog(id){
 if(animalCache[id])return Promise.resolve(animalCache[id]);
 if(dogLoading[id])return dogLoading[id];
 dogLoading[id]=(async()=>{
 let bytes=Uint8Array.from(atob(raw[id]),a=>a.charCodeAt(0));
 let obj=(await new GLTFLoader().parseAsync(bytes.buffer,'')).scene;
 obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.metalness=0;o.material.roughness=.93;o.material.map.anisotropy=8;o.material.normalScale.set(1.2,1.2)}});
 groom(obj,id);animalCache[id]=obj;return obj
 })().finally(()=>{dogLoading[id]=null});
 return dogLoading[id]
}
async function dog(id){
 let turn=++ticket;
 await preloadDog(id);if(turn!==ticket)return false;
 if(model===animalCache[id]){state.dog=id;dirty=true;return true}
 if(model)subject.remove(model);model=animalCache[id];subject.add(model);state.dog=id;
 let f=new T.Box3().setFromObject(model);floor.position.y=f.min.y-.001;clean(shadeGroup);shadeGroup.position.y=f.min.y+.873;
 shadow(.02,-.04,1.56,3.05,.392);model.traverse(o=>{if(o.isMesh&&o.name==="犬体"){let pos=o.geometry.attributes.position,pts=[[],[],[],[]];for(let i=0;i<pos.count;i++)if(pos.getY(i)<f.min.y+.056)pts[(pos.getX(i)>0?2:0)+(pos.getZ(i)>0?1:0)].push([pos.getX(i),pos.getZ(i)]);
 for(let p of pts)if(p.length){let x=p.reduce((a,b)=>a+b[0],0)/p.length,z=p.reduce((a,b)=>a+b[1],0)/p.length;shadow(x,z,.35,.49,.42);shadow(x,z,.19,.29,.69)}
 }});
 dirty=true;return true
}
function makeKnit(){
 let c=cvs(256,256),g=c.getContext('2d');g.fillStyle='#555';g.fillRect(0,0,256,256);
 for(let j=-1;j<17;j++)for(let i=-1;i<17;i++)for(let k of [-1,1]){
 g.save();g.translate(i*16+8+k*3,j*16);g.rotate(k*.32);
 for(let [r,col] of [[4.9,'#777'],[3.8,'#aaa'],[2.5,'#ccc'],[1.4,'#eee']]){g.fillStyle=col;g.beginPath();g.ellipse(0,0,r,8.4,0,0,TAU);g.fill()}g.restore()}
 let t=tex(c);t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,10);return t
}
let knit=makeKnit();
const presets=[
['#972637','#f6e5cb','#571d26','#ead3af','#fff5d9','#b48657'],
['#15493d','#e7dfbf','#143d37','#e7dfbf','#ede6cb','#bb873e'],
['#b9711c','#3d3329','#473523','#4b3929','#fff3cf','#a65724'],
['#163a66','#f1d9b8','#7f261e','#152c49','#e9debc','#be5639'],
['#826489','#f0d8d0','#694b64','#f0dad8','#fbf4e0','#e4a8a3'],
['#cfc0a3','#5e402d','#794328','#5e402d','#3a241c','#c66b2c'],
['#38afc5','#184972','#1a3662','#239d9d','#e5f7ee','#7edbea'],
['#345fd2','#18264d','#101b37','#152650','#ffc850','#ee7834'],
['#f5781a','#989da7','#934320','#cf5614','#e2e3e1','#fc9b4d']];
const zones=['衣身','领口','包边','下摆','主纹','辅色'];
function palette(){return state.paint||presets[state.style]}
function tone(){let hex=palette()[0];return colors.find(x=>x[0]===hex)?.[1]||hex.toUpperCase()}
const patterns=[[85,3,3,10,5,5,2],[79,4,2,7,5,4,1],[91,6,4,12,6,6,4],[94,5,5,8,8,7,5],[61,2,1,5,4,4,0],[90,5,4,14,8,6,9],[83,2,2,13,4,5,1],[94,3,2,6,6,5,1],[89,5,6,16,6,6,2]];
const chooseStyle=i=>{let [len,ease,neck,band,arm,cover,flare]=patterns[i];Object.assign(state,{style:i,color:i,paint:[...presets[i]],len,ease,neck,band,arm,cover,flare})}

function fabric(){
 const c=cvs(1280,2560),g=c.getContext('2d'),s=state,[base,collar,edge,hem,cream,accent]=palette();
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 rect(0,0,1280,2560,base);
 const motif=['0000001000000','0000101010000','0010011100100','0001001001000','0100101010010','0010011100100','1111111111111','0010011100100','0100101010010','0001001001000','0010011100100','0000101010000','0000001000000'];
 function diamond(x,y,r,col){g.fillStyle=col;g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.closePath();g.fill()}
 if(s.style===0){
 for(let x of [190,524,953]){rect(x,0,10,2560,cream);rect(x+24,0,19,2560,cream)}
 for(let j=0;j<17;j++){
 let y=j*160+80;
 for(let l=0;l<13;l++)for(let k=0;k<13;k++)if(motif[l][k]==='1')rect(365+(k-6)*11,y+(l-6)*10,11.4,10.5,cream);
 for(let x of [263,472,904]){diamond(x,y,19,cream);diamond(x,y+80,19,cream)}
 for(let i=0;i<2;i++){diamond(637,y+i*80,11,cream);diamond(823,y+i*80+40,11,cream)}
 diamond(365,y+80,13,accent);diamond(365,y,12,accent)
 }
 }else if(s.style===1){
 for(let x of [154,773]){rect(x,0,195,2560,cream);rect(x+38,0,14,2560,accent);rect(x+70,0,55,2560,base);rect(x+146,0,14,2560,accent)}
 for(let x of [396,686,998])rect(x,0,13,2560,cream);
 }else if(s.style===2){
 for(let y=-170;y<2740;y+=135)for(let x=-135;x<1510;x+=135){
 diamond(x,y,66,'#15090045');diamond(x,y,62,base);diamond(x+67.5,y+67.5,65,'#fff3');diamond(x+67.5,y+67.5,61,base);
 diamond(x,y+66,5,accent)}
 }else if(s.style===3){
 g.globalAlpha=.62;
 for(let i=0;i<2680;i+=320){
 rect(i+15,0,105,2560,cream);rect(0,i+15,1280,105,cream);rect(i+162,0,72,2560,accent);rect(0,i+162,1280,72,accent);
 rect(i+58,0,14,2560,base);rect(0,i+58,1280,14,base);rect(i+267,0,7,2560,cream);rect(0,i+267,1280,7,cream)}
 g.globalAlpha=1
 }else if(s.style===4){
 for(let y=0;y<2600;y+=222)for(let x=5;x<1300;x+=248){
 let cx=x+((y/222)%2)*124;
 g.fillStyle=cream;
 for(let i=0;i<7;i++){g.save();g.translate(cx,y);g.rotate(i*TAU/7);g.beginPath();g.ellipse(0,33,13,28,0,0,TAU);g.fill();g.restore()}
 g.fillStyle=accent;g.beginPath();g.arc(cx,y,17,0,TAU);g.fill()}
 }else if(s.style===6){
 for(let [x,width,color] of [[172,95,accent],[264,106,cream],[368,22,accent],[390,124,cream],[511,62,accent],[610,60,edge],[665,56,cream],[717,36,accent],[795,47,accent],[840,35,cream],[940,110,accent]]){
  rect(x,0,width,2560,color)
 }
 }else if(s.style===7){
 for(let dir of [-1,1]){
  g.save();g.translate(841,1280+dir*403);g.rotate(dir*.45);g.fillStyle=cream;
  for(let [x,y,rad] of [[-64,-14,15],[-25,-45,18],[21,-47,18],[64,-21,15]]){g.beginPath();g.ellipse(x,y,rad,rad*1.24,0,0,TAU);g.fill()}
  g.beginPath();g.moveTo(0,-20);g.bezierCurveTo(-35,-27,-89,70,-35,60);g.bezierCurveTo(0,43,22,58,40,63);g.bezierCurveTo(90,83,43,-15,0,-20);g.fill();g.restore()
 }
 for(let x of [130,141,1108])rect(x,0,6,2560,edge);
 }else if(s.style===8){
 for(let x=154;x<1190;x+=118){rect(x,0,8,2560,'#35150329');rect(x+9,0,6,2560,'#fff1')}
 rect(0,34,1280,15,cream);rect(0,2520,1280,15,cream);
 }else{
 for(let x of [159,889]){rect(x,0,16,2560,cream);rect(x+24,0,8,2560,accent)}
 for(let x=250;x<880;x+=44){rect(x,0,5,2560,'#1d080314');rect(x+6,0,4,2560,'#fff1')}
 }
 let ink=art;
 if(art&&s.tint){ink=cvs(art.width,art.height);let b=ink.getContext('2d');b.drawImage(art,0,0);let pix=b.getImageData(0,0,ink.width,ink.height),buf=pix.data;let rgb=[1,3,5].map(i=>parseInt(cream.slice(i,i+2),16));for(let k=0;k<buf.length;k+=4){let lum=(buf[k]*.28+buf[k+1]*.57+buf[k+2]*.15)/255;for(let j=0;j<3;j++)buf[k+j]=rgb[j]*(.29+.86*lum)+lum**5*32}b.putImageData(pix,0,0)}
 if(art&&s.repeat){let scale=Math.min(s.mark*7/art.width,s.mark*7/art.height),w=art.width*scale,h=art.height*scale;for(let y=0;y<2700;y+=255)for(let x=100;x<1350;x+=260)g.drawImage(ink,x-w/2,y-h/2,w,h)}
 if(art&&s.panel){
 g.save();g.translate(591+s.dx*4,1280+s.dy*7);g.rotate(-PI/2+s.rot*PI/180);
 let k=s.mark/25;
 g.drawImage(ink,-905*k,-502*k,1810*k,1004*k);g.restore()
 }
 for(let x of [0,1126]){rect(x,0,x?154:s.band*12.8,2560,x?hem:collar);for(let y=0;y<2560;y+=10)rect(x,y,x?154:s.band*12.8,3,'#0002')}
 for(let x of [s.band*12.8+16,1108])for(let y=0;y<2560;y+=19)rect(x,y,4,12,cream);
 for(let dir of s.place===0?[1,-1]:[0]){
 g.save();g.translate((s.kind===3?420:s.kind===4?896:700)+s.dx*4,1280+dir*(495+s.dy*3));
 if(dir<0)g.rotate(PI);if(dir===0)g.rotate(-PI/2);g.rotate(s.rot*PI/180);
 if(art&&!s.repeat&&!s.panel){let r=s.mark*12/Math.max(art.width,art.height);g.drawImage(ink,-art.width*r/2,-art.height*r/2,art.width*r,art.height*r)}
 let name=s.name.trim();
 if(name){
 let y=art&&!s.repeat?s.mark*6+68:0;g.font='850 '+s.fontSize+'px system-ui';g.textAlign='center';g.textBaseline='middle';let w=Math.min(405,g.measureText(name).width+60);
 g.fillStyle=cream;g.beginPath();g.roundRect(-w/2,y-59,w,118,28);g.fill();g.strokeStyle=base;g.lineWidth=3;g.setLineDash([9,6]);g.strokeRect(-w/2+13,y-46,w-26,92);g.fillStyle=base;g.fillText(name,0,y,w-49)
 }
 g.restore()
 }
 g.globalAlpha=s.style>=7?.15:.50;g.fillStyle=woven(s.style);g.fillRect(0,0,c.width,c.height);g.globalAlpha=1;
 if(clothMaps.ao&&s.style!==2&&s.style!==3&&s.style<7){
 g.save();g.globalAlpha=.40;g.globalCompositeOperation='multiply';
 g.translate(0,c.height);g.rotate(-PI/2);
 for(let k=0;k<5;k++)for(let j=0;j<3;j++)g.drawImage(clothMaps.ao,k*512,j*512,512,512);
 g.restore()
 }let n=82;for(let i=0;i<34000;i++){n=n*16807%2147483647;let x=n%1280;n=n*16807%2147483647;rect(x,n%2560,2,3,'#ffffff18')}
 return tex(c)
}
let tileList={};
function woven(style){
 let k=style>=7||style===2||style===3||style===4;
 if(!tileList[k]){
 let canvas=cvs(120,120),g=canvas.getContext('2d');
 if(k){for(let i=0;i<120;i+=4){g.fillStyle='#ffffff28';g.fillRect(i,0,1,120);g.fillStyle='#0c06041f';g.fillRect(0,i,120,2)}}
 else for(let y=-20;y<140;y+=15)for(let x=-10;x<130;x+=15)for(let s of [-1,1]){
 g.save();g.translate(x+s*3.4,y);g.rotate(s*.38);
 for(let [off,w,col] of [[0,4,'#14060064'],[-.9,3.15,'#ffffff35'],[-1.8,1.4,'#fff9e932']]){g.fillStyle=col;g.beginPath();g.ellipse(off,0,w,8.8,0,0,TAU);g.fill()}g.restore()
 }
 tileList[k]=canvas
 }
 return tileList[k].getContext('2d').createPattern(tileList[k],'repeat')
}
function refine(body){
 const g=body.geometry,attr=g.attributes,p=attr.position,n=attr.normal,uv=attr.uv;
 const a=Array.from(p.array),b=Array.from(n.array),c=Array.from(uv.array),ids=g.index.array,faces=[],edge=new Map();
 function midpoint(i,j){
  let key=Math.min(i,j)*p.count+Math.max(i,j);
  if(edge.has(key))return edge.get(key);
  let k=a.length/3,U=new V().fromBufferAttribute(n,i),W=new V().fromBufferAttribute(n,j),X=new V().fromBufferAttribute(p,i),Y=new V().fromBufferAttribute(p,j),d=Y.clone().sub(X);
  let m=X.lerp(Y,.5).addScaledVector(U,-.115*d.dot(U)).addScaledVector(W,.115*d.dot(W));
  a.push(m.x,m.y,m.z);U.add(W).normalize();b.push(U.x,U.y,U.z);c.push((uv.getX(i)+uv.getX(j))/2,(uv.getY(i)+uv.getY(j))/2);edge.set(key,k);return k
 }
 for(let i=0;i<ids.length;i+=3){
  let x=ids[i],y=ids[i+1],z=ids[i+2],l=midpoint(x,y),h=midpoint(y,z),r=midpoint(z,x);
  faces.push(x,l,r,l,y,h,r,h,z,l,h,r);
 }
 let out=new T.BufferGeometry();
 for(let [name,list,w] of [['position',a,3],['normal',b,3],['uv',c,2]])out.setAttribute(name,new T.Float32BufferAttribute(list,w));
 out.setIndex(faces);body.geometry=out;g.dispose()
}
function groom(obj,id){
 const body=obj.children[0];body.name='犬体';refine(body);let skinColours=shibaSkin(body,id);
 let geo=body.geometry,idx=geo.index.array,p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;
 let seed=1109,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let area=new Float32Array(idx.length/3),total=0,A=new V(),B=new V(),C=new V();
 for(let j=0;j<idx.length;j+=3){
 A.fromBufferAttribute(p,idx[j]);B.fromBufferAttribute(p,idx[j+1]);C.fromBufferAttribute(p,idx[j+2]);
 total+=B.sub(A).cross(C.sub(A)).length();area[j/3]=total
 }
 const count=[229000,142000,138000][id],pos=new Float32Array(count*9),norm=new Float32Array(count*9),tx=new Float32Array(count*6),colors=new Uint8Array(count*9);
 let eyes=[[[.098,.555,.746],[-.102,.558,.748]],[[.109,.626,.694],[-.111,.628,.694]],[[-.036,.697,.703],[-.301,.70,.691]]][id];
 let N=new V(),P=new V(),D=new V(),Q=new V(),U=new V(),j=0,num=0;
 for(let h=0;h<count;h++){
 let t=(h+random())*total/count;while(area[j]<t&&j<area.length-1)j++;
 let l=idx[3*j],m=idx[3*j+1],r=idx[3*j+2],k=Math.sqrt(random()),a=1-k,b=k*random(),c=k-b;
 P.set(0,0,0).addScaledVector(U.fromBufferAttribute(p,l),a).addScaledVector(U.fromBufferAttribute(p,m),b).addScaledVector(U.fromBufferAttribute(p,r),c);
 let {x,y,z}=P;
 if(z>.897&&y>.29||eyes.some(e=>(e[0]-x)**2+(e[1]-y)**2+(e[2]-z)**2<.0016))continue;
 N.set(0,0,0).addScaledVector(U.fromBufferAttribute(n,l),a).addScaledVector(U.fromBufferAttribute(n,m),b).addScaledVector(U.fromBufferAttribute(n,r),c).normalize();
 let qx=x+(id===2?.125:0),face=smooth((z-.44)*3)*smooth((y-.2)*4),tail=smooth((-z-.45)*5)*smooth((y+.06)*5),leg=smooth((-y-.06)*3);
 let w=Math.sin(y*44+z*27)*.13+Math.sin(x*25+z*48)*.09;
 D.set(qx*(1+face*9)+w,-.64+.86*face-leg+.9*tail+w,-1+.92*leg+1.55*tail);
 D.addScaledVector(N,-D.dot(N)).normalize().addScaledVector(N,.28+.36*random());
 D.x+=(random()-.5)*.54;D.z+=(random()-.5)*.42;D.y+=(random()-.5)*.36;
 let guard=id===0&&h%17===0;
 let len=(id===0?.027:.016)*(.48+random()*.8)*(1-.62*face)*(1-.55*leg)*(1+tail*.51)*(guard?1.42:1);
 if(id===0&&y>.72)len*=.6;
 if(id===0&&y>.22&&y<.46&&z>.38&&z<.72)len*=1.34;
 if(id===0&&z>.78)len*=.62;
 if(z>-.44&&z<.49&&y>-.42&&y<.42)len*=.72;
 Q.crossVectors(D,N).normalize().addScaledVector(N,(random()-.5)*.98).multiplyScalar((.00046+.00115*random())*(1-.27*face));
 P.addScaledVector(N,.00028);
 let sc=.76+random()*.55,u=a*uv.getX(l)+b*uv.getX(m)+c*uv.getX(r),v=a*uv.getY(l)+b*uv.getY(m)+c*uv.getY(r);
 for(let i=0;i<3;i++){
 let off=num*3+i,q=i===0?-1:i===1?1:0;
 U.copy(P).addScaledVector(Q,q);if(i===2)U.addScaledVector(D,len);U.toArray(pos,off*3);N.toArray(norm,off*3);tx[2*off]=u;tx[2*off+1]=v;
 let br=(i===2?285:173)*sc;for(let q=0;q<3;q++){let tone=skinColours[l*3+q]*a+skinColours[m*3+q]*b+skinColours[r*3+q]*c;colors[off*3+q]=Math.min(255,br*tone)}
 }
 num++
 }
 const fur=new T.BufferGeometry();
 for(const [name,buf,item] of [['position',pos,3],['normal',norm,3],['uv',tx,2],['color',colors,3]])fur.setAttribute(name,new T.BufferAttribute(buf.subarray(0,num*3*item),item,name==='color'));
 const fm=new T.MeshStandardMaterial({map:body.material.map,roughness:1,vertexColors:true,side:T.DoubleSide});
 fm.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal *= faceDirection;\n#endif')};
 let furMesh=new T.Mesh(fur,fm);furMesh.name='细绒毛';furMesh.receiveShadow=true;furMesh.frustumCulled=false;obj.add(furMesh);
 faceGeometry(obj,id,body,eyes);
}
const healed=new WeakMap();
function cushion(){
 if(!model)return;
 const s=state,id=s.dog,cx=[0,0,-.126][id],hat=s.hat,boot=s.boot,stamp=[hat,s.hatY,s.hatTilt,s.hatSize,s.hatZ,boot].join(',');
 if(model.userData.stamp===stamp)return;
 model.userData.stamp=stamp;
 for(let m of model.children){
 if(!m.isMesh)continue;
 const attr=m.geometry.attributes.position,arr=attr.array;
 if(!healed.has(m))healed.set(m,arr.slice());
 const clean=healed.get(m);arr.set(clean);
 for(let i=0;i<arr.length;i+=3){
 let x=arr[i],y=arr[i+1],z=arr[i+2];
 if(boot&&y<-.58){
 let front=z>0,sx=x<cx?-1:1,xx=cx+sx*(front?[.203,.238,.287][id]:[.216,.23,.295][id]),zz=front?[.383,.35,.36][id]:[-.708,-.797,-.753][id],h=clip((y+[.874,.883,.893][id])/(boot===2?.239:.199)),dz=zz-.061*smooth((h-.18)/.65);
 if(Math.abs(x-xx)>.165||Math.abs(z-dz)>.194)continue;
 let k=smooth((-.58-y)/.108),r=Math.hypot((x-xx)/.074,(z-dz)/.104);
 if(r>.88){arr[i]=x+k*(xx-x)*(1-.88/r);arr[i+2]=z+k*(dz-z)*(1-.88/r)}
 arr[i+1]=Math.max(y,-.841);
 }
 if(hat===2&&id===0&&z>.245&&y>.60&&y<.82){let v=(y-.646-s.hatY*.003);let k=smooth((v+.055)/.065)*(1-smooth((v-.065)/.094));let f=s.hatSize*.01;let r=Math.hypot(x/.249,(z-.539-s.hatZ*.003)/.251)/f;let lim=.885-.06*smooth(v/.08);if(r>lim){let w=1-k*(1-lim/r);arr[i]=x*w;arr[i+2]=.539+s.hatZ*.003+(z-.539-s.hatZ*.003)*w}}
 if(hat&&!(hat===2&&id===0)&&z>.19&&y>[.64,.67,.75][id]){
 let base=[.695,.702,.776][id]+s.hatY*.003,headX=[0,0,-.157][id],headZ=[.545,.52,.51][id]+s.hatZ*.003;
 let k=smooth((y-base+.057)/.064),x0=x-headX,z0=z-headZ,angle=Math.atan2(x0,z0);
 let rad=Math.hypot(x0/[.271,.262,.285][id],z0/[.238,.243,.291][id])/(s.hatSize*.01);
 let cap=base+.018+.077*Math.sqrt(Math.max(0,1-rad*rad));
 let f=Math.min(1,.88/Math.max(.001,rad));
 if(y>cap&&id===0)arr[i+1]=y+(cap-y)*k;
 if(rad>.88&&y>base-.06){arr[i]=headX+x0*(1-(1-f)*k);arr[i+2]=headZ+z0*(1-(1-f)*k)}
 }
 }
 attr.needsUpdate=true;m.geometry.computeBoundingSphere()
 }
}
function threadMap(color){
 let c=cvs(384,256),g=c.getContext('2d');g.fillStyle=color;g.fillRect(0,0,384,256);g.globalAlpha=.68;g.fillStyle=woven(0);g.fillRect(0,0,384,256);
 let t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,2);return t
}
function radius(u,theta){
 let n=clip(u)*80,k=Math.min(79,Math.floor(n)),a=n-k,m=((theta/TAU+2)%1)*128,l=Math.floor(m),b=m-l,d=profiles[state.dog],next=(l+1)%128;
 return ((1-a)*(d[k][l]*(1-b)+d[k][next]*b)+a*(d[k+1][l]*(1-b)+d[k+1][next]*b))/10000
}
function surface(u,t,extra=0){
 let [y,z,c,s]=frame(u,state.dog);
 let r=radius(u,t)+.024+state.ease*.0028+extra+((state.dog===2?.012:state.dog===1?.004:-.004)+state.neck*.0034)*(1-smooth(u/.18));
 let pleat=.0035*Math.cos(39*u+4*t)*Math.sin(8*t)+.002*Math.sin(58*u+9*t);
 r+=.0029+.0024*Math.sin(56*u+3*t)*Math.sin(5*t)+.0036*Math.cos(34*u+9*t)*smooth((u-.45)/.3);
 r+=pleat+.024*Math.exp(-Math.pow((u-.13)/.08,2))*smooth((Math.abs(t)-1.65)/.52);
 const h=u/(state.len*.01);
 r+=state.flare*.007*smooth((h-.7)/.3)*(.68+.27*Math.cos(10*t))*smooth((Math.abs(t)+.03)*1.7);
 if(state.style===2)r+=.004+.019*Math.pow(Math.abs(Math.cos(t*9+u*32)*Math.cos(t*9-u*32)),.54);
 if(state.style===8){let p=(u*100/state.len*1280-158)*PI/118;r+=.003+.021*Math.pow(Math.abs(Math.sin(p+.06*Math.sin(t*4))),.63)}
 if(state.style===5)r+=.0025*Math.cos(t*55)+.003;
 return new V(Math.sin(t)*r-(state.dog===2?.126:0),y+c*r*Math.cos(t),z-s*r*Math.cos(t))
}
function bound(u){
 return PI-(1.19+state.arm*.053)*Math.pow(Math.sin(PI*clip((u-.067)/.471)),.8)-(1.56-state.cover*.082)*smooth((u-.595)/.147)
}
function meshmat(opt={}){return new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide,...opt})}
function put(geo,mat,name){
 let o=new T.Mesh(geo,mat);o.name=name;o.castShadow=true;o.receiveShadow=true;outfit.add(o);return o
}
function piping(coords,r,col,name){return put(new T.TubeGeometry(new T.CatmullRomCurve3(coords),coords.length*2,r,9,false),meshmat({color:col}),name)}
function leatherTag(len,d){
 const u=len*.694,t=1.18*d,wu=.084,wt=.151;
 const map=cvs(480,288),g=map.getContext('2d');
 let z=913,rand=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
 function rim(inset){g.beginPath();g.roundRect(inset,inset,480-2*inset,288-2*inset,35-inset*.39)}
 let bg=g.createLinearGradient(0,20,280,320);bg.addColorStop(0,'#d5955c');bg.addColorStop(.5,'#aa6538');bg.addColorStop(1,'#8b4c28');
 rim(1);g.fillStyle='#5a2d15';g.fill();rim(9);g.fillStyle=bg;g.fill();
 g.save();rim(11);g.clip();for(let i=0;i<14500;i++){let x=480*rand(),y=288*rand();g.fillStyle=rand()>.5?'#3c1c051b':'#fedfa22a';g.fillRect(x,y,1+3*rand(),1+3*rand())}
 g.restore();g.setLineDash([14,7]);g.lineCap='round';g.lineWidth=6;g.strokeStyle='#532b1f';rim(20);g.stroke();g.lineWidth=3;g.strokeStyle='#f5d4af';rim(21);g.stroke();g.setLineDash([]);
 g.fillStyle='#5e2e16';g.shadowColor='#ffc295';g.shadowOffsetY=4;
 for(let [px,py,r] of [[169,107,18],[211,79,19],[269,79,19],[311,107,18]]){g.beginPath();g.ellipse(px,py,r,r*1.34,(px-240)*.007,0,TAU);g.fill()}
 g.beginPath();g.moveTo(240,118);g.bezierCurveTo(202,118,157,194,190,213);g.bezierCurveTo(207,226,227,202,240,206);g.bezierCurveTo(270,209,284,234,300,201);g.bezierCurveTo(320,176,269,118,240,118);g.fill();
 let v=[],ind=[],uv=[],n=24,m=14;
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  let s=i/n,b=j/m;let p=surface(u+(2*s-1)*wu,t+d*(2*b-1)*wt,.015+.0014*Math.sin(s*PI));v.push(...p.toArray());uv.push(d>0?s:1-s,b);
  if(i*j){let q=i*(m+1)+j;ind.push(q-m-2,q-1,q,q-m-2,q,q-m-1)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();let mapT=tex(map);
 put(geo,meshmat({map:mapT,bumpMap:mapT,bumpScale:.0015,roughness:.64,alphaTest:.5}),'缝制皮标');
 for(let b of [-1,1]){let p=surface(u+wu*b*.73,t,.017);put(new T.SphereGeometry(.0055,18,13).translate(...p.toArray()),meshmat({color:'#cb8a42',roughness:.32,metalness:.55}),'压钉')}
}
function tailor(sample,len,path,base,edge,cream,accent,collar){
 // 罗纹沿独立领圈排布，保持在主片外侧。
 const band=state.band/100,side=state.detail;
 const point=(h,g,d)=>surface(...sample(h,g),d);
 function ribbon(name,start,end,rise,shade,steps){
 let vert=[],ind=[],tu=[],width=16;
 for(let i=0;i<=steps;i++)for(let j=0;j<=width;j++){
 let a=i/steps,d=j/width,p=point(start+(end-start)*d,a*2-1,.002+rise*(.46+.54*Math.cos(PI*i*.5))+.003*Math.sin(d*PI));
 vert.push(...p.toArray());if(i*j){let q=i*(width+1)+j;ind.push(q-width-2,q-1,q,q-width-2,q,q-width-1)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vert,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tu,2));geo.setIndex(ind);geo.computeVertexNormals();put(geo,wool(shade,5,.29,.48),name)
 }
 ribbon('织领',0,band,.006,collar,496);
 ribbon('下摆针脚',.888,.997,.005,palette()[3],460);
 for(let [h,c,r] of [[0,collar,.012],[band,edge,.005],[1,palette()[3],.009],[.882,edge,.0045]])piping(path(151,x=>point(h,x*2-1,.007)),r,c,'卷边');
 if(!side)return;
 function section(start,end,lower,upper,extra,color,name){
 let v=[],idx=[],cols=26,rows=40;
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
 let x=i/rows,y=j/cols;
 let a=surface(start+(end-start)*x,lower+(upper-lower)*y,extra+.004*Math.sin(PI*y)*Math.sin(PI*x));v.push(...a.toArray());
 let f=i*(cols+1)+j;if(i*j)idx.push(f-cols-2,f,f-1,f-cols-2,f-cols-1,f)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();put(g,meshmat({color}),name)
 }
 function hardware(u,t,h,r,col,gloss){
 let p=surface(u,t,h),n=surface(u,t,h+.01).sub(p).normalize();
 const disk=new T.CylinderGeometry(r,r*.98,.009,24);
 disk.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),n));disk.translate(...p.toArray());put(disk,meshmat({color:col,metalness:gloss?.46:.06,roughness:gloss?.26:.75}),'按扣')
 }
 if(side===2){
 section(.085*len,.94*len,-.102,.102,.011,edge,'背部压条');
 for(let d of [-1,1])piping(path(60,x=>surface(len*(.085+x*.855),d*.096,.015)),.003,cream,'压条缝线');
 for(let h of [.19,.40,.61,.82]){
 hardware(h*len,0,.022,.024,'#592e16',false);hardware(h*len,0,.030,.020,'#d9a665',true);hardware(h*len,0,.035,.010,'#bb7e3b',true)
 }}
 if(side===1&&!state.name&&!art){leatherTag(len,1);leatherTag(len,-1)}
}
const kinds=['背心','短衫','风衣','百褶裙','披肩','不穿'], hats=['无','棒球帽','毛线帽','渔夫帽','贝雷帽'],ties=['无','皮项圈','蝴蝶结','针织围脖','三角巾'],boots=['无','防护靴','罗纹袜'];
function gear(){
 cushion();const s=state,id=s.dog,[base,col,edge,hem,cream,accent]=palette(),gold='#c78a43',cx=[0,0,-.126][id];
 const fill=(c,type=0)=>meshmat({color:c,roughness:type===1?.28:type===2?.48:.91,metalness:type===1?.50:0,...(type?{}:{bumpMap:knit,bumpScale:.0028})});
 const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 let part='衣服';
 function item(g,c,name,type=0){let mat=fill(c,type);if(!type&&g.attributes.uv&&g.attributes.uv.count>550){mat.map=threadMap(c);mat.color.set(0xffffff)}let o=put(g,mat,name);o.userData.zone=part;return o}
 function ball(p,rx,ry,rz,c,name,ty=0){return item(new T.SphereGeometry(1,36,24).scale(rx,ry,rz).translate(...p.toArray()),c,name,ty)}
 function seam(fn,r,c,name,n=64,ty=0){return item(new T.TubeGeometry(new T.CatmullRomCurve3(path(n,fn)),n*2,r,8,false),c,name,ty)}
 function panel(fn,c,name,m=72,n=20,ty=0){
  let g=new T.BufferGeometry(),xyz=[],uv=[],idx=[];
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   let u=i/m,v=j/n,q=fn(u,v);xyz.push(q.x,q.y,q.z);uv.push(u,v);
   if(i*j){let a=i*(n+1)+j;idx.push(a-n-2,a-1,a,a-n-2,a,a-n-1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return item(g,c,name,ty)
 }
 let len=s.len*.01;
 if(s.kind===2||s.kind===4||s.kind===3){
 let skirt=s.kind===3,coat=s.kind===2;
 let flap=(a,b)=>{
 let t=(a-.5)*(skirt?4.21:coat?3.32:4.58),k=Math.abs(t);
 let ray=skirt?.52*len:coat?.035:.04;
 let to=skirt?Math.min(.935,len+.095):coat?.29+len*.1:.29+len*.35;
 let g=ray+(to-ray)*b;
 let offset=.016+b*(skirt?.105:coat?.025:.062)+b*(skirt?.025*Math.cos(t*21):.005*Math.cos(10*t));
 let h=surface(g,t,offset);h.y-=b*b*(skirt?.11:.029)*smooth(k-.4);h.z-=b*b*(skirt?.153:.035)*smooth(k*1.4);
 return h
 };
 panel(flap,skirt?base:col,skirt?'褶裙裙片':coat?'挡风覆片':'肩部斗篷',210,38);
 for(let k of [.94,1])seam(t=>flap(t,k),k===1?.009:.0035,k===1?edge:cream,'压边',200);
 for(let k of [0,1])seam(t=>flap(k,t),.006,edge,'侧包边');
 if(skirt)seam(t=>flap(t,0),.014,col,'腰封',132)
 }
 if(s.hat===2)alpineHat(id,s,cream);
 else if(s.hat){
 part='头饰';
 let [hx,hy,hz,w,d]=[[0,.695,.545,.271,.238],[0,.702,.52,.262,.243],[-.157,.776,.51,.285,.291]][id];
 if(s.hat===3)hy+=id===2?.047:.025;let hc=s.hatColor,f=s.hatSize*.01,beanie=s.hat===2,bucket=s.hat===3,beret=s.hat===4;
 let point=(x,y,z)=>{let k=s.hatTilt*PI/180;return new V(hx+f*(x*Math.cos(k)-y*Math.sin(k)),hy+s.hatY*.003+f*(x*Math.sin(k)+y*Math.cos(k)),hz+s.hatZ*.003+f*z)};
 let crown=(a,b)=>{
 let t=a*TAU,phi=b*PI*.5,r=Math.cos(phi)*(1+(beret?.46:.09)*Math.sin(phi*2)),height=beanie?.327:beret?.212:bucket?.225:.229;
 let y=height*Math.sin(phi)+(id===0?.034:.006)*Math.sin(t)**2*(1-b);
 if(bucket){r=1-.18*b-.8*smooth((b-.79)/.21);y=.208*Math.min(1,b*1.19)+.017*b}
 if(beanie)r+=.006*Math.cos(66*t)*(1-b);
 return point(Math.sin(t)*w*r+(beret?-.077*b:0),y,Math.cos(t)*d*r)
 };
 panel(crown,hc,'帽身',beanie?264:112,38);
 seam(t=>crown(t,.008),.012,hc,'帽沿锁边',120);
 if(s.hat===1){
 let visor=(a,b)=>{let v=(a-.5)*2,q=v*1.21;return point(Math.sin(q)*(w+.047*b),.002-.026*v*v-.04*b+.037*Math.sin(q)**2,Math.cos(q)*(d-.006+.18*b))};
 panel(visor,hc,'弧面帽舌',90,14);seam(a=>visor(a,1),.007,hc,'帽舌包边');seam(a=>visor(a,.92),.002,cream,'帽舌缝线');
 for(let i=0;i<6;i++)seam(t=>crown((i+.5)/6,t),.0026,hc,'拼片线',28);
 let p=crown(0,.303);ball(p,.046,.043,.013,cream,'帽徽');
 ball(p.clone().add(new V(0,-.009,.014)),.018,.013,.004,hc,'爪印');
 for(let j=-1;j<=1;j++)ball(p.clone().add(new V(j*.016,.01+(j?0:.006),.014)),.006,.009,.005,hc,'爪印');
 }
 if(beanie||beret||bucket){
 let band=(a,b)=>{let p=crown(a,(beanie?.23:.127)*b);p.x=hx+(p.x-hx)*1.038;p.z=hz+(p.z-hz)*1.036;return p};
 panel(band,bucket?edge:hc,'帽箍',240,14);for(let i of [0,1])seam(a=>band(a,i),.009,bucket?edge:hc,'帽箍缝线',100)
 }
 if(bucket){
 let visor=(a,b)=>{let t=a*TAU;return point((w+.104*b)*Math.sin(t),.009-.072*b+.016*b*Math.cos(6*t),(d+.108*b)*Math.cos(t))};
 panel(visor,hc,'渔夫帽檐',150,24);
 for(let i of [.3,.58,.85,1])seam(a=>visor(a,i),i===1?.006:.002,i===1?edge:hc,'绗线',120);
 }
 if(beanie){
 for(let h of [.27,.295,.45,.475])seam(a=>crown(a,h),.004,cream,'帽身提花',120);
 for(let i=0;i<28;i++){
 let a=i/28;
 seam(u=>crown(a+.01*(2*u-1),.375+.055*Math.sin(PI*u)),.006,cream,'帽身花纹',11);
 seam(u=>crown(a+.01*(2*u-1),.374-.055*Math.sin(PI*u)),.006,cream,'帽身花纹',11)
 }
 }
 let pom=crown(0,1);
 if(beanie){
 ball(pom,.078,.075,.078,cream,'毛球');
 let g=new T.IcosahedronGeometry(.078,4),a=g.attributes.position;
 for(let i=0;i<a.count;i++){let mult=.96+.21*(.5+.5*Math.sin(i*243.9));a.setXYZ(i,pom.x+a.getX(i)*mult,pom.y+a.getY(i)*mult,pom.z+a.getZ(i)*mult)}item(g,cream,'绒球毛圈')
 }else if(!bucket)ball(pom,.023,.018,.023,hc,'顶扣')
 }
 if(s.tie){
 part='颈饰';let color=s.tieColor,scarf=s.tie===3;
 let strap=(a,b)=>{let t=(a-.5)*TAU,u=.005+(scarf?.135:.067)*b;
 let r=surface(u,t,(scarf?.045:.026)+.005*Math.sin(b*PI));return r};
 panel(strap,color,'颈带',158,24,scarf?0:2);for(let b of [0,1])seam(a=>strap(a,b),.006,color,'嵌边',120);
 if(scarf){for(let k=1;k<=7;k++)seam(a=>strap(a,k/8),.008,k===5?cream:color,'围巾罗纹',122)}
 let ref=strap(1,.62);ref.z+=.037;
 if(s.tie===1){
 let p=ref.clone();p.y-=.045;seam(a=>strap(1,.62).lerp(ref,a),.009,gold,'扣环连接',12,1);
 item(new T.TorusGeometry(.028,.006,9,30).translate(...ref.toArray()),gold,'吊环',1);
 ball(p,.045,.046,.011,gold,'吊牌',1);ball(p.clone().add(new V(0,0,.008)),.035,.035,.006,color,'珐琅');
 ball(p.clone().add(new V(0,-.004,.014)),.013,.011,.003,cream,'足印',1)
 }
 if(s.tie===2){
 for(let side of [1,-1])panel((a,b)=>{let t=a*TAU,f=(.031+.052*b)*(1-.96*smooth((b-.78)/.22));return ref.clone().add(new V(side*(.016+.131*b),Math.sin(t)*f+.014*b,.02+Math.cos(t)*f*.72-.012*b))},color,'领结',64,26);
 ball(ref.add(new V(0,0,.044)),.043,.06,.043,color,'结心')
 }
 if(s.tie===4){
 let bib=(a,b)=>{let t=(a-.5)*1.95*(1-b);let p=surface(.034,PI+t,.05);p.y-=b*.237;p.z+=.04*Math.sin(b*PI);return p};
 panel(bib,color,'三角方巾',76,28);for(let d of [0,1])seam(b=>bib(d,b),.005,cream,'方巾缝线')
 }
 }
 if(s.boot){
 part='足饰';let color=s.bootColor;
 for(let side of [-1,1])for(let front of [true,false]){
 let x=cx+side*(front?[.203,.238,.287][id]:[.216,.23,.295][id]),z=front?[.383,.35,.36][id]:[-.708,-.797,-.753][id],y=[-.874,-.883,-.893][id],rx=front?[.094,.105,.113][id]:[.091,.101,.099][id],rz=front?.128:.126;
 let sock=s.boot===2,height=sock?.239:.199;if(id===2)rx+=.012;
 let shoe=(a,h)=>{let t=a*TAU,q=1+.034*Math.sin(PI*2*h)-.095*smooth((h-.41)/.41);
 return new V(x+Math.sin(t)*rx*q,y+h*height,z+rz*q*Math.cos(t)-.066*smooth((h-.18)/.65))};
 panel(shoe,color,sock?'罗纹袜':'防护靴',68,24);
 for(let h of [.04,.72,.92,.99])seam(a=>shoe(a,h),h<.1?.013:.007,h<.1&&!sock?'#443931':h===.72?cream:color,'靴口与鞋底',56);
 ball(new V(x,y+.078,z+.025),rx,.078,rz*.93,color,'鞋头');
 ball(new V(x,y+.009,z+.012),rx+.008,.018,rz+.012,sock?color:'#403933','防滑底',2);
 if(!sock){
 for(let f of [.13,.175])seam(a=>shoe(a,f),.0035,f<.15?'#312824':cream,'沿条',56);
 for(let h of [.83,.90])seam(a=>shoe(a,h),.004,color,'靴口缝线',52)
 }
 if(sock){for(let k=0;k<4;k++)seam(a=>shoe(a,.79+.046*k),.0058,k===0?cream:color,'袜口',47)}else{for(let k=0;k<3;k++)for(let sign of [-1,1])seam(a=>{let p=shoe(.09*sign*(2*a-1),.35+k*.105+a*.095);p.z+=.035+.021*Math.sin(PI*a);return p},.004,cream,'交叉鞋带',12)}
 if(!sock){let p=shoe(side>0?.25:.75,.78);ball(p,.014,.019,.022,gold,'搭扣',1)}
 }
 }
}
function rebuild(hold=false){
 let former=hold&&outfit.children.length?outfit.children[0].material.map:null;if(former)outfit.children[0].material.map=null;
 clean(outfit);if(state.kind===5){gear();window.updateLight=true;dirty=true;return}
 let verts=[],uv=[],idx=[],num=155,N=192,len=state.len/100;
 let [col,collar,edge,hem,cream,accent]=palette();
 function sample(h,g){
 let u=h*len;
 let w=bound(u),t=g*w;
 if(h>.79){u-=.058*smooth((h-.79)/.21)*Math.pow(Math.abs(g),3)*smooth((len-.64)/.17)}
 if(state.dog===0&&u>.907)u-=(u-.907)*(1-smooth(Math.abs(t)*2.9))
 return [u,t]
 }
 for(let i=0;i<=num;i++)for(let j=0;j<=N;j++){
 let h=i/num,g=j*2/N-1,[u,t]=sample(h,g),p=surface(u,t);
 verts.push(p.x,p.y,p.z);uv.push(h,.5+t/TAU);
 if(j&&i){let k=i*(N+1)+j;idx.push(k-N-2,k,k-1,k-N-2,k-N-1,k)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 let mat=[2,3,7,8].includes(state.style)?meshmat({map:former||fabric(),roughness:state.style===8?.52:.80,bumpMap:knit,bumpScale:state.style>=7?.0004:.0032}):wool(0xffffff,4.35,1.82,.34,true,former||fabric());put(geo,mat,'犬衣主片');
 let path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
 for(let dir of [-1,1]){
 for(let [a,b] of [[.067,.538],[.595,len]]){
 if(a>=len)continue;
 piping(path(106,x=>surface(...sample((a+(b-a)*x)/len,dir),.002)),.008,edge,'包边')
 }
 }
 tailor(sample,len,path,col,edge,cream,accent,collar);gear();
  window.updateLight=true;dirty=true
}
function draw(){renderer.shadowMap.needsUpdate=!!window.updateLight;window.updateLight=false;renderer.render(scene,camera);dirty=false}
function loop(){
 requestAnimationFrame(loop);
 if(contextLost||document.hidden||document.getElementById('modal')?.open)return;
 ctl.update();
 if(dirty&&model)draw()
}loop();
