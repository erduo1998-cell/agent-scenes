import * as T from 'three';
import {TAU,group,place,rect,points,poly,stroke,circle,type,layer} from './craft.js';

function lamp(K){
 const {C,card,rod}=K,root=new T.Group();
 const sign=card([[-.04,0],[.04,0],[.057,1.01],[-.057,1.01]],P=>{P.fill('#425552');P.draw(g=>stroke(g,[[-.013,.02],[-.013,1]],'#b7aa84',.016))},{thickness:.08});
 root.add(sign);
 const housing=card([[-.155,.97],[.155,.97],[.22,1.38],[.27,1.40],[.05,1.59],[0,1.67],[-.05,1.59],[-.27,1.40],[-.22,1.38]],P=>{
  P.fill('#344d50');layer(P,g=>{poly(g,[[-.134,1.02],[.134,1.02],[.17,1.35],[-.17,1.35]],'#e9aa57');poly(g,[[-.10,1.08],[-.015,1.08],[-.015,1.31],[-.13,1.31]],'#ffe6a0');
  stroke(g,[[-.22,1.42],[0,1.58],[.21,1.42]],'#dfdbbc',.046)},.4);
  P.glow(g=>{g.fillRect(-.096,1.06,.082,.24);g.fillRect(.017,1.06,.087,.24)});
 },{thickness:.055,pxPerUnit:160,glowColor:'#ffbd65',glow:1.35});root.add(housing);const other=housing.clone();other.rotation.y=Math.PI/2;root.add(other);return root;
}
function winterFir(K,variety){
 const {C,card}=K,w=1.1,h=3.6,tip=[0,h],levels=5,outline=[tip],right=[];
 for(let i=0;i<levels;i++){let k=(i+1)/levels,y=h*(1-k*.91),r=w*(.19+.83*k);right.push([r*.62,y+.29],[r*.78,y+.19],[r,y],[r*.77,y+.04],[r*.69,y-.04],[r*.47,y+.09])}
 outline.push(...right,[.13,.22],[.12,.02],[-.13,.02],[-.14,.22],...right.slice().reverse().map(([x,y])=>[-x,y]));
 return card(outline,P=>{P.fill(variety?'#476863':'#385b58');P.draw(g=>{
  poly(g,rect(-.08,0,.16,.47),'#70513d');
  for(let i=levels-1;i>=0;i--){let k=(i+1)/levels,y=h*(1-k*.91),r=w*(.19+.83*k),peak=y+.75;
   poly(g,[[-r,y],[0,peak],[r,y],[.58*r,y+.13],[.39*r,y+.07],[.14*r,y+.20],[-.12*r,y+.1],[-.46*r,y+.15],[-.72*r,y+.04]],i%2?'#40645b':'#4e7264');
   for(let s of [-1,1])for(let j=0;j<10;j++){let u=(j+.2)/11,x=s*r*u;stroke(g,[[x*.83,peak-.15-u*.43],[x+s*r*.17,peak-.37-u*.40]],'#869887',.017)}
   const snow=[[-r*.94,y+.09],[-.53*r,y+.45],[0,peak+.07],[r*.93,y+.09],[r*.62,y+.18],[r*.44,y+.15],[r*.25,y+.31],[r*.05,y+.27],[-r*.23,y+.34],[-r*.45,y+.19],[-r*.67,y+.20]];
   poly(g,snow,i%2?'#d3ddce':'#e2e3d3');stroke(g,snow.slice(3),'#adbbc0',.037)
  }
 })},{edgeWidth:.019,thickness:.047,pxPerUnit:103});
}
function birch(K){
 const trunk=[[-.14,0],[.13,0],[.07,1.48],[.14,2.26],[.09,3.17],[.045,3.26],[.03,2.31],[-.07,1.57],[-.09,.59]];
 const root=new T.Group();root.add(K.card(trunk,P=>{P.fill('#e4dcca');P.draw(g=>{for(let j=0;j<22;j++){let y=j*.136;stroke(g,[[-.10+.03*Math.sin(j),y],[.014+.045*Math.sin(j*5),y+.026]],'#546468',.027)}})},{thickness:.092,pxPerUnit:113}));
 for(let i=0;i<11;i++){const s=i%2?1:-1,y=.7+i*.175,l=.64*(1-i*.044),p=group(root,0,y,0);p.rotation.y=.37*i;
  const shape=[[0,0],[s*l*.55,.25],[s*l,.72],[s*l*.72,.52],[s*l*.64,.80],[s*l*.60,.45],[s*l*.31,.22],[s*l*.24,.52],[s*l*.23,.18],[-.023,.04]];
  p.add(K.card(shape,P=>{P.fill('#716b60');P.draw(g=>stroke(g,[[0,.032],[s*l*.58,.31],[s*l*.95,.67]],'#e4ddc9',.030))},{thickness:.037,pxPerUnit:56,effects:0}))
 }return root;
}
function bridge(K){
 const {C}=K,p=new T.Group();
 for(let j=0;j<17;j++){const x=(j-8)*.237,y=.21+.29*(1-(x/2)**2);
  const board=K.slab(p,.229,.11,1.05,x,y,0,j%3?'#ab8363':'#bc9573');
  if(j%4===0){for(const side of [-1,1]){K.slab(p,.096,.62,.095,x,y+.28,side*.49,'#765d49');K.slab(p,.13,.07,.13,x,y+.62,side*.49,'#e5dfc9')}}
 }
 for(const s of [-1,1])for(const h of [.34,.60]){
  let v=[];for(let j=0;j<=8;j++){let x=(j-4)*.474;v.push([x,.21+.29*(1-(x/2)**2)+h,s*.49])}K.thread(p,v,.031,h>.4?'#d5c7ad':'#8c7055')
 }return p;
}
export function dressSnowVillage(K,root){
 const {C}=K,lantern=lamp(K),firs=[winterFir(K,0),winterFir(K,1)],birches=birch(K);
 function plant(proto,x,z,s=1,a=0,y=.12){const o=proto.clone();place(root,o,x,y,z);o.scale.setScalar(s);o.rotation.y=a;return o}
 for(let i=0;i<60;i++){
  let a=i*2.399,r=23.6+(i%9)*.90,x=r*Math.sin(a),z=r*Math.cos(a);
  if(z>0&&Math.abs(x)<4.6)continue;
  let p=group(root,x,-.02,z);p.scale.setScalar(.95+1.20*(.5+.5*Math.cos(i*23)));
  let f=firs[i%2];p.add(f.clone());let cross=f.clone();cross.rotation.y=Math.PI*.5;p.add(cross);
 }
 for(const [x,z,s] of [[-7.7,16.8,.89],[7.3,17.4,1.02],[-9.4,21.4,1.04],[10.2,22.6,.89]]){
  const p=group(root,x,-.02,z);p.scale.setScalar(s);p.add(firs[0].clone());const cross=firs[0].clone();cross.rotation.y=Math.PI/2;p.add(cross)
 }
 for(const [x,z,s,a] of [[-6.5,1.4,1.03,.38],[7.2,1.2,.97,-.27],[-4.3,-4,1.12,1.5],[2.8,-5.4,1.1,-.5],[5.8,5,.85,2.3],[-8.1,8.3,.96,.3]])plant(birches,x,z,s,a);
 for(const [x,z,s] of [[-4.47,2.21,1.05],[3.9,2.15,.87],[-3.7,-3.0,.82],[2.83,-3.8,.76],[-3.78,6.3,.75],[3.0,8,.69]])plant(lantern,x,z,s,.2);
 plant(bridge(K),-.95,6.48,1.13,1.03,.045).userData.foldAt=.27;
 const fence=new T.Group();for(const x of [-.6,.6]){K.slab(fence,.11,.64,.115,x,.32,0,'#846d5b');K.slab(fence,.145,.058,.148,x,.66,0,'#e1decb')}
 for(const y of [.22,.48]){K.slab(fence,1.26,.095,.085,0,y,0,'#a48a70');K.slab(fence,1.26,.027,.096,0,y+.06,0,'#dbd8c4')}
 for(const [x,z,a] of [[-4.2,3.35,-.43],[-5.31,2.84,-.43],[4.9,2.58,.37],[6.0,2.14,.37],[-3.7,-4.24,.15],[4.4,-3.76,-.4],[1.7,-5.07,-.3]])plant(fence,x,z,1,a);
 const shrub=K.card([[-.7,.02],[-.61,.26],[-.46,.30],[-.37,.48],[-.11,.47],[.02,.61],[.26,.48],[.43,.50],[.59,.36],[.71,.07]],P=>{P.fill('#4c675d');P.draw(g=>{poly(g,[[-.65,.19],[-.48,.33],[-.36,.45],[-.13,.44],[.03,.58],[.23,.46],[.39,.46],[.61,.31],[.39,.30],[.2,.36],[.03,.29],[-.2,.34],[-.39,.24]],'#d2d8c8');for(let j=0;j<12;j++)circle(g,-.46+j*.077,.15+.065*Math.sin(j*2.3),.033,'#a8483e')})},{pxPerUnit:92,thickness:.07});
 for(let i=0;i<23;i++){let a=i*2.399,r=4.7+(i%4)*1.52;plant(shrub,Math.sin(a)*r,Math.cos(a)*r,.65+.26*(i%3),a)}
}

