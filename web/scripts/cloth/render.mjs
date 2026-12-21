import fs from 'node:fs'
import sharp from 'sharp'
export const catalog=JSON.parse(fs.readFileSync('src/data/garment-models.json'))
export function read(file){
 const b=fs.readFileSync(file),len=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,len+20))
 if(j.extensionsUsed.includes('EXT_meshopt_compression'))throw Error('Use the original quantized GLBs for pattern operations, before compression')
 function attr(id){
 const a=j.accessors[id],v=j.bufferViews[a.bufferView],Type=({5122:Int16Array,5120:Int8Array,5123:Uint16Array,5121:Uint8Array})[a.componentType]
 const data=new Type(b.buffer, b.byteOffset+28+len+v.byteOffset,v.byteLength/Type.BYTES_PER_ELEMENT)
 const stride=data.length/a.count
 return i=>data.subarray(i*stride,i*stride+stride)
 }
 const s=j.nodes[0].scale[0],p=Array.from({length:j.accessors[0].count},(_,i)=>Array.from(attr(0)(i).slice(0,3),x=>x*s/32767))
 return {b,j,attr,p}
}
export async function render(parts,angle,n=250){
 const pixels=Buffer.alloc(n*n*3,177),depth=new Float32Array(n*n).fill(-10)
 const c=Math.cos(angle),s=Math.sin(angle)
 let lo=10,hi=-10,w=0
 for(const {p,y} of parts)for(const [x,h,z] of p){lo=Math.min(lo,h+y);hi=Math.max(hi,h+y);w=Math.max(w,Math.hypot(x,z))}
 const k=n*.91/Math.max(hi-lo,w*2)
 for(const {p,y,attr,j,art} of parts){
 const {data,info:{width,height}}=await sharp(art).removeAlpha().raw().toBuffer({resolveWithObject:true})
 for(const prim of j.meshes[0].primitives){
 const {NORMAL,TEXCOORD_0,COLOR_0}=prim.attributes,uv=attr(TEXCOORD_0),normal=attr(NORMAL),ao=attr(COLOR_0),idx=attr(prim.indices)
 const pts=p.map(([x,h,z],i)=>{
 const [a,b,d]=normal(i),l=(a*c-d*s)*-.54+b*.63+(d*c+a*s)*.56
 return [n/2+k*(x*c-z*s),n/2-k*(h+y-(lo+hi)/2-.1*(z*c+x*s)),z*c+x*s+.1*(h+y),uv(i)[0]/65536*width,uv(i)[1]/65536*height, (.55+.62*Math.max(0,l/127))*Math.sqrt(ao(i)[0]/255)]
 })
 for(let i=0;i<j.accessors[prim.indices].count;i+=3){
 const A=pts[idx(i)[0]],B=pts[idx(i+1)[0]],C=pts[idx(i+2)[0]],dx=B[0]-A[0],dy=B[1]-A[1],ex=C[0]-A[0],ey=C[1]-A[1],det=dx*ey-dy*ex
 if(det>=0)continue
 for(let r=Math.ceil(Math.min(A[1],B[1],C[1]));r<=Math.max(A[1],B[1],C[1]);r++)
 for(let q=Math.ceil(Math.min(A[0],B[0],C[0]));q<=Math.max(A[0],B[0],C[0]);q++){
 const u=((q-A[0])*ey-(r-A[1])*ex)/det,v=((r-A[1])*dx-(q-A[0])*dy)/det
 if(u<0||v<0||u+v>1)continue
 const f=t=>A[t]*(1-u-v)+B[t]*u+C[t]*v,o=r*n+q
 if(f(2)<=depth[o])continue
 depth[o]=f(2)
 const ii=(Math.floor(f(4))*width+Math.floor(f(3)))*3
 for(let t=0;t<3;t++)pixels[o*3+t]=Math.min(255,(prim.material?190:data[ii+t])*f(5))
 }
 }
 }
 }
 return sharp(pixels,{raw:{width:n,height:n,channels:3}}).png().toBuffer()
}
export const base='public/models/garments/',report='../docs/garment-review/'
export function load(key,dir=base){
 let y=0
 return catalog[key].parts.map(({shape,role})=>{
 const m=read(dir+shape+'.glb'),h=Math.max(...m.p.map(p=>p[1]))
 const part={...m,y:y-h,art:'public/textures/garments/'+key+'-'+(shape==='sock'?'red':role)+'.webp'}
 y+=Math.min(...m.p.map(p=>p[1]))-h+.048
 return part
 })
}
