function frame(u,id){
 if(id===2){
 const a=.79*Math.pow(Math.max(0,1-u/.74),2);
 return [-.18+.38*Math.pow(Math.max(1-u*1.5,0),2),.40-u*.945,Math.cos(a),Math.sin(a)]
 }
 const a=(id?.71:.84)*Math.pow(Math.max(0,1-u/.78),2);
 const c=id?.407:.445, z=c-u*(id?.98:.91),y=(id?.018:.062)+(id?.183:.184)*Math.pow(Math.max(1-u*1.95,0),2);
 return [y,z,Math.cos(a),Math.sin(a)]
}
