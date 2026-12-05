import * as T from 'three';

// A continuous rolled crease joins the envelope back to its lid. The roll unwinds as the lid opens.
export function makeCrease(env,flap,width,mouth,material){
 const slices=12,radius=.13,baseY=mouth-.015,baseZ=.003;
 const geometry=new T.PlaneGeometry(width,1,1,slices);
 const strip=new T.Mesh(geometry,material);env.add(strip);strip.receiveShadow=true;
 const pos=geometry.attributes.position;
 return angle=>{
  const sweep=Math.PI+angle;
  for(let j=0;j<=slices;j++){
   const a=sweep*j/slices;
   const y=baseY+radius*Math.sin(a),z=baseZ+radius*(1-Math.cos(a));
   for(let i=0;i<2;i++)pos.setXYZ(2*j+i,(i-.5)*width,y,z);
  }
  pos.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
  flap.position.set(0,baseY+radius*Math.sin(sweep),baseZ+radius*(1-Math.cos(sweep)));
  flap.rotation.x=angle;
 };
}

// The stock, cut edges and printed ink share the same continuous bend across the mouth.
export function flexiblePage(stock,ink,w,h){
 stock.geometry.dispose();
 const solid=new T.BoxGeometry(w,h,.034,10,48,1);
 for(const g of solid.groups)g.materialIndex=[1,1,1,1,0,2][g.materialIndex];
 const uv=solid.attributes.uv,pos=solid.attributes.position;
 for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i),pos.getY(i));
 stock.geometry=solid;
 const layers=[stock,ink].map(o=>({geo:o.geometry,original:o.geometry.attributes.position.array.slice()}));
 const half=w/2;
 return (centerY,strength)=>{
  for(const {geo,original} of layers){
   const target=geo.attributes.position;
   for(let i=0;i<target.count;i++){
    const k=i*3,x=original[k],y=original[k+1],z=original[k+2];
    const s=Math.max(0,centerY+.73*y-1.91),arc=s+.54*Math.expm1(-s/.54);
    const bias=x/half,curve=arc*strength;
    target.setXYZ(i,x+curve*.046,y-curve*.28/.73,z+curve*(.85+.09*bias)+Math.min(s,1)*.042*bias*bias*strength);
   }
   target.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  }
 };
}

