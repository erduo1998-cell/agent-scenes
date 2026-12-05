import {makeStardust,crownLight} from './stardust.js';
import * as T from 'three';
import inscriptionImage from './posters/inscription.png';

const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const limit=x=>Math.max(0,Math.min(1,x));
const smooth=(x,a,b)=>{const n=limit((x-a)/(b-a));return n*n*(3-2*n)};

// Each building retains its own crease in the printed ground.
export function villageFolds(village,batch){
 const folds=[];
 for(const [i,piece] of [...village.children].entries()){
  if(piece.userData.ground)continue;
  batch(piece);
  const pivot=new T.Group();pivot.position.copy(piece.position);
  const yaw=piece.rotation.y;
  pivot.rotation.y=yaw;village.add(pivot);
  const hinge=new T.Group();pivot.add(hinge);hinge.attach(piece);
  const start=piece.userData.foldAt??(.32+((i*37)%29)/128);
  folds.push({hinge,start,side:i%2?1:-1});
 }
 return t=>{for(const {hinge,start,side} of folds){
  const n=smooth(t,start,start+.135);hinge.visible=n>0;
  if(!hinge.visible)continue;
  hinge.rotation.x=side*((1-n)*1.51-.065*Math.sin(n*Math.PI*2));
  hinge.scale.z=.025+.975*n;
 }};
}

