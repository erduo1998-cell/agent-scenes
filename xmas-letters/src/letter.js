import {text} from './language.js';
import {flexiblePage} from './paper-fold.js';
import * as T from 'three';
import {rect,stroke,place,group} from './craft.js';

const W=5.8,H=5.30,PX=1050,PY=960;
const serif='"Songti SC","STSong","Noto Serif CJK SC",serif';
export function makeLetter(K,parent,data){
 const sheet=group(parent),stock=K.card(rect(-W/2,-H/2,W,H),P=>{P.fill('#fbefd2');P.draw(g=>{
  for(let i=0;i<2;i++){let x=W/2-.10-i*.052,y=H/2-.10-i*.052;stroke(g,[[-x,-y],[x,-y],[x,y],[-x,y],[-x,-y]],i?'#d3be92':'#a39468',i?.008:.014)}
 })},{pxPerUnit:147,edgeWidth:.020,thickness:.034,contact:{amount:0,height:0}});
 sheet.add(stock);
 const c=document.createElement('canvas');c.width=PX;c.height=PY;const g=c.getContext('2d');
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const ink=new T.Mesh(new T.PlaneGeometry(W,H,10,48),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 place(sheet,ink,0,0,.026);
 const bend=flexiblePage(stock,ink,W,H);
 const left=83,width=PX-left*2;
 let narrow=null,fontSize,lineStep,pages=[],index=0;
 function layout(small){
  if(narrow===small)return;narrow=small;fontSize=small?50:36;lineStep=small?64:52;const maxLines=small?8:10;
  g.font=fontSize+'px '+serif;const lines=[];
  for(const paragraph of data.body.replace(/\r\n?/g,'\n').split('\n')){
   let line='';
   // Keep Latin words together while permitting CJK text to wrap between characters.
   const runs=paragraph.match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-zÀ-ÿ0-9]+)*|./gu)||[];
   for(const run of runs){
    if(line&&g.measureText(line+run).width>width){lines.push(line.trimEnd());line=''}
    if(!line&&run===' ')continue;
    if(g.measureText(run).width<=width){line+=run;continue}
    for(const char of run){
     if(line&&g.measureText(line+char).width>width){lines.push(line);line=''}
     line+=char;
    }
   }
   lines.push(line);
  }
  pages=[];for(let i=0;i<lines.length;i+=maxLines)pages.push(lines.slice(i,i+maxLines));
  index=Math.min(index,pages.length-1);print();
 }
 function print(){
  g.clearRect(0,0,PX,PY);g.textAlign='center';g.textBaseline='alphabetic';
  g.fillStyle='#9a4738';g.font='italic 39px Georgia';g.fillText('Christmas Post',PX/2,100);
  g.strokeStyle='#ae9264';g.lineWidth=1;for(const s of [-1,1]){g.beginPath();g.moveTo(PX/2+s*149,88);g.lineTo(PX/2+s*242,88);g.stroke()}
  g.textAlign='left';g.fillStyle='#294d43';g.font='bold 48px '+serif;g.fillText(index?text(data.locale,'continued'):text(data.locale,'dear',data.recipient),left,210,width);
  g.font=fontSize+'px '+serif;g.fillStyle='#2b403b';pages[index].forEach((line,i)=>g.fillText(line,left,290+i*lineStep,width));
  g.textAlign='right';g.font='36px '+serif;g.fillStyle='#963c34';if(index===pages.length-1)g.fillText(text(data.locale,'signed',data.sender),PX-left,815,width);
  g.textAlign='center';g.font='22px Georgia';g.fillStyle='#806e56';g.fillText(pages.length>1?(index+1)+' / '+pages.length:'✧',PX/2,887);tex.needsUpdate=true;
 }
 layout(false);return {sheet,bend,layout,reset(){index=0;print()},next(){if(index+1>=pages.length)return false;index++;print();return true},hasNext(){return index+1<pages.length},get page(){return index+1},get count(){return pages.length},get text(){return pages[index].join('\n')}};
}

