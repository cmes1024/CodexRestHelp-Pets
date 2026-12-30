// Bake hemispherical visibility into vertex colour using orthographic depth maps.
// No network, lights or camera baked into the asset.
function ambient(model){
 model.updateMatrixWorld(true);
 const parts=[];let count=0,ni=0;
 model.traverse(o=>{if(o.isMesh){parts.push(o);count+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}});
 const floats=()=>new Float32Array(count),x=floats(),y=floats(),z=floats(),nx=floats(),ny=floats(),nz=floats(),u=floats(),v=floats(),d=floats(),sum=floats(),total=floats(),tri=new Uint32Array(ni),q=V();
 let n=0,k=0;
 for(const o of parts){
  const g=o.geometry,m=new T.Matrix3().getNormalMatrix(o.matrixWorld);
  for(const i of g.index.array)tri[k++]=i+n;
  for(let i=0;i<g.attributes.position.count;i++,n++){
   q.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld);
   x[n]=q.x;y[n]=q.y-2.5;z[n]=q.z;
   q.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(m);
   nx[n]=q.x;ny[n]=q.y;nz[n]=q.z;
  }
 }
 const W=768,S=W/6,buf=new Float32Array(W*W),samples=44;
 for(let f=0;f<samples;f++){
  const b=(f+.5)*2/samples-1,l=sqrt(1-b*b),h=cos(f*2.399963),r=sin(f*2.399963);
  buf.fill(-100);
  for(let i=0;i<count;i++){
   u[i]=W/2+S*(h*x[i]-r*z[i]);v[i]=W/2+S*(l*y[i]-b*(r*x[i]+h*z[i]));d[i]=b*y[i]+l*(r*x[i]+h*z[i])
  }
  for(let j=0;j<ni;j+=3){
   const a=tri[j],e=tri[j+1],c=tri[j+2],ax=u[a],ay=v[a],bx=u[e]-ax,by=v[e]-ay,cx=u[c]-ax,cy=v[c]-ay,det=bx*cy-by*cx;
   if(abs(det)<.0001)continue;
   const x0=Math.ceil(Math.min(ax,u[e],u[c])),x1=Math.max(ax,u[e],u[c]),y0=Math.ceil(Math.min(ay,v[e],v[c])),y1=Math.max(ay,v[e],v[c]);
   for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
    const m=((xx-ax)*cy-(yy-ay)*cx)/det,o=((yy-ay)*bx-(xx-ax)*by)/det;
    if(m<0||o<0||m+o>1)continue;
    const t=yy*W+xx;buf[t]=Math.max(buf[t],d[a]+m*(d[e]-d[a])+o*(d[c]-d[a]))
   }
  }
  for(let i=0;i<count;i++){
   const w=b*ny[i]+l*(r*nx[i]+h*nz[i]);
   if(w<=0)continue;
   total[i]+=w;
   if(buf[Math.round(v[i])*W+Math.round(u[i])]-d[i]<.008+.006/w)sum[i]+=w
  }
 }
 n=0;
 for(const o of parts){
  const g=o.geometry,colors=[];
  for(let j=0;j<g.attributes.position.count;j++,n++){
   const a=.21+.79*pow(sum[n]/(total[n]||1),1.25);colors.push(a,a*.99,a*.98)
  }
  if(o.material.isMeshStandardMaterial){g.setAttribute('color',new T.Float32BufferAttribute(colors,3));o.material.vertexColors=true}
 }
}
ambient(root);
// Batch static details by material, preserving separate head, boots, hands and bag.
function batch(parent) {
 const sets=new Map();
 for(const o of [...parent.children]){
  if(o.isGroup){batch(o);continue}
  const a=sets.get(o.material)||[];a.push(o);sets.set(o.material,a)
 }
 for(const [m,objects] of sets){
  if(objects.length<2)continue;
  const g=new T.BufferGeometry(),idx=[],attrs={};
  let n=0;
  for(const o of objects){
   o.updateMatrix();const part=o.geometry;part.applyMatrix4(o.matrix);
   for(const [name,attr] of Object.entries(part.attributes)){
    const data=attrs[name]??={size:attr.itemSize,values:[]};
    for(const value of attr.array)data.values.push(value)
   }
   for(const i of part.index.array)idx.push(i+n);
   n+=part.attributes.position.count;
   parent.remove(o)
  }
  for(const [name,data] of Object.entries(attrs))g.setAttribute(name,new T.Float32BufferAttribute(data.values,data.size));
  g.setIndex(idx);mesh(parent,g,m)
 }
}
batch(root);
