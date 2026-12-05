import {group,place,rect,poly,stroke,circle,type,points,TAU,layer,sprig} from './craft.js';

export function addLandmarks(K,root){
 const {C,card,slab}=K;
 const tower=group(root,-5.95,.20,-3.48);tower.rotation.y=.40;tower.userData.foldAt=.42;
 slab(tower,1.24,3.14,1.22,0,1.57,0,'#b89f7c');
 const face=card(rect(-.64,0,1.28,3.2),P=>{P.fill('#d8c3a3');P.draw(g=>{
  for(let j=0;j<16;j++){let y=j*.195;stroke(g,[[-.64,y],[.64,y]],'#b29d81',.021);for(let x=-.54+(j%2)*.20;x<.64;x+=.42)stroke(g,[[x,y],[x+.012,y+.195]],'#b6a28a',.016)}
 });layer(P,g=>{
  poly(g,rect(-.43,.0,.86,1.08),C.ink);poly(g,rect(-.34,.0,.68,1.0),C.red);
  for(const x of [-.57,.50])poly(g,rect(x,0,.08,3.19),'#9e8267');
  circle(g,0,2.47,.46,'#855e45');circle(g,0,2.47,.404,'#ead8a8');circle(g,0,2.47,.345,'#937655',.018);
  for(let j=0;j<12;j++){let a=TAU*j/12;stroke(g,[[.30*Math.sin(a),2.47+.30*Math.cos(a)],[.34*Math.sin(a),2.47+.34*Math.cos(a)]],C.ink,.025)}
  stroke(g,[[0,2.74],[0,2.47],[-.155,2.57]],C.ink,.035);circle(g,0,2.47,.043,C.red);
  poly(g,rect(-.42,1.45,.84,.31),C.pine);type(g,'POSTES',0,1.60,.14,C.cream);
 },.47)},{pxPerUnit:127,thickness:.045});
 for(let i=0;i<4;i++){const a=i*Math.PI/2;place(tower,face.clone(),.632*Math.sin(a),0,.632*Math.cos(a)).rotation.y=a}
 slab(tower,1.49,.10,1.48,0,3.24,0,'#e3ddce');
 const dormer=card([[-.79,0],[.79,0],[0,1.44]],P=>{P.fill(C.deepRed);P.draw(g=>{for(let j=0;j<8;j++){let y=j*.15,w=.79*(1-y/1.44);stroke(g,[[-w,y],[w,y]],'#c07b65',.033)}poly(g,[[-.79,0],[0,1.44],[-.05,.98],[-.26,.69],[-.35,.44],[-.55,.29]],'#dfded0')})},{pxPerUnit:103});
 for(let i=0;i<4;i++){let a=i*Math.PI/2;let o=place(tower,dormer.clone(),.775*Math.sin(a),3.30,.775*Math.cos(a));o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=-.56}
 K.rod(tower,[0,4.48,0],[0,4.94,0],.023,C.gold);place(tower,card([[-.02,0],[.53,.12],[.36,-.04],[.51,-.13],[-.02,-.18]],P=>{P.fill(C.red);P.draw(g=>stroke(g,[[.04,-.06],[.30,-.02]],C.cream,.026))}),0,4.90,0);
 const shop=group(root,5.38,.17,-1.30);shop.rotation.y=-.53;shop.userData.foldAt=.45;shop.scale.setScalar(1.11);
 const canopy=card(rect(-.86,-.32,1.72,.64),P=>{P.fill('#e6dac4');P.draw(g=>{for(let i=0;i<7;i++)poly(g,rect(-.86+i*.26,-.32,.128,.64),C.red)})},{pxPerUnit:109,thickness:.047});
 place(shop,canopy,0,1.15,.99).rotation.x=-1.04;
 let scallops=[[-.87,.12],[.87,.12],[.87,0]];for(let j=12;j>=0;j--){let x=-.87+j*.139;scallops.push([x+.08,-.075],[x+.025,-.066],[x,-.008])}
 place(shop,card(scallops,P=>{P.fill(C.cream);P.draw(g=>{for(let j=0;j<7;j++)poly(g,rect(-.87+j*.26,-.12,.13,.25),C.red)})},{pxPerUnit:112,thickness:.028}),0,1.015,1.26);
 for(const x of [-.77,.77])K.rod(shop,[x,.02,1.23],[x,1.05,1.23],.023,'#826f53');
 const label=card(rect(-.58,-.105,1.16,.21),P=>{P.fill(C.pine);P.draw(g=>type(g,'BISCUITERIE',0,0,.12,C.cream))},{pxPerUnit:170});place(shop,label,0,1.38,.795);
 const rock=card([[-.44,0],[-.34,.25],[-.08,.39],[.16,.34],[.40,.10],[.44,0]],P=>{P.fill('#859295');P.draw(g=>{poly(g,[[-.40,.09],[-.32,.25],[-.06,.39],[.17,.32],[.34,.17],[.16,.19],[.04,.15],[-.13,.21],[-.26,.14]],'#dce1d8');stroke(g,[[-.28,.05],[-.08,.15],[.09,.095]],'#73868a',.016)})},{pxPerUnit:103,thickness:.23});
 const holly=card([[-.48,0],[-.38,.17],[-.44,.28],[-.27,.28],[-.23,.44],[-.09,.32],[.04,.50],[.12,.31],[.31,.42],[.31,.25],[.49,.23],[.42,.10],[.51,0]],P=>{P.fill(C.pine);layer(P,g=>{sprig(g,-.23,.02,.21,-.7,'#97a78a');sprig(g,.08,0,.20,.65,'#8caa94');for(let j=0;j<6;j++){let x=-.19+j*.074,y=.14+.049*Math.sin(j*1.75);circle(g,x,y,.057,C.red);circle(g,x-.013,y+.018,.013,'#e4bc8a')}})}, {pxPerUnit:132,thickness:.046});
 for(let i=0;i<35;i++){let a=i*2.4,r=3.8+(i%6)*.90,x=r*Math.sin(a),z=r*Math.cos(a);if(Math.abs(x)<1.3&&z>0)continue;
  let s=.64+.28*(i%3),o=place(root,rock.clone(),x,.14,z);o.scale.setScalar(s);o.rotation.y=a;
  if(i%2===0){let twig=place(root,holly.clone(),x+.35,.14,z+.16);twig.rotation.y=a+.5;twig.scale.setScalar(s*1.2)}
 }
 // Shallow paired bootprints follow the path between the bridge and the tree.
 const footprint=card(points(14,.073,1.66),P=>{P.fill('#b2c4c5');P.draw(g=>{for(let j=0;j<4;j++)stroke(g,[[-.048,-.066+j*.038],[.042,-.06+j*.038]],'#98abad',.009)})},{pxPerUnit:150,edgeWidth:.004,thickness:.006,effects:0});
 for(let i=0;i<27;i++){let z=5.15-i*.26,x=.63*Math.sin(i*.19)+.23*(i%2?1:-1)+1.32;let o=place(root,footprint.clone(),x,.168,z);o.rotation.set(-Math.PI/2,0,-.23+.18*(i%2))}
}

