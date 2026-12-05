import * as T from 'three';

const fract=x=>x-Math.floor(x);
const random=(i,seed)=>fract(Math.sin(i*127.1+seed*311.7)*43758.5453);

// Each mote keeps its birth position, velocity and lifetime. Scrubbing or replaying yields the same sky.
export function makeStardust(scene,count,seed,color){
 const geometry=new T.BufferGeometry(),xyz=new Float32Array(count*3),alpha=new Float32Array(count),diameter=new Float32Array(count),glint=new Float32Array(count);
 const seeds=Array.from({length:count},(_,i)=>{
  const rand=n=>random(i+1,seed+n);
  glint[i]=rand(9)>.88?1:0;
  diameter[i]=glint[i] ? .115+.055*rand(6) : .023+.078*rand(6)**1.7;
  return {phase:rand(1),life:.056+.081*rand(2),angle:rand(3)*Math.PI*2,drift:.14+.88*Math.pow(rand(4),1.6),curl:(rand(8)-.5)*2.4,rise:rand(5)-.38,twinkle:rand(7)};
 });
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('brightness',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('glint',new T.BufferAttribute(glint,1));
 geometry.setAttribute('diameter',new T.BufferAttribute(diameter,1));
 const material=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{tint:{value:new T.Color(color)},viewport:{value:900}},
  vertexShader:`attribute float brightness,diameter,glint;uniform float viewport;varying float intensity,facet;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(diameter*viewport*.5*projectionMatrix[1][1]/max(.5,-mv.z),1.4,33.);intensity=brightness;facet=glint;}`,
  fragmentShader:`uniform vec3 tint;varying float intensity,facet;
  void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);float soft=max(0.,exp(-4.9*r)-.018);
  float crossLight=exp(-19.*min(abs(p.x),abs(p.y)))*pow(max(0.,1.-sqrt(r)),1.15);
  float a=(soft+facet*.66*crossLight)*intensity;if(a<.032)discard;
  gl_FragColor=vec4(mix(tint,vec3(1.5,1.26,.81),.32*exp(-12.*r)),min(.94,a));}`});
 const points=new T.Points(geometry,material);points.frustumCulled=false;scene.add(points);
 const bend=new T.Vector3(),dir=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(),worldUp=new T.Vector3(0,1,0);
 return (t,start,stop,sample,viewport)=>{
  points.visible=t>start&&t<stop+.14;if(!points.visible)return;
  material.uniforms.viewport.value=viewport;
  for(let i=0;i<count;i++){
   const s=seeds[i],age=fract((t-start)/s.life+s.phase),birth=t-age*s.life;
   if(birth<start||birth>stop){alpha[i]=0;continue}
   const t0=Math.max(start,birth-.0035),t1=Math.min(stop,birth+.0035);
   const p=sample(birth),before=sample(t0),after=sample(t1);
   dir.subVectors(after,before);const speed=dir.length()/Math.max(.0001,t1-t0);dir.normalize();
   side.crossVectors(dir,worldUp);if(side.lengthSq()<.0001)side.set(1,0,0);else side.normalize();
   up.crossVectors(side,dir).normalize();
   const energy=Math.min(1,speed/60),spread=(.018+age*(.52+.62*energy))*s.drift;
   const twist=s.angle+s.curl*age*(2-age);
   // At a bend the motes carry on in their original direction before the fine dust fans out.
   bend.copy(p).multiplyScalar(2).sub(before).sub(after).multiplyScalar(40);
   bend.clampLength(0,.50);
   p.addScaledVector(dir,Math.min(.90,speed*s.life*.14)*(1-Math.exp(-3*age)));
   p.addScaledVector(bend,age*age).addScaledVector(side,Math.cos(twist)*spread).addScaledVector(up,Math.sin(twist)*spread);
   p.y+=age*s.rise*.29-.22*age*age;
   p.toArray(xyz,i*3);
   const wink=glint[i] ? .36+.84*Math.max(0,Math.sin(age*8+s.twinkle*11))**3 : .77+.16*Math.sin(age*5+s.twinkle*11);
   alpha[i]=(1-age)**1.32*wink*(.75+.34*energy);

  }
  geometry.attributes.position.needsUpdate=geometry.attributes.brightness.needsUpdate=true;
 };
}

// White light is composited after the paper lens. There is no sampled colour texture
// in this highlight, even when the phone magnifies it to fill the viewport.
export function crownLight(host){
 const layer=document.createElement('div'),wash=document.createElement('i'),dust=document.createElement('i');
 layer.className='crown-flare';layer.setAttribute('aria-hidden','true');layer.hidden=true;
 wash.className='crown-wash';dust.className='crown-specks';layer.append(wash,dust);host.append(layer);
 for(let i=0;i<28;i++){
  const mote=document.createElement('b'),radius=13+33*Math.sqrt(random(i,49)),angle=random(i,32)*Math.PI*2;
  mote.style.left=(50+radius*Math.cos(angle))+'%';mote.style.top=(50+radius*Math.sin(angle))+'%';
  mote.style.opacity=String(.28+.48*random(i,43));dust.append(mote);
 }
 const projected=new T.Vector3(),view=new T.Vector3();
 let diameter=0,brightness=0,age=0;
 function set(size,opacity,progress=0){
  diameter=size;brightness=opacity;age=progress;
  if(brightness<=.002)layer.hidden=true;
 }
 function draw(anchor,camera){
  if(brightness<=.002)return;
  view.copy(anchor).applyMatrix4(camera.matrixWorldInverse);
  if(view.z>=-camera.near){layer.hidden=true;return}
  projected.copy(anchor).project(camera);
  const pixels=diameter*host.clientHeight*camera.projectionMatrix.elements[5]/(-2*view.z);
  layer.style.left=((projected.x+1)*50)+'%';layer.style.top=((1-projected.y)*50)+'%';
  layer.style.width=pixels+'px';layer.style.height=pixels+'px';
  layer.style.opacity=String(brightness);
  dust.style.transform='scale('+(.26+.86*age*(2-age))+')';
  layer.hidden=false;
 }
 return {set,draw,dispose:()=>layer.remove()};
}
