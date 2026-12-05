import {text} from './language.js';
import * as T from 'three';
import {PAPER_LIGHT,paperLights,enableSoftShadows,PaperPost,fitShadow} from './vendor/paperkit-3d.js';
import {createCraft} from './craft.js';
import {makeEnvelope} from './stationery.js';
import {makeLetter} from './letter.js';
import {makeTree} from './tree.js';
import {makeVillage} from './village.js';
import {starJourney} from './star-journey.js';
import {winterAir} from './winter-air.js';

const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp;
const ease=n=>n*n*(3-2*n), part=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1));
function batchCopies(root,exclude=new Set()){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),byGeometry=new Map();
 function walk(o){if(exclude.has(o))return;if(o.isMesh&&!o.isInstancedMesh){const key=o.geometry.uuid+[].concat(o.material).map(m=>m.uuid).join('');if(!byGeometry.has(key))byGeometry.set(key,[]);byGeometry.get(key).push(o)}o.children.forEach(walk)}
 walk(root);for(const copies of byGeometry.values()){if(copies.length<3)continue;const first=copies[0],batch=new T.InstancedMesh(first.geometry,first.material,copies.length);batch.receiveShadow=first.receiveShadow;batch.castShadow=first.castShadow;
  copies.forEach((o,i)=>{batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()});root.add(batch);batch.computeBoundingSphere()}
}
export function winterWorld(host,data,events){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});host.append(renderer.domElement);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.BasicShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();scene.background=new T.Color('#8ba3ac');scene.fog=new T.FogExp2('#879ca9',.023);
 const camera=new T.PerspectiveCamera(38,1,.12,130),K=createCraft(renderer,data.theme);
 const envelope=makeEnvelope(K,scene,text(data.locale,'address',data.recipient));envelope.root.position.z=7.2;
 const oldLeaf=envelope.leaf,letter=makeLetter(K,oldLeaf.parent,data),sheet=letter.sheet;
 sheet.position.copy(oldLeaf.position);sheet.rotation.copy(oldLeaf.rotation);sheet.scale.set(1.04,.73,1);oldLeaf.visible=false;
 scene.updateMatrixWorld(true);scene.attach(sheet);const rest=sheet.position.clone(),restQ=sheet.quaternion.clone(),restScale=sheet.scale.clone();
 const tree=makeTree(K,scene),village=makeVillage(K,scene),air=winterAir(K,scene);
 const journey=starJourney(scene,envelope,tree,village,batchCopies,host);
 const lights=paperLights(scene,{key:'#ffdfac',keyDir:[-.90,.79,.48],keyIntensity:1.94,fill:'#9eb8dc',fillIntensity:.76,sky:'#a8bbda',ground:'#667e91',skyIntensity:.44,shadowExtent:13,mapSize:1536});
 PAPER_LIGHT.leak.value.set('#688693');enableSoftShadows(lights.key,{softness:.25,maxPenumbra:.74,blockerSamples:6,filterSamples:9});
 const focalPoint=V(),post=new PaperPost(renderer,scene,camera,{focusBand:.50,ramp:.34,maxBlur:8,depthWeight:.52,ao:.68,aoRadius:.55,aoBias:.036,aoTint:'#415965',exposure:.88,contrast:1.08,tint:[1,1,1.024],greenDesat:.01,saturation:1.045,hazeAmount:.075,haze:'#a9b7ba',hazeStart:19,hazeEnd:49,grain:.005,sharpen:.20,chroma:.09,vignette:.105,falloff:.063,taps:24});
 let mode='cover',start=0,frame=0,disposed=false,last=-Infinity,angle=.25,pitch=.075,distance=12.65,height=1,openedGift=-1,pageSwapped=false,from,fromFocus,curve,lookCurve;
 const focus=V(0,.3,7.2),center=V(0,3.39,-16),readAt=V(.56,3.02,-.18);
 const slotEnd=envelope.env.localToWorld(V(0,4.96,.067)),sealRest=envelope.seal.position.clone();
 const sealResting=sealRest.clone().add(V(0,-.98,-.015));
 let selected=-1,lastInput=-Infinity,orbitWeight=0;
 const flightMs=14700;
 const readQ=new T.Quaternion().setFromEuler(new T.Euler(-.95,0,0)),readNormal=V(0,0,1).applyQuaternion(readQ);
 const coverAt=V(0,.28,7.2),coverDir=V(.95,8.8,5.65).normalize();
 const portraitDir=V(2.25,10.4,2.75).normalize();
 const coverPosition=()=>coverAt.clone().addScaledVector(camera.aspect<.8?portraitDir:coverDir,Math.max(11.45,(camera.aspect<.8?13.7:15.1)/camera.aspect));
 const readerPosition=()=>readAt.clone().addScaledVector(readNormal,Math.max(8.90,(camera.aspect<.8?9.38:9.95)/camera.aspect));
 function orbit(){const d=distance*Math.max(1,.71/camera.aspect);return center.clone().add(V(d*Math.sin(angle)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(angle)*Math.cos(pitch)))}
 function light(v){fitShadow(lights,v);renderer.shadowMap.needsUpdate=true}
 function pose(pos,at,fov=38,roll=0){camera.position.copy(pos);focus.copy(at);camera.up.set(0,1,0);camera.lookAt(focus);camera.rotateZ(roll);if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}}
 function change(state){mode=state;start=performance.now();events.phase(state)}
 function begin(state){from=camera.position.clone();fromFocus=focus.clone();change(state)}
 function reset(){
  selected=-1;lastInput=-Infinity;orbitWeight=0;journey.reset();envelope.seal.position.copy(sealRest);
  screen.style.cursor='';openedGift=-1;for(const box of tree.gifts){box.scale.setScalar(1);box.userData.lid.position.y=.21;box.userData.lid.rotation.set(0,0,0)}
  letter.reset();sheet.visible=envelope.root.visible=true;sheet.position.copy(rest);sheet.quaternion.copy(restQ);sheet.scale.copy(restScale);envelope.fold(0);letter.bend(.03,0);
  angle=.25;pitch=.075;distance=12.65;pose(coverPosition(),coverAt);light(coverAt);change('cover');refresh();
 }
 function advance(){
  if(mode==='cover'){begin('opening');refresh();return}
  if(mode!=='letter')return;
  if(letter.hasNext()){pageSwapped=false;begin('page');refresh();return}
  begin('flight');journey.launch();
  refresh();
 }
 function openGift(i){
  if(mode!=='tree')return;choose(-1);openedGift=i;begin('unwrapping');const at=tree.gifts[i].getWorldPosition(new T.Vector3());
  const heading=Math.atan2(at.x-center.x,at.z-center.z),startAngle=Math.atan2(from.x-center.x,from.z-center.z);
  const delta=Math.atan2(Math.sin(heading-startAngle),Math.cos(heading-startAngle));
  const startR=Math.hypot(from.x-center.x,from.z-center.z),endR=Math.hypot(at.x-center.x,at.z-center.z)+Math.max(3.35,2.7/camera.aspect);
  const path=[from];for(let n=1;n<=5;n++){const t=n/5,a=startAngle+delta*ease(t)*.91,r=startR+(endR-startR)*ease(t);
   path.push(V(center.x+Math.sin(a)*r,from.y+(at.y+.39-from.y)*ease(t)+Math.sin(t*Math.PI)*.32,center.z+Math.cos(a)*r))}
  curve=new T.CatmullRomCurve3(path,false,'centripetal');lookCurve=new T.CatmullRomCurve3([fromFocus,fromFocus.clone().lerp(at,.50),at]);refresh();
 }
 function leaveGift(){if(mode!=='gift')return;begin('returning');refresh()}
 function progress(now,ms){return clamp((now-start)/(reduced?90:ms),0,1)}
 function render(now){
  frame=0;if(disposed||document.hidden)return;
  if(now-last<30&&now>=last){refresh();return}
  const dt=Number.isFinite(last)?clamp((now-last)*.001,0,.12):0;last=now;const sec=now*.001;
  const breath=(base,amount,origin=0)=>{const n=reduced?0:amount;return base.clone().add(V(n*Math.sin(sec*.54+origin),n*.38*Math.sin(sec*.39+origin),n*.63*Math.cos(sec*.43+origin)))};
  events.soundTick((now-start)/1000);
  let optical=null,wideView=0,pullBack=0;
  if(mode==='cover'){pose(breath(coverPosition(),.31),breath(coverAt,.055,1.7),38,reduced?0:.008*Math.sin(sec*.41))}
  if(mode==='opening'){
   const t=progress(now,3880),draw=part(t,.31,.80),lift=part(t,.78,1);
   envelope.seal.position.copy(sealRest).lerp(sealResting,part(t,0,.13));
   envelope.fold(-2.75*part(t,.07,.315));
   const localY=.03+4.93*draw;letter.bend(localY,1-lift);
   sheet.position.copy(rest).lerp(slotEnd,draw).lerp(readAt,lift);sheet.position.y+=.39*Math.sin(lift*Math.PI);
   sheet.quaternion.copy(restQ).slerp(readQ,lift);sheet.scale.copy(restScale).lerp(V(1,1,1),lift);
   // Compose around the moving sheet, including its curled upper edge, before the reader takes over.
   const cam=part(t,.32,1);
   const arc=Math.max(0,localY-1.91),flex=arc+.54*Math.expm1(-arc/.54);
   const pageCenter=sheet.localToWorld(V(.03,-flex*.28/.73*(1-lift),flex*.85*(1-lift)));
   const at=fromFocus.clone().lerp(pageCenter,part(t,.16,.65));
   const revealLid=part(t,.08,.30)*(1-part(t,.34,.66));
   at.addScaledVector(V(0,1.28,.12).applyQuaternion(restQ),revealLid);
   const approach=from.clone().lerp(readerPosition(),cam);
   const viewDir=approach.sub(at).normalize(),sheetDistance=Math.max(9.65,9.65/camera.aspect);
   const workingDistance=from.distanceTo(fromFocus)*(1-cam)+readerPosition().distanceTo(readAt)*cam;
   const framing=workingDistance+.8*revealLid+Math.sin(Math.PI*draw)*.55+.80*draw*(1-lift);
   pose(at.clone().addScaledVector(viewDir,Math.max(framing,sheetDistance*(1-part(t,.82,1)))),at,38,.012*Math.sin(cam*Math.PI));renderer.shadowMap.needsUpdate=true;
   if(t===1){change('letter');events.page(letter.page,letter.count,letter.text)}
  }else if(mode==='letter'){pose(breath(readerPosition(),.13),breath(readAt,.021,2),38,reduced?0:.003*Math.sin(sec*.52));sheet.position.copy(readAt);sheet.quaternion.copy(readQ)}
  else if(mode==='page'){const t=progress(now,520);pose(breath(readerPosition(),.13),readAt);sheet.quaternion.copy(readQ);sheet.rotateY(-.42*Math.sin(Math.PI*t));if(t>=.5&&!pageSwapped){letter.next();events.page(letter.page,letter.count,letter.text);pageSwapped=true}if(t===1)change('letter')}
  else if(mode==='flight'){
   const t=progress(now,flightMs),travel=clamp((t-.092)/.908,0,1);
   const aside=part(t,0,.19),lower=part(t,.092,.26);
   sheet.position.copy(readAt).add(V(-7.6*aside,-2.74*lower,-.37*aside));
   sheet.quaternion.copy(readQ).slerp(restQ,lower);sheet.rotateZ(.14*aside);
   const shot=journey.shot(travel,camera.aspect),arrival=part(t,0,.092);
   journey.animate(travel,renderer.domElement.height);
   pose(from.clone().lerp(shot.pos,arrival),fromFocus.clone().lerp(shot.aim,arrival),shot.fov,shot.roll);
   optical=focalPoint.copy(fromFocus).lerp(shot.focal,arrival);wideView=shot.panorama;pullBack=shot.pull;angle=shot.angle;
   light(coverAt.clone().lerp(center,part(t,.16,.59)));
   if(t===1){orbitWeight=1;light(center);change('tree')}
  }else if(mode==='tree'){
   if(now-lastInput>1250&&pointers.size===0){choose(-1);orbitWeight=Math.min(1,orbitWeight+dt*1.9)}else orbitWeight=0;
   if(!reduced)angle+=dt*.093*orbitWeight;
   const at=center.clone();if(selected>=0)at.lerp(tree.gifts[selected].getWorldPosition(V()),.065);
   const mix=reduced?1:1-Math.exp(-dt*10);
   pose(orbit(),focus.clone().lerp(at,mix),41);journey.select(selected>=0?tree.gifts[selected]:null);
  }
  else if(mode==='unwrapping'||mode==='returning'){
   const returning=mode==='returning',t=progress(now,returning?740:880),e=ease(t),lid=tree.gifts[openedGift].userData.lid;
   const rise=returning?1-e:part(t,.23,.95);lid.position.y=.21+.31*rise;lid.rotation.z=-.33*rise;
   if(returning)pose(curve.getPointAt(1-e),lookCurve.getPointAt(1-e),37+4*e);
   else pose(curve.getPointAt(e),lookCurve.getPointAt(e),41-4*e);
   if(t===1){if(returning){openedGift=-1;change('tree')}else{change('gift');events.gift(openedGift)}}
  }
  if(mode==='tree')tree.gifts.forEach((box,i)=>{const size=i===selected?1.13:1;box.scale.setScalar(T.MathUtils.lerp(box.scale.x,size,reduced?1:1-Math.exp(-dt*17)))});
  if(!reduced&&(mode==='tree'||mode==='gift'))tree.gifts.forEach((box,i)=>{if(i!==openedGift){box.rotation.z=.023*Math.sin(sec*.87+i*2.1);box.rotation.y=.032*Math.sin(sec*.61+i)}});
  // Preserve the same ink contrast when a narrow frame needs more camera distance.
  if(camera.aspect<.83){const clear=.023*Math.min(1,camera.aspect*1.17);const blend=mode==='flight'?part(progress(now,flightMs),.04,.85):['cover','opening','letter','page'].includes(mode)?0:1;scene.fog.density=clear+(.023-clear)*blend}else scene.fog.density=.023;
  camera.updateMatrixWorld();journey.faceCrown(camera);
  // Camera aim composes the frame. Optical focus follows a separate subject in world space.
  const lens=post.o;
  if(optical){
   // A deeper field on the crossing keeps rooflines, bridge planks and near branches legible.
   const cruiseBlur=8.2-1.25*wideView;
   lens.focusBand=T.MathUtils.lerp(.40+.13*wideView,.47,pullBack);
   lens.ramp=T.MathUtils.lerp(1.01,.92,pullBack);
   lens.maxBlur=T.MathUtils.lerp(cruiseBlur,13.5,pullBack);
   lens.depthWeight=.97;lens.minDepthResponse=T.MathUtils.lerp(.73,1.06,pullBack);
  }else if(['tree','gift','unwrapping','returning'].includes(mode)){
   const close=mode==='tree'?0:1;lens.focusBand=.47-.20*close;lens.ramp=.92;lens.maxBlur=13.5+2*close;lens.depthWeight=.97;lens.minDepthResponse=1.06+.24*close;
  }else{
   lens.focusBand=.54;lens.ramp=.52;lens.maxBlur=10.5;lens.depthWeight=.86;lens.minDepthResponse=.88;
  }
  post.focus.copy(optical||focus);air.tick(reduced?12:sec,height);post.render(sec);
  if(!reduced||!['cover','letter','tree','gift'].includes(mode))refresh()
 }
 function refresh(){if(!frame&&!disposed&&!document.hidden)frame=requestAnimationFrame(render)}
 function resize(){const w=host.clientWidth||1,h=host.clientHeight||1;height=h;camera.aspect=w/h;letter.layout(camera.aspect<.83);camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,1650/w,1050/h));renderer.setSize(w,h,false);post.setSize(w,h);last=-Infinity;refresh()}
 function zoom(s){if(mode==='tree'){lastInput=performance.now();distance=clamp(distance*s,7.2,17);refresh()}}
 function turn(dx,dy=0){if(mode==='tree'){lastInput=performance.now();choose(-1);angle+=dx;pitch=clamp(pitch+dy,-.12,1.12);refresh()}}
 const screen=renderer.domElement,ray=new T.Raycaster(),pointers=new Map();let moved=false,baseline=0;
 function hit(x,y){const b=screen.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),camera);
  const first=ray.intersectObject(tree.root,true).find(h=>!h.object.isSprite);let o=first?.object;while(o){if(Number.isInteger(o.userData.gift))return o.userData.gift;o=o.parent}return -1}
 function choose(i){
  if(i===selected)return;selected=i;screen.style.cursor=i>=0?'pointer':'';
  journey.select(i>=0?tree.gifts[i]:null);
 }
 function nearby(x,y){
  const b=screen.getBoundingClientRect(),radius=clamp(Math.min(b.width,b.height)*.112,32,83);
  const candidates=[];
  for(const [i,box] of tree.gifts.entries()){
   const p=box.getWorldPosition(V()),front=(p.x-center.x)*(camera.position.x-center.x)+(p.z-center.z)*(camera.position.z-center.z);
   if(front<-.04)continue;
   p.project(camera);if(p.z<0||p.z>1)continue;
   const px=b.left+(p.x+1)*b.width/2,py=b.top+(1-p.y)*b.height/2,d=Math.hypot(x-px,y-py);
   if(d<=radius)candidates.push({i,d,px,py});
  }
  candidates.sort((a,b)=>a.d-b.d);
  // A box on the back, or hidden behind a bough from this angle, cannot capture the pointer.
  for(const c of candidates)if(hit(c.px,c.py)===c.i)return c.i;
  return -1;
 }
 const span=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 screen.onpointerdown=e=>{if(!['cover','letter','tree'].includes(mode))return;screen.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});lastInput=performance.now();if(pointers.size===1)moved=false;else{moved=true;baseline=span()}};
 screen.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p){if(mode==='tree'&&e.pointerType==='mouse'){lastInput=performance.now();choose(nearby(e.clientX,e.clientY));refresh()}return}
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.ox,p.y-p.oy)>5)moved=true;
  if(pointers.size===2){const d=span();if(d>1&&baseline>1)zoom(baseline/d);baseline=d}else if(moved){turn(-dx*.0068,dy*.0047);if(mode==='tree'&&e.pointerType==='mouse')choose(nearby(e.clientX,e.clientY))}};
 screen.onpointerup=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(moved){if(mode==='tree'&&!pointers.size){lastInput=performance.now();choose(nearby(e.clientX,e.clientY));refresh()}return}if(mode==='tree'){const direct=hit(e.clientX,e.clientY),i=direct>=0?direct:nearby(e.clientX,e.clientY);if(i>=0)openGift(i)}else advance()};
 screen.onpointerleave=()=>{if(!pointers.size)choose(-1)};
 screen.onpointercancel=e=>{pointers.delete(e.pointerId);choose(-1)};
 screen.addEventListener('wheel',e=>{if(mode==='tree'){e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.0014))}},{passive:false});
 const ro=new ResizeObserver(resize);ro.observe(host);document.addEventListener('visibilitychange',refresh);
 function dispose(){disposed=true;journey.dispose();cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('visibilitychange',refresh);const mats=new Set(),geos=new Set(),maps=new Set();
  scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);if(o.material)for(const m of [].concat(o.material))mats.add(m);if(o.isInstancedMesh)o.dispose()});for(const m of mats){for(const v of Object.values(m))if(v?.isTexture)maps.add(v);m.dispose()}for(const g of geos)g.dispose();for(const t of maps)t.dispose();post.dispose();lights.key.shadow.dispose();renderer.dispose();screen.remove()}
 resize();reset();return {advance,reset,turn,zoom,openGift,leaveGift,dispose};
}

