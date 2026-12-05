import * as T from 'three';
import {dressSnowVillage} from './snow-village.js';
import {addLandmarks} from './landmarks.js';
import {TAU,group,place,rect,poly,stroke,circle,type,layer,treeMark} from './craft.js';

function cottage(K,red){
 const {C,card,slab}=K,root=new T.Group(),wall=red?C.red:C.paper,trim=red?C.cream:C.spruce;
 slab(root,1.85,1.49,1.49,0,.745,0,wall);
 const front=card([[-.96,0],[.96,0],[.96,1.46],[0,2.25],[-.96,1.46]],P=>{P.fill(wall);P.draw(g=>{
  for(let j=0;j<16;j++)stroke(g,[[-.93,j*.12],[.93,j*.12]],red?'#bb6352':'#d1bd98',.022);
 });layer(P,g=>{
  for(const x of [-.62,.61]){poly(g,rect(x-.185,.66,.37,.52),trim);poly(g,rect(x-.14,.706,.28,.43),'#c18d48');stroke(g,[[x,.72],[x,1.14]],trim,.031);stroke(g,[[x-.15,.90],[x+.15,.90]],trim,.034)}
  poly(g,rect(-.22,0,.44,.91),C.ink);poly(g,rect(-.15,.08,.30,.76),C.pine);circle(g,.08,.49,.034,C.gold);
  circle(g,0,1.59,.15,trim);circle(g,0,1.59,.094,C.ochre);
 },.48);
 P.glow(g=>{for(const x of [-.62,.61]){for(const dx of [-.116,.019])for(const y of [.73,.92])g.fillRect(x+dx,y,.10,.173)}});
 },{pxPerUnit:145,glowColor:'#ffbd63',glow:1.6});
 place(root,front,0,.01,.755);place(root,front.clone(),0,.01,-.755);
 const roof=card(rect(-.93,-.69,1.86,1.38),P=>{P.fill(red?'#a65643':C.spruce);P.draw(g=>{
  for(let j=0;j<7;j++)for(let i=-4;i<5;i++){let x=i*.29+(j%2)*.145,y=-.66+j*.201;stroke(g,[[x,y+.2],[x,y+.056],[x+.054,y],[x+.215,y],[x+.28,y+.05]],red?'#e0a383':'#99ad91',.021)}
  });layer(P,g=>{for(let j=0;j<3;j++){let y=.38-j*.36;const bank=[[-.93,y],[.93,y]];for(let i=12;i>=0;i--){let x=-.93+i*.155;bank.push([x,y-.058-(1+Math.sin(i*2.8+j))*.043])}poly(g,bank,'#cbd1c4')}
 poly(g,[[-.93,.69],[.93,.69],[.93,.55],[.68,.57],[.46,.47],[.24,.57],[-.12,.49],[-.36,.55],[-.57,.43],[-.73,.51],[-.93,.48]],C.snow)},.36)},{pxPerUnit:132});
 for(let d of [-1,1]){const pivot=group(root,0,2.3,0);pivot.rotation.y=d*Math.PI/2;const m=place(pivot,roof.clone(),0,-.438,.54);m.rotation.x=-.892}
 slab(root,.30,.79,.31,.49,2.04,-.34,C.red);slab(root,.35,.085,.36,.49,2.47,-.34,C.snow);
 const side=card(rect(-.75,0,1.5,1.46),P=>{P.fill(wall);P.draw(g=>{
  for(let j=0;j<14;j++)stroke(g,[[-.75,j*.108],[.75,j*.108]],red?'#c17a65':'#cfbd9d',.018);
  for(const x of [-.34,.30]){poly(g,rect(x-.185,.51,.37,.54),trim);poly(g,rect(x-.144,.552,.288,.452),'#e4ab68');stroke(g,[[x,.55],[x,1.02]],trim,.03);stroke(g,[[x-.13,.78],[x+.13,.78]],trim,.028)}
 });P.glow(g=>{for(const x of [-.34,.30])for(const dx of [-.13,.02])g.fillRect(x+dx,.57,.10,.18)})},{glowColor:'#ffce76',glow:1.25,pxPerUnit:112});
 for(let x of [-.94,.94])place(root,side.clone(),x,0,0).rotation.y=Math.sign(x)*Math.PI/2;
 for(let a of [-1,1]){const beam=K.rod(root,[a*.99,1.47,.81],[0,2.29,.81],.039,trim);beam.castShadow=true}
 const ice=card([[-.040,.06],[.041,.06],[.025,-.022],[0,-.105],[-.024,-.009]],P=>{P.fill('#dae2d9')},{pxPerUnit:118,thickness:.025});
 for(let j=0;j<8;j++){const ic=place(root,ice.clone(),-.83+j*.235,1.47-.012*Math.sin(j),.80);ic.scale.y=.58+.34*(j%3)}
 slab(root,.56,.1,.30,0,.05,.84,'#b29a77');
 return root;
}
export function makeVillage(K,parent){
 const {C,card}=K,root=group(parent,0,0,-16);
 const plane=new T.Mesh(new T.PlaneGeometry(300,300),K.mat('#b1bfc1'));plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;place(parent,plane,0,-.18,0);
 // The plateau, contours and the slate-blue river are printed on concentric cut stock.
 function island(rx,rz,color,y,offset,paint){
  const pts=Array.from({length:100},(_,i)=>{let a=i*TAU/100,r=1+.045*Math.sin(3*a+.83)+.036*Math.cos(7*a+.15)+.019*Math.sin(13*a);return [rx*r*Math.cos(a),rz*r*Math.sin(a)]});
  const o=card(pts,P=>{P.fill(color);if(paint)P.draw(paint)},{pxPerUnit:53,thickness:.12,edgeWidth:.055,effects:0});place(root,o,0,y,offset).rotation.x=-Math.PI/2;o.userData.ground=true;return o;
 }
 island(14,10,'#719ba0',-.07,0,g=>{
  for(let j=-18;j<20;j++){let p=[];for(let i=-32;i<=32;i++){const x=i*.48;p.push([x,j*.52+.16*Math.sin(x*.65+j*.25)])}stroke(g,p,'#c6d5bd',.028)}
 });
 island(8.25,5.6,'#e2e4dc',.10,0,g=>{
  for(let j=0;j<10;j++){
   const p=[];for(let i=0;i<=95;i++){let a=i*TAU/95,r=1+.045*Math.sin(3*a+.83)+.036*Math.cos(7*a+.15)+.019*Math.sin(13*a);p.push([(7.96-j*.24)*r*Math.cos(a),(5.35-j*.17)*r*Math.sin(a)])}stroke(g,p,j%3?'#c6d1ce':'#acbfbd',.018)
  }
 });
 const redHouse=cottage(K,true),creamHouse=cottage(K,false);
 [[-5.35,-.90,1.24,.44],[5.38,-1.30,1.11,-.53],[-4.45,-5.45,.94,-.10],[3.55,-5.84,1.05,-.36],[.65,-7.05,.83,.21],[8.3,-4.9,.89,-.68],[-8.6,-4.65,1.01,.50]].forEach(([x,z,s,a],i)=>{let h=(i%2?creamHouse:redHouse).clone();place(root,h,x,.17,z);h.scale.setScalar(s);h.rotation.y=a;h.userData.foldAt=[.38,.45,.48,.51,.54,.55,.50][i]});
 dressSnowVillage(K,root);addLandmarks(K,root);
 // A freestanding letterpress village sign.
 const sign=group(root,-3.3,.2,1.8);sign.rotation.y=.19;
 K.slab(sign,.092,.87,.09,0,.43,0,C.ochre);
 place(sign,card([[-.70,-.19],[.54,-.19],[.74,0],[.54,.19],[-.70,.19]],P=>{P.fill(C.red);P.draw(g=>type(g,'NOËL',-.06,.009,.20,C.cream))},{pxPerUnit:95}),0,.84,0);
 // A stamped pillar box and a small wooden sled give the village a postal address.
 const pillar=group(root,-3.72,.18,2.01);pillar.rotation.y=.30;
 K.slab(pillar,.54,.91,.47,0,.50,0,C.red);
 K.slab(pillar,.63,.12,.56,0,.10,0,C.ink);
 K.slab(pillar,.64,.105,.56,0,.96,0,C.deepRed);
 const crown=card([[-.34,0],[.34,0],[.29,.14],[.12,.23],[-.12,.23],[-.29,.14]],P=>{P.fill(C.red);P.draw(g=>stroke(g,[[-.27,.06],[.27,.06]],C.gold,.023))},{pxPerUnit:85});
 place(pillar,crown,0,.995,.17);
 place(pillar,card(rect(-.245,-.37,.49,.74),P=>{P.fill(C.red);layer(P,g=>{
  poly(g,rect(-.19,.155,.38,.07),C.ink);poly(g,rect(-.15,-.16,.30,.19),C.cream);
  type(g,'POST',0,-.067,.076,C.deepRed);stroke(g,[[-.18,-.266],[.18,-.266]],C.gold,.025);
 },.32)},{pxPerUnit:156}),0,.51,.253);
 const sled=group(root,3.62,.21,1.86);sled.rotation.y=-.57;
 for(let side of [-1,1]){
  K.thread(sled,[[side*.30,.065,-.66],[side*.30,.035,.35],[side*.30,.10,.66],[side*.30,.20,.71]],.042,C.red);
  for(let z of [-.4,.36])K.rod(sled,[side*.27,.08,z],[side*.25,.30,z],.041,C.ochre);
 }
 for(let n=-1;n<2;n++)K.slab(sled,.18,.063,1.12,n*.204,.31,-.035,'#bf9260');
 K.slab(sled,.37,.29,.36,.02,.47,-.19,C.red);
 K.slab(sled,.07,.30,.375,.02,.47,-.19,C.cream);
 return root;
}
