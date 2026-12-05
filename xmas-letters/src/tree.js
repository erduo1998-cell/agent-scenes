import * as T from 'three';
import {TAU,group,place,star,poly,stroke,circle,type,points,rect,layer} from './craft.js';

function bough(K,tint,shade,frost){
 const side=[];const width=t=>.52*Math.pow(Math.sin(Math.PI*Math.pow(t,.82)),.82)*(1-.20*t);
 for(let i=1;i<=15;i++){const t=i/16,w=width(t);side.push([w*.71,-t+.055],[w+.036,-t-.07],[w*.88,-t-.045])}
 const outline=[[0,.075],...side,[0,-1.08],...side.slice().reverse().map(([x,y])=>[-x,y+.009])];
 return K.card(outline,P=>{P.fill(tint);P.draw(g=>{
  poly(g,[[0,.045],...side,[0,-1.065]],'rgba(24,52,51,.20)');
  for(let j=0;j<18;j++){const t=(j+1)/21,w=width(t);for(const sign of [-1,1]){
   const end=[sign*w,-t-.056],mid=[sign*w*.52,-t+.045];
   stroke(g,[[0,-t+.18],mid,end],j%3===0?'#b2b996':shade,.012);
   for(let n=1;n<4;n++){const u=n/4;stroke(g,[[sign*w*u,-t+.17-u*.21],[sign*w*(u+.20),-t+.13-u*.25]],j%2?'#7e9a83':'#9aa98a',.006)}
  }}
  stroke(g,[[0,.03],[-.012,-.44],[0,-1.02]],'#b9b691',.014);
 });if(frost)layer(P,g=>{
  poly(g,[[0,.055],[-.06,-.08],[-.22,-.15],[-.37,-.30],[-.19,-.23],[-.25,-.34],[-.10,-.25],[-.12,-.40],[-.015,-.31],[.035,-.52],[.071,-.34],[.18,-.42],[.15,-.29],[.31,-.36],[.21,-.22],[.35,-.24],[.17,-.12]],'#d4dcd0');
  for(let j=0;j<3;j++)stroke(g,[[-.14+j*.08,-.12],[j*.06,-.23]],'#eef0df',.015);
   poly(g,[[-.34,-.55],[-.20,-.59],[-.05,-.56],[.095,-.62],[.25,-.56],[.32,-.55],[.25,-.67],[.32,-.66],[.20,-.75],[.12,-.73],[.065,-.84],[-.04,-.92],[-.065,-.80],[-.16,-.83],[-.15,-.74],[-.28,-.77],[-.22,-.68],[-.34,-.66]],'#c3cec7');
  poly(g,[[-.32,-.56],[-.17,-.61],[-.05,-.58],[.09,-.64],[.25,-.58],[.16,-.68],[.06,-.72],[-.04,-.82],[-.075,-.72],[-.16,-.75],[-.12,-.67],[-.24,-.68]],'#e4e4d5');
 },.31)},{edgeWidth:.009,thickness:.020,pxPerUnit:172});

}
function gem(K,root,r,color){
 let o=new T.Mesh(new T.IcosahedronGeometry(r,0),K.mat(color));o.castShadow=true;root.add(o);return o;
}
function gift(K,id,tint,ribbon){
 const {C,slab,card,thread}=K,holder=new T.Group(),size=.54;
 slab(holder,size,size*.87,size,0,0,0,tint);
 const lid=group(holder,0,.21,0);slab(lid,size*1.09,.105,size*1.09,0,0,0,tint);
 const panel=card(rect(-.247,-.19,.494,.38),P=>{P.fill(tint);P.draw(g=>{
  stroke(g,[[-.225,-.167],[.225,-.167],[.225,.167],[-.225,.167],[-.225,-.167]],ribbon,.012);
  for(let j=0;j<3;j++)for(let n=0;n<4;n++){let x=-.18+n*.116,y=-.11+j*.114;poly(g,[[x-.023,y],[x,y+.031],[x+.023,y],[x,y-.031]],ribbon);circle(g,x+.044,y+.025,.009,C.cream)}
 })},{pxPerUnit:192,edgeWidth:.006,thickness:.008});
 for(let j=0;j<4;j++){let a=j*Math.PI/2,m=panel.clone();place(holder,m,.276*Math.sin(a),-.018,.276*Math.cos(a));m.rotation.y=a}
 holder.userData.lid=lid;
 slab(holder,.096,.51,size+.025,0,0,0,ribbon);slab(holder,size+.025,.51,.096,0,0,0,ribbon);
 for(let side of [-1,1])thread(lid,[[0,.072,0],[side*.12,.234,-.01],[side*.214,.20,.03],[side*.16,.105,.053],[0,.072,0]],.027,ribbon);
 const tag=card(rect(-.10,-.115,.20,.23),P=>{P.fill(C.cream);P.draw(g=>{poly(g,star(.065,4,.32),C.red);circle(g,0,0,.018,C.gold)})},{pxPerUnit:170,edgeWidth:.008,thickness:.015});
 place(holder,tag,.13,.006,size/2+.026).rotation.z=-.15;
 holder.userData.gift=id;return holder;
}
export function makeTree(K,parent){
 const {C,card,slab,rod,thread}=K,tree=group(parent,0,0,-16);
 const trunk=new T.Mesh(new T.CylinderGeometry(.23,.31,1.36,8),K.mat('#836246'));place(tree,trunk,0,.68,0);trunk.castShadow=true;
 const foliage=[C.pine,C.spruce,'#426a54','#578069'].map((c,i)=>bough(K,c,i%2?'#a9b68a':'#829b77',i!==0));
 // Each whorl is a separate ring of downward folded printed boughs.
 for(let k=0;k<7;k++){
  const r=2.45-k*.316,base=.76+k*.706,depth=1.48-k*.136,rootY=base+depth;
  const core=new T.Mesh(new T.ConeGeometry(r*.76,depth*1.28,12),K.mat(k%2?C.pine:C.spruce));place(tree,core,0,base+depth*.65,0);core.castShadow=core.receiveShadow=true;core.userData.tier=k;
  const n=14-Math.floor(k*.70);
  for(let j=0;j<n;j++){const a=(j+.43*(k%2)+k*.091)*TAU/n;
   const pivot=group(tree,0,rootY,0);pivot.rotation.y=a;pivot.userData.tier=k;
   const o=foliage[(k+j*3)%4].clone();pivot.add(o);
   const length=Math.hypot(r,depth);o.rotation.x=-Math.atan2(r,depth);o.scale.set(r*1.06,length/1.06,1);
  }
 }
 const R=y=>Math.max(.22,2.44-(y-.78)*.432);
 function spiral(t){let a=t*TAU*3.65+.31,y=1.12+t*4.55-.07*Math.sin(a*3),r=R(y)+.012;return [r*Math.sin(a),y,r*Math.cos(a)]}
 for(let k=0;k<7;k++){
  const start=Math.max(0,(.76+k*.706-1.12)/4.55),end=Math.min(1,(.76+(k+1)*.706-1.12)/4.55);
  if(end<=start)continue;const pts=[];for(let j=0;j<=32;j++)pts.push(spiral(start+(end-start)*j/32));
  thread(tree,pts,.021,'#c8a15b').userData.tier=k;
 }
 const lamp=new T.IcosahedronGeometry(.074,0),lampMat=new T.MeshBasicMaterial({color:'#ffe4a0'});
 for(let j=0;j<65;j++){let p=spiral((j+.3)/65),m=new T.Mesh(lamp,lampMat);place(tree,m,...p);m.scale.y=1.28}
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;const g=glowCanvas.getContext('2d'),rad=g.createRadialGradient(32,32,0,32,32,31);rad.addColorStop(0,'rgba(255,218,135,.81)');rad.addColorStop(.21,'rgba(255,181,76,.25)');rad.addColorStop(1,'rgba(245,140,44,0)');g.fillStyle=rad;g.fillRect(0,0,64,64);
 const glowTexture=new T.CanvasTexture(glowCanvas),lightMat=new T.SpriteMaterial({map:glowTexture,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.69});
 for(let j=0;j<65;j+=2){let p=spiral((j+.3)/65),o=new T.Sprite(lightMat);place(tree,o,...p);o.scale.set(.34,.34,1)}
 const medal=card(points(32,.16,1.18),P=>{P.fill(C.red);layer(P,g=>{for(const y of [-.115,-.081,.084,.12])stroke(g,[[-.15,y],[.15,y]],C.gold,.015);for(let j=-2;j<=2;j++)poly(g,[[j*.065-.025,0],[j*.065,.042],[j*.065+.025,0],[j*.065,-.042]],C.cream)},.32)},{thickness:.049,pxPerUnit:195,edgeWidth:.009});
 const coin=card(star(.16,6,.56),P=>{P.fill(C.cream);P.draw(g=>circle(g,0,0,.033,C.red))},{thickness:.03,edgeWidth:.01,pxPerUnit:110});
 for(let i=0;i<27;i++){let y=1.45+(i%8)*.51,a=i*2.399,r=R(y)-.08;
  let p=group(tree,Math.sin(a)*r,y,Math.cos(a)*r);p.rotation.y=a;
  rod(p,[0,.21,0],[0,.04,0],.013,C.gold);
  if(i%3===0)p.add(coin.clone());else if(i%3===1){p.add(medal.clone());const other=medal.clone();other.rotation.y=Math.PI/2;p.add(other)}else gem(K,p,.13,C.gold);
 }
 const gifts=[];const specs=[[.34,2.22,C.red,C.gold],[-.72,3.48,'#b7814d',C.cream],[1.63,3.14,C.cream,C.red],[2.69,2.25,C.deepRed,C.gold],[-2.18,3.98,C.red,C.cream],[-.05,4.76,'#d4aa61',C.deepRed]];
 specs.forEach(([a,y,tint,ribbon],i)=>{const r=R(y)+.11,x=Math.sin(a)*r,z=Math.cos(a)*r;
  const anchor=group(tree,x,y,z);anchor.rotation.y=a+.09;
  rod(anchor,[0,.31,0],[0,.70,-.19],.021,C.gold);
  rod(anchor,[0,.70,-.19],[.06,.82,-.83],.038,C.pine);
  const box=gift(K,i,tint,ribbon);anchor.add(box);gifts.push(box);
 });
 const pin=rod(tree,[0,5.58,0],[0,6.61,0],.046,C.gold);pin.userData.tier=6;
 const crown=new T.Mesh(new T.ConeGeometry(.24,.60,7),K.mat(C.pine));place(tree,crown,0,5.79,0);crown.userData.tier=6;
 const pieces=[...tree.children].filter(o=>o!==trunk);
 const tiers=Array.from({length:7},(_,k)=>group(tree,0,.76+k*.706,0));
 for(const o of pieces){const k=o.userData.tier??Math.max(0,Math.min(6,Math.floor((o.position.y-.60)/.706)));tiers[k].attach(o)}
 return {root:tree,gifts,tiers,trunk};
}
