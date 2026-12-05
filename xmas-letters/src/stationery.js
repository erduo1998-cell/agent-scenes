import {makeCrease} from './paper-fold.js';
import {group,place,rect,points,star,poly,stroke,circle,type,layer,sprig,treeMark,TAU} from './craft.js';

function stampOutline(w,h){
 const out=[],nx=12,ny=15;
 for(let i=0;i<nx;i++)out.push([-w/2+i*w/nx,-h/2],[-w/2+(i+.5)*w/nx,-h/2+.052]);
 for(let i=0;i<ny;i++)out.push([w/2,-h/2+i*h/ny],[w/2-.052,-h/2+(i+.5)*h/ny]);
 for(let i=0;i<nx;i++)out.push([w/2-i*w/nx,h/2],[w/2-(i+.5)*w/nx,h/2-.052]);
 for(let i=0;i<ny;i++)out.push([-w/2,h/2-i*h/ny],[-w/2+.052,h/2-(i+.5)*h/ny]);
 return out;
}
export function makeEnvelope(K,stage,recipient){
 const {C,card}=K,desk=group(stage),env=group(desk,0,.33,0);
 desk.rotation.y=-.12;
 const horizontal=(o,x,y,z,tilt=0)=>{place(desk,o,x,y,z);o.rotation.set(-Math.PI/2,0,tilt);return o};
 // A folded winter survey chart under the envelope. Contours are printed into the same fibrous stock.
 const chart=card(rect(-7.9,-5.1,15.8,10.2),P=>{P.fill('#b6c3bf');P.draw(g=>{
  for(let j=-8;j<=8;j++)stroke(g,[[j,-5.1],[j,5.1]],'#a6b9b7',.013);
  for(let j=-5;j<=5;j++)stroke(g,[[-7.9,j],[7.9,j]],'#a6b9b7',.013);
  for(let k=0;k<3;k++)for(let j=0;j<7;j++){const pts=[];for(let n=0;n<=90;n++){let a=n*TAU/90,r=1.13+j*.17+.17*Math.sin(a*3+k)+.10*Math.cos(a*7);pts.push([[-5.1,4.9,2][k]+r*Math.cos(a)*1.65,[-2.45,3.6,-4.5][k]+r*Math.sin(a)])}stroke(g,pts,'#819c9c',.020)}
  for(const [x,y] of [[-5.35,2.1],[5.6,-2.40]]){circle(g,x,y,.41,'#809b99',.023);for(let j=0;j<8;j++){let a=j*TAU/8;stroke(g,[[x+.29*Math.cos(a),y+.29*Math.sin(a)],[x+.54*Math.cos(a),y+.54*Math.sin(a)]],'#809b99',.024)}}
 })},{effects:0,pxPerUnit:50,thickness:.038,edgeWidth:.019});horizontal(chart,0,-.075,.12,-.057);
 // Stock, registration borders and a folded ink-green backing sheet.
 horizontal(card(rect(-4.25,-2.9,8.5,5.8),P=>{P.fill(C.pine);P.draw(g=>{
   stroke(g,[[-3.98,-2.65],[3.98,-2.65],[3.98,2.65],[-3.98,2.65],[-3.98,-2.65]],C.mint,.029);
   for(const [x,y,a] of [[-3.5,1.45,-1.1],[3.1,-2.05,-.9],[.85,2.23,.9]])sprig(g,x,y,.77,a,'#86a395');
   type(g,'WINTER  CORRESPONDENCE',0,-2.66,.16,C.cream,'Georgia','normal');
 })}),-.12,.12,.08,-.13);
 env.rotation.set(-Math.PI/2+.065,0,.075);
 const add=(pts,paint,x=0,y=0,z=0,opts={})=>place(env,card(pts,paint,opts),x,y,z);
 const w=7.5,h=4.7,l=-w/2,r=w/2,b=-h/2,t=h/2;
 add(rect(l,b,w,h),P=>{P.fill('#deccb1');P.draw(g=>{for(let y=b;y<t;y+=.14)stroke(g,[[l,y],[r,y-.15]],'#b9a488',.017)})},0,0,0,{folds:['top']});
 const leaf=add(rect(-3.53,-2.08,7.06,4.18),P=>{
  P.fill(C.snow);P.draw(g=>{
   stroke(g,[[-3.27,-1.82],[3.27,-1.82],[3.27,1.83],[-3.27,1.83],[-3.27,-1.82]],C.biscuit,.021);
   type(g,'Merry Christmas',0,1.20,.47,C.pine,'Georgia','italic');
   sprig(g,-.12,.03,.44,-.9,C.spruce);sprig(g,.12,.03,.44,.9,C.spruce);
   for(const [y,width] of [[-.55,3.8],[-.80,3.25],[-1.05,3.55]])stroke(g,[[-width/2,y],[width/2,y]],C.biscuit,.028);
  })},0,.03,.067);
 function pocket(fill){return P=>{P.fill(fill);P.draw(g=>{for(let i=-65;i<65;i++){const x=i*.14;stroke(g,[[x,b],[x+2.6,t]],'rgba(157,125,81,.11)',.012)}})}}
 add([[l,b],[l,t],[.35,-.45]],pocket('#e9d9b9'),0,0,.15);
 add([[r,b],[-.35,-.45],[r,t]],pocket('#eddfc3'),0,0,.17);
 add([[l,b],[r,b],[r,b+.15],[.35,.12],[0,.27],[-.34,.12],[l,b+.15]],P=>{
   P.fill('#f4e6c9');P.draw(g=>{
    for(let i=0;i<25;i++){const x=l+i*.32;poly(g,[[x,b+.06],[x+.18,b+.06],[x+.25,b+.18],[x+.07,b+.18]],i%2?C.spruce:C.red)}
    type(g,'NORTH POLE  •  AIR MAIL',0,-1.74,.18,C.ink,'Georgia','bold',3.2);
    stroke(g,[[-1.54,-1.94],[1.54,-1.94]],C.ochre,.016);
   })},0,0,.205);
 const flap=group(env);
 const fold=makeCrease(env,flap,w,t,K.mat('#ddc1a1'));fold(0);
 const flapCard=card([[l,0],[r,0],[r,-.16],[.35,-2.72],[0,-2.91],[-.34,-2.72],[l,-.16]],P=>{
  P.fill('#f5e9d0');P.draw(g=>{
    stroke(g,[[l+.16,-.09],[-.03,-2.71],[r-.16,-.09]],'#bda98a',.027);
    for(let i=0;i<9;i++)stroke(g,[[l+.3+i*.76,-.14],[l+.71+i*.76,-.14]],'#c2a888',.017);
    type(g,'EXPRESS DE NOËL',0,-.40,.14,C.ochre,'Georgia','normal');
    type(g,recipient||'Merry Christmas',0,-1.04,.40,C.ink,'Songti SC, serif','normal',3.52);
  })},{pxPerUnit:78,folds:['top'],contact:{amount:0,height:0},back:P=>{P.fill('#bd554a');P.draw(g=>{for(let i=-30;i<31;i++){const x=i*.29;stroke(g,[[x,-3],[x+3,0]],'#d17766',.034)}})}});
 flap.add(flapCard);
 const sealOutline=Array.from({length:48},(_,i)=>{const a=i*TAU/48,r=.53*(1+.045*Math.sin(a*7)+.035*Math.cos(a*5));return[r*Math.cos(a),r*Math.sin(a)]});
 const seal=place(flap,card(sealOutline,P=>{P.fill(C.red);layer(P,g=>{
   circle(g,0,0,.42,C.deepRed,.035);circle(g,0,0,.39,'#d67860',.019);poly(g,star(.32,8,.33),'#893729');
 },.5)},{thickness:.13,edgeWidth:.025,pxPerUnit:130}),0,-2.55,.10);
 // The broken seal stays on the front pocket when the hinged flap peels away.
 env.updateWorldMatrix(true,true);env.attach(seal);
 const stamp=card(stampOutline(1.17,1.41),P=>{P.fill(C.cream);layer(P,g=>{
  poly(g,rect(-.488,-.61,.976,1.22),C.red);poly(g,rect(-.43,-.40,.86,.92),C.pine);
  circle(g,.22,.32,.104,C.gold);poly(g,[[-.44,-.16],[-.08,.14],[.08,-.01],[.43,.19],[.43,-.41],[-.44,-.41]],C.mint);
  treeMark(g,-.1,.01,.43,C.cream);treeMark(g,.22,-.18,.20,C.spruce);type(g,'NOËL',0,-.50,.15,C.cream);
 },.4)},{pxPerUnit:130});
 place(flap,stamp,2.75,-.65,.055);stamp.rotation.z=-.08;
 const postmark=card(rect(-.81,-.43,1.62,.86),P=>{P.fill('#efdfc2');P.draw(g=>{
  circle(g,-.34,0,.36,C.spruce,.022);circle(g,-.34,0,.29,C.spruce,.014);
  type(g,'DEC',-.34,.11,.115,C.pine);type(g,'25',-.34,-.08,.23,C.pine);
  for(let i=0;i<3;i++){const path=[];for(let j=0;j<15;j++)path.push([-.03+j*.062,.16-i*.135+Math.sin(j*.53)*.048]);stroke(g,path,C.spruce,.025)}
 })},{edgeWidth:.006,thickness:.009,pxPerUnit:105});
 place(env,postmark,2.56,-1.36,.206);postmark.rotation.z=-.13;
 // A die-cut evergreen sprig, with separate red paper berries and printed needles.
 const branch=card([[-.73,-1.16],[-.31,-.26],[-.82,-.41],[-.44,.14],[-.89,.25],[-.38,.64],[-.56,.73],[-.07,1.03],[.12,1.49],[.30,1.02],[.62,1.21],[.49,.65],[.90,.77],[.65,.19],[1.02,.28],[.43,-.18],[.73,-.21],[-.16,-.46],[-.66,-1.20]],P=>{
  P.fill(C.pine);layer(P,g=>{sprig(g,-.52,-.84,1.18,-.37,C.mint);sprig(g,-.19,-.13,.62,-.72,'#c0b67c')},.34);
 },{pxPerUnit:63});
 for(const [x,y,z,a,scale] of [[3.73,.34,2.85,-.5,1.15],[4.15,.26,2.68,-1.21,1.03],[-3.86,.19,-2.79,1.15,.88]]){
  let m=horizontal(branch.clone(),x,y,z,a);m.scale.setScalar(scale);
 }
 for(const [x,z] of [[3.18,2.88],[3.44,3.04],[3.54,2.78]])horizontal(card(points(14,.16),P=>{P.fill(C.red);P.draw(g=>circle(g,-.047,.05,.036,'#e6ac79'))},{thickness:.08,pxPerUnit:70}),x,.43,z);
 const littleStar=card(star(.24),P=>{P.fill(C.gold);P.draw(g=>stroke(g,[[0,0],[0,.24]],C.cream,.035))});
 for(const [x,z,a,s] of [[-4.63,1.05,.3,1],[3.7,-3.4,1.2,.85],[-2.6,3.10,.9,.71]])horizontal(littleStar.clone(),x,.095,z,a).scale.setScalar(s);
 return {root:desk,env,flap,fold,seal,leaf,mouth:t};
}

