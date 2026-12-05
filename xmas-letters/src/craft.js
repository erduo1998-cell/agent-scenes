import * as T from 'three';
import {makeCard, paperMaterial, paperTextures} from './vendor/paperkit-3d.js';

export const palette={paper:'#f3e8ce', snow:'#f5efe1', cream:'#ffecc9', biscuit:'#cfb48c', gold:'#d5a045', ochre:'#a67735', ink:'#233e3a', pine:'#245345', spruce:'#40715f', mint:'#93ac8f', red:'#a93d39', deepRed:'#85312e', aqua:'#719d92'};
export const TAU=Math.PI*2;
export const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export function points(n,r,ratio=1){return Array.from({length:n},(_,i)=>[r*Math.cos(TAU*i/n),r*ratio*Math.sin(TAU*i/n)]);}
export function star(r,n=5,inner=.44){return Array.from({length:2*n},(_,i)=>{const a=Math.PI/2+i*Math.PI/n,k=i%2?inner:1;return [r*k*Math.cos(a),r*k*Math.sin(a)]});}
export function poly(g,p,c){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();}
export function stroke(g,p,c,w=.035){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();}
export function circle(g,x,y,r,c,outline=0){g.beginPath();g.arc(x,y,r,0,TAU);if(outline){g.strokeStyle=c;g.lineWidth=outline;g.stroke()}else{g.fillStyle=c;g.fill()}}
export function type(g,s,x,y,h,c,font='Georgia',weight='bold',max=1e3){g.save();g.translate(x,y);g.scale(1,-1);g.font=weight+' '+h+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,0,0,max);g.restore();}
export function layer(P,fn,d=.36){P.layer(fn,palette.paper,{depth:d,shadow:.66,lip:.72,shade:.42,rim:0})}
export function sprig(g,x,y,s,angle,color){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);stroke(g,[[0,0],[.01,.9],[.11,1.9]],color,.045);
 for(let i=0;i<9;i++){let t=i/10,h=.63*(1-.74*t);for(const side of [-1,1])stroke(g,[[t*.07,.13+i*.175],[side*h*.56,.28+i*.18],[side*h,.58+i*.145]],color,.034);}
 g.restore();
}
export function treeMark(g,x,y,r,c){g.save();g.translate(x,y);g.scale(r,r);for(let i=0;i<3;i++){const w=.72-i*.17,b=-.55+i*.4;poly(g,[[-w,b],[0,b+.91-i*.13],[w,b]],c)}poly(g,rect(-.1,-.82,.2,.32),c);g.restore()}
export function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
export function place(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function createCraft(renderer,theme={}){
 const C={...palette,...theme},paper=paperTextures(renderer,{color:'#eff3f7',seed:4,unitsPerTile:3.9,fibres:1.1,mottle:.045,normalStrength:1.35});let seed=89;
 const materials=new Map();function mat(color){if(!materials.has(color))materials.set(color,paperMaterial({color,map:paper.map,normalMap:paper.normalMap,normalScale:.17,side:T.DoubleSide}));return materials.get(color)}
 function card(outline,paint,options={}){return makeCard(outline,{paper,seed:++seed,pxPerUnit:90,thickness:.055,edgeWidth:.036,back:'mirror',paint,...options})}
 function slab(parent,w,h,d,x,y,z,color){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.castShadow=m.receiveShadow=true;return place(parent,m,x,y,z)}
 function rod(parent,a,b,r,color){const av=new T.Vector3(...a),bv=new T.Vector3(...b),axis=bv.clone().sub(av);const m=new T.Mesh(new T.CylinderGeometry(r,r,axis.length(),5),mat(color));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());m.castShadow=true;parent.add(m);m.position.copy(av.add(bv).multiplyScalar(.5));return m}
 function thread(parent,vertices,r,color){const curve=new T.CatmullRomCurve3(vertices.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(curve,Math.max(12,vertices.length*1.2|0),r,5,false),mat(color));m.castShadow=true;parent.add(m);return m}
 return {C,paper,card,mat,slab,rod,thread};
}