function foldedStar(){
 const pos=[],color=[],palette=['#f9d174','#b57827','#ffebad','#c89743'];
 const rim=Array.from({length:16},(_,i)=>{
  const a=Math.PI/2+i*Math.PI/8;
  const r=i%2?.23:i%4===2?.53:i===8?1.1:.83;
  return [Math.cos(a)*r,Math.sin(a)*r,0];
 });
 for(const z of [.205,-.10])for(let i=0;i<16;i++){
  const c=new T.Color(palette[(i+(z<0?1:0))%4]);
  pos.push(0,0,z,...rim[i],...rim[(i+1)%16]);
  for(let j=0;j<3;j++)color.push(c.r,c.g,c.b);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 return new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=64;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'#fff');g.addColorStop(.09,'rgba(255,255,255,.96)');g.addColorStop(.29,'rgba(255,245,215,.45)');g.addColorStop(.64,'rgba(255,226,176,.12)');g.addColorStop(1,'rgba(255,240,200,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
export function starJourney(scene,envelope,tree,village,batch,host){
 const unfold=villageFolds(village,batch);tree.tiers.forEach(t=>batch(t,new Set(tree.gifts)));
 const star=foldedStar(),map=glowMap();
 const halo=new T.Sprite(new T.SpriteMaterial({map,color:'#ffdb9f',transparent:true,opacity:.32,depthWrite:false}));
 const companion=new T.Sprite(new T.SpriteMaterial({map,color:'#fff4c7',transparent:true,depthWrite:false}));
 const selection=new T.Sprite(new T.SpriteMaterial({map,color:'#ffe097',transparent:true,opacity:.82,depthWrite:false}));
 scene.add(halo,companion,selection);
 const motes=[makeStardust(scene,154,7,'#ffce69'),makeStardust(scene,95,39,'#f9e3bb')],flare=crownLight(host);
 const H=.435,D=.835,az0=-.50,turn=Math.PI*2+.73,top=v(0,6.87,-16),up=v(0,1,0);
 const inscriptionMap=new T.TextureLoader().load(inscriptionImage);
 inscriptionMap.colorSpace=T.SRGBColorSpace;
 const inscription=new T.Sprite(new T.SpriteMaterial({map:inscriptionMap,transparent:true,alphaTest:.035,depthWrite:true,toneMapped:false}));
 inscription.scale.set(3.55,3.55*251/1381,1);inscription.renderOrder=3;scene.add(inscription);
 const neck=v(0,6.255,-16),towardLens=v();
 function faceCrown(camera){
  flare.draw(top,camera);
  if(inscription.visible)inscription.position.copy(neck).addScaledVector(towardLens.subVectors(camera.position,neck).normalize(),.14);
 }
 let flight,launchQ,launchScale,handoffRate=1;
 const restingColor=star.geometry.attributes.color.array.slice();
 star.geometry.computeVertexNormals();
 const localLight=v(),facet=v(),key=v(-.48,.70,.58).normalize(),inverse=new T.Quaternion();
 const crownPose=new T.Quaternion();
 function reset(){
  star.geometry.attributes.color.array.set(restingColor);star.geometry.attributes.color.needsUpdate=true;
  star.material.color.setRGB(1,1,1);envelope.seal.add(star);star.position.set(0,0,.083);star.quaternion.identity();star.scale.setScalar(.39);
  inscription.visible=false;halo.visible=companion.visible=selection.visible=false;motes.forEach(dust=>dust(-1,0,0));flare.set(0,0);unfold(0);tree.root.visible=false;
 }
 function spin(t){
  const n=limit((t-H)/(D-H));
  // Coast gently into the pin; the last point has zero velocity at contact.
  return n+n**5*(1-n);
 }
 function crossing(u){
  // Accelerate off the seal, glide over the bridge, and match the helix speed at handoff.
  const peel=.055,boost=peel*(1-Math.exp(-1/peel))*smooth(u,0,.64);
  const glide=.039*Math.sin(Math.PI*u)**2*Math.sin(2*Math.PI*(u-.17));
  return limit(u+peel*Math.expm1(-u/peel)+boost+glide+(handoffRate-1)*u*u*(u-1));
 }
 function polar(a,r,y){return v(Math.sin(a)*r,y,-16+Math.cos(a)*r)}
 function azimuth(n){return az0+turn*(n+(.07*Math.sin(n*Math.PI*2))/(Math.PI*2))}
 function spiral(n,stream){
  const a=azimuth(n)+stream*Math.PI*smooth(n,0,.25),rad=3.04*(1-n**1.35)*(1-smooth(n,.90,1));
  return polar(a,rad,.62+(top.y-.62)*n);
 }
 function launch(){
  scene.attach(star);launchQ=star.quaternion.clone();launchScale=star.scale.x;
  const start=star.position.clone(),end=spiral(0,0),tangent=spiral(.004,0).sub(end).normalize();
  flight=new T.CatmullRomCurve3([start,start.clone().add(v(1.13,1.51,-.91)),v(1.42,2.44,3.15),v(.32,2.02,-1.48),v(-.92,1.71,-7.45),v(-3.35,1.28,-10.45),end.clone().addScaledVector(tangent,-1.23),end],false,'centripetal');
  const helixSpeed=spiral(.001,0).distanceTo(end)/(.001*(D-H));
  handoffRate=helixSpeed*H/flight.getLength();
  for(let stream=0;stream<2;stream++){
   for(let i=0;i<=samples;i++)trails[stream][i]=driftingPoint(i*D/samples,stream);
  }
  bakeAttitudes();
 }
 function rail(t,stream=0){return t<H?flight.getPointAt(crossing(limit(t/H))):spiral(spin(t),stream)}
 function driftingPoint(t,stream){
  const p=rail(t,stream);
  if(t<H){
   const u=limit(t/H),lift=smooth(u,0,.15)*(1-smooth(u,.80,1));
   p.x+=lift*(.58*Math.sin(u*Math.PI*2+.36)+.12*Math.sin(u*Math.PI*4));
   p.y+=lift*(.21*Math.cos(u*Math.PI*2-.24)+.28*Math.exp(-((u-.57)**2)/.012));
  }else{
   const n=spin(t),a=azimuth(n)+stream*Math.PI*smooth(n,0,.25);
   const air=Math.sin(Math.PI*n)**2,r=.22*air*Math.sin(n*Math.PI*2-.68);
   p.x+=r*Math.sin(a);p.z+=r*Math.cos(a);p.y+=.12*air*Math.sin(n*Math.PI*3);
  }
  return p;
 }
 // Bake positions once. Particle births and film capture use exactly the same path as the star.
 const trails=[[],[]],attitudes=[],samples=440;
 function at(t,stream=0){
  const f=limit(t/D)*samples,i=Math.min(samples-1,Math.floor(f));
  return trails[stream][i].clone().lerp(trails[stream][i+1],f-i);
 }
 function heading(sample,t,span=.003){
  const mid=Math.min(Math.max(0,t),D-span);
  return sample(Math.min(D,mid+span)).sub(sample(Math.max(0,mid-span))).normalize();
 }
 function desiredAttitude(t){
  const n=spin(t),orb=smooth(t,H-.05,H+.07);
  // Look into the next bend; the bank trails the turn, like a light ornament catching air.
  const d=heading(at,t+.009,.014),past=heading(at,t-.022,.014),ahead=heading(at,t+.016,.014);
  const bank=Math.atan2(past.x*ahead.z-past.z*ahead.x,past.dot(ahead));
  const radial=polar(azimuth(n)-.16,1,0).sub(v(0,0,-16));
  const normal=v(-d.x,.55+.24*d.y,-d.z).normalize().lerp(radial,.84*orb).normalize();
  const frame=new T.Matrix4().lookAt(normal,v(),up);
  const orient=new T.Quaternion().setFromRotationMatrix(frame);
  const float=smooth(t,0,.052)*(1-smooth(t,D-.13,D));
  const flutter=float*(.21*Math.sin(22*t+.35)+.095*Math.sin(34*t-.8));
  const bankAngle=T.MathUtils.clamp(bank*1.18,-.68,.68);
  orient.multiply(new T.Quaternion().setFromEuler(new T.Euler(.20+.32*d.y,flutter*.48,.13+bankAngle+flutter)));
  return launchQ.clone().slerp(orient,smooth(t,0,.092)).slerp(crownPose,smooth(t,D-.105,D));
 }
 function bakeAttitudes(){
  // Angular inertia is evaluated on a fixed clock, including after a tab has been in the background.
  const dt=D/samples,turnLimit=20*dt;
  const guide=launchQ.clone(),body=launchQ.clone();
  for(let i=0;i<=samples;i++){
   const t=i*dt,target=desiredAttitude(t);
   guide.rotateTowards(target,Math.min(turnLimit,guide.angleTo(target)*(1-Math.exp(-dt/.013))));
   body.slerp(guide,1-Math.exp(-dt/.010));
   attitudes[i]=body.clone().slerp(crownPose,smooth(t,D-.068,D));
  }
 }
 function reveal(t){
  unfold(t*.57/H);tree.root.visible=t>=H;if(!tree.root.visible)return;
  const n=spin(t),stem=smooth(n,0,.18);tree.trunk.visible=stem>0;tree.trunk.scale.y=Math.max(.004,stem);tree.trunk.position.y=.68*stem;
  for(const [i,tier] of tree.tiers.entries()){
   const u=smooth(n,.015+i*.126,.18+i*.126),w=.04+.96*u+.07*Math.sin(u*Math.PI);
   tier.visible=u>0;tier.scale.set(w,.11+.89*u,w);tier.rotation.y=(1-u)*(i%2?.45:-.45);
   tier.position.y=.76+i*.706-.30*(1-u);
  }
 }
 // The camera samples an earlier point on the guide's spline. On the climb it uses
 // the same unwrapped azimuth and height curve, with extra radius for the village in frame.
 function shot(t,aspect){
  const n=spin(t),head=rail(t),direction=heading(rail,t,.008),p=rail(Math.max(0,t-.042));
  const behind=heading(rail,Math.max(0,t-.050),.013);behind.y=0;behind.normalize();
  const wide=Math.max(1,.77/aspect);
  const pos=p.addScaledVector(behind,-3.9*wide).add(v(.20,1.32,0));
  const sealAt=flight.getPoint(0),sealCam=sealAt.clone().add(v(1.12,5.1,5.8).multiplyScalar(wide));
  pos.lerp(sealCam,1-smooth(t,0,.16));
  const around=smooth(t,H-.115,H+.025),close=smooth(n,.67,1);
  const a=azimuth(n)-.16,camR=(7.05-4.50*close)*wide;
  const arcPos=polar(a,camR,2.55+4.5*n+.42*Math.sin(Math.PI*n));
  pos.lerp(arcPos,around);
  const aim=head.clone().addScaledVector(direction,.43*(1-around));
  const middle=v(0,1.26+3.13*n,-16);
  aim.lerp(middle,around*(.29+.27*Math.sin(Math.PI*n))*(1-close));aim.lerp(sealAt,1-smooth(t,0,.10));
  const ta=heading(rail,Math.max(0,t-.014),.008),tb=heading(rail,Math.min(D-.006,t+.014),.008);
  const bank=Math.atan2(ta.x*tb.z-ta.z*tb.x,ta.dot(tb));
  const pull=smooth(t,D+.029,.988);
  const aftAngle=a+(.035*pull)+1.25*Math.max(0,t-D);
  const finalTarget=v(0,3.39,-16),d=12.65*Math.max(1,.71/aspect);
  pos.lerp(polar(aftAngle,d*Math.cos(.075),finalTarget.y+d*Math.sin(.075)),pull);
  aim.lerp(finalTarget,pull);
  return {pos,aim,focal:at(t).lerp(finalTarget,pull),roll:Math.max(-.095,Math.min(.095,bank*.22))*(1-pull)*smooth(t,.06,.17),
   fov:38+3.4*around-6.2*close+5.8*pull,angle:aftAngle,panorama:around*(1-close),pull};
 }
 function animate(t,viewport){
  reveal(t);
  const s=at(t);
  star.position.copy(s);
  const leave=smooth(t,0,.052),seat=smooth(t,D-.003,D+.018);
  const float=leave*(1-smooth(t,D-.13,D));
  const f=limit(t/D)*samples,i=Math.min(samples-1,Math.floor(f));
  star.quaternion.copy(attitudes[i]).slerp(attitudes[i+1],f-i);
  const cruiseScale=.34,size=T.MathUtils.lerp(launchScale,cruiseScale,leave);
  star.scale.setScalar(T.MathUtils.lerp(size,.635,seat));
  // Let the folded gold faces take turns catching the key light as the star heels over.
  localLight.copy(key).applyQuaternion(inverse.copy(star.quaternion).invert());
  const colors=star.geometry.attributes.color,normals=star.geometry.attributes.normal;
  for(let i=0;i<colors.count;i++){
   const catchLight=Math.max(0,facet.fromBufferAttribute(normals,i).dot(localLight));
   const shine=float*(1.04*catchLight**4-.095),k=i*3;
   colors.setXYZ(i,restingColor[k]*(1+shine),restingColor[k+1]*(1+.85*shine),restingColor[k+2]*(1+.52*shine));
  }
  const hit=smooth(t,D-.003,D+.014),decay=1-smooth(t,D+.019,D+.105),white=hit*decay;
  if(white>0)for(let k=0;k<colors.array.length;k++)colors.array[k]+=(1-colors.array[k])*white;
  colors.needsUpdate=true;
  halo.visible=t>.003;halo.position.copy(s);halo.scale.setScalar(.75+.28*seat);
  halo.material.opacity=leave*(.29+.08*float*Math.sin(22*t+.35)+.03*seat);
  companion.visible=t>H&&t<D;companion.position.copy(at(t,1));companion.scale.setScalar(.29);
  motes[0](t,0,D,u=>at(u),viewport);motes[1](t,H,D,u=>at(u,1),viewport);
  halo.material.opacity*=1-white;
  flare.set(1.3+4.6*hit+.75*(1-decay),white,limit((t-D)/.107));
  const ink=smooth(t,D+.047,D+.124);inscription.visible=ink>0;inscription.material.opacity=ink;

 }
 function select(box){selection.visible=!!box;if(box){box.getWorldPosition(selection.position);selection.position.y+=.03;selection.scale.setScalar(1.19)}}
 reset();return {reset,launch,animate,shot,select,faceCrown,dispose:flare.dispose};
}

