import * as T from 'three';
import {TAU,group,place,poly,stroke} from './craft.js';

function generator(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
export function winterAir(K,scene){
 const random=generator(25431);
 const sky=document.createElement('canvas');sky.width=1536;sky.height=768;const g=sky.getContext('2d');
 const ramp=g.createLinearGradient(0,0,0,768);
 for(const [stop,color] of [[0,'#192c4a'],[.30,'#263b61'],[.405,'#445c7a'],[.465,'#75839a'],[.49,'#b7a6a4'],[.51,'#cab7a9'],[.57,'#b2bec5'],[1,'#879ba1']])ramp.addColorStop(stop,color);
 g.fillStyle=ramp;g.fillRect(0,0,1536,768);
 for(let i=0;i<23000;i++){g.fillStyle=random()<.5?'rgba(230,224,205,.035)':'rgba(29,54,68,.035)';g.fillRect(random()*1536,random()*768,1+random()*3,1)}
 for(let i=0;i<340;i++){let x=random()*1536,y=190+random()*172,a=.16+.50*random();g.fillStyle='rgba(255,240,202,'+a+')';g.fillRect(x,y,random()*1.25+.5,1.1)}
 // Paper moon, with a softly printed halo, on the east side of the valley.
 const moonX=1062,moonY=329,halo=g.createRadialGradient(moonX,moonY,1,moonX,moonY,30);
 halo.addColorStop(0,'rgba(255,225,159,.32)');halo.addColorStop(1,'rgba(255,225,159,0)');g.fillStyle=halo;g.fillRect(moonX-31,moonY-31,62,62);g.fillStyle='#f3dfad';g.beginPath();g.arc(moonX,moonY,5.2,0,TAU);g.fill();
 const skyTex=new T.CanvasTexture(sky);skyTex.colorSpace=T.SRGBColorSpace;const dome=new T.Mesh(new T.SphereGeometry(85,48,28),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}));place(scene,dome,0,0,-16);dome.renderOrder=-20;
 const ridges=group(scene,0,-.5,-16);
 for(let k=0;k<3;k++){
  const tones=[['#8b9ea8','#e1ddd1','#9eacb1'],['#82959a','#d9d9cf','#9eaeaf'],['#69868a','#c7cfc5','#849d9b']][k],w=17;
  let tops=[];for(let i=0;i<=20;i++){let x=-w/2+w*i/20,h=2.3+(1-k*.18)*(2.8*Math.exp(-((x+2.7)**2)/4)+3.5*Math.exp(-((x-1.35)**2)/5))+.20*Math.sin(i*2.1+k);tops.push([x,h])}
  let painted=K.card([[-w/2,-2],[w/2,-2],...tops.slice().reverse()],P=>{P.fill(tones[0]);P.draw(ctx=>{
   poly(ctx,[...tops,...tops.slice().reverse().map(([x,y],i)=>[x,y-.31-.23*Math.sin(i*4)])],tones[1]);
   for(let i=1;i<tops.length-1;i++){let [x,y]=tops[i];if(i%3===0)poly(ctx,[[x,y-.13],[x-.7,y-1],[x-1.2,y-2.1],[x-.18,y-.62]],tones[2]);for(let j=0;j<3;j++)stroke(ctx,[[x+j*.09,y-.33],[x-.45+j*.09,y-.94],[x-.72+j*.08,y-1.18]],tones[2],.026)}
  })},{effects:0,pxPerUnit:32,thickness:.07});
  const radius=40-k*5,n=Math.ceil(radius*TAU/(w-2.4));
  for(let i=0;i<n;i++){let a=i*TAU/n+.18*k;let o=painted.clone();place(ridges,o,Math.sin(a)*radius,(2-k)*.6-.18*Math.sin(i*2),Math.cos(a)*radius);o.rotation.y=a+Math.PI;o.scale.y=.47+.54*(.5+.5*Math.sin(i*1.63+k))}
 }
 const N=2650,verts=new Float32Array(N*3),traits=new Float32Array(N*3);
 for(let i=0;i<N;i++){verts.set([(random()-.5)*46,random()*16,(random()-.5)*49-9],i*3);traits.set([random(),random(),random()],i*3)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('traits',new T.BufferAttribute(traits,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},scale:{value:750}},vertexShader:`
 attribute vec3 traits;uniform float time,scale;varying float alpha,turn;
 void main(){vec3 p=position;p.y=mod(position.y-time*(.48+.8*traits.x),16.)-.1;p.x+=.65*sin(time*.65+traits.y*40.+p.y*.21)+.22*sin(time*.28+position.z);p.z+=.23*cos(time*.51+traits.y*34.);
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(scale*(.025+.049*traits.z)/max(.4,-mv.z),1.05,12.);
 alpha=(.48+.48*traits.z)*smoothstep(.20,2.0,-mv.z)*smoothstep(-.09,.42,p.y);turn=traits.y*7.+time*.58;}`,fragmentShader:`
 varying float alpha,turn;void main(){vec2 pt=gl_PointCoord-.5;float c=cos(turn),s=sin(turn);vec2 p=mat2(c,-s,s,c)*pt;float d=abs(p.x)*.88+abs(p.y)*1.48;float a=1.-smoothstep(.29,.54,d);if(a<.02)discard;gl_FragColor=vec4(.97,.955,.88,a*alpha);
 #include <colorspace_fragment>
 }`});
 const snow=new T.Points(geo,mat);snow.frustumCulled=false;snow.renderOrder=5;scene.add(snow);
 return {tick(t,height){mat.uniforms.time.value=t;mat.uniforms.scale.value=height}};
}

