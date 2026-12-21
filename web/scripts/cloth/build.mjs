import fs from 'node:fs'
import {read, catalog, base} from './render.mjs'
import {Vector3} from 'three'
const {sin,cos,abs,exp,PI}=Math
function step(a,b,x){
 const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
const bump=(x,w)=>exp(-(x*x)/(w*w))
const mix=(a,b,t)=>a+(b-a)*t
// Target length and underarm half-width of the sewn pattern, metres.
const blocks={
 'baseball-jersey':[.716,.154],'baseball-jersey-wide':[.716,.136],
 'crew-tee':[.665,.142],'raglan-tee':[.682,.145],'mandarin-tee':[.68,.142],
 polo:[.693,.142],sleeveless:[.703,.148],'wind-jacket-short':[.705,.126],
 'zip-jacket':[.724,.134],pullover:[.701,.128],hoody:[.874,.132],'wind-jacket':[.712,.12]
}
function drape(shape,[x,y,z],h){
 const t=.5-y/h,a=abs(x),side=Math.sign(x)
 if(shape==='cap')return [x*1.09,y-.009*step(.06,.14,z)*(1-bump(x,.058)),z]
 if(shape==='sock')return [x+.004*sin(15*y)*step(.01,.08,y),y,z*(1+.025*sin(510*y)*step(.09,.13,y))]
 if(['pant','baseball-pant','skirt'].includes(shape)){
 const skirt=shape==='skirt',ball=shape==='baseball-pant'
 const length=skirt?.386:ball?1.045:1.018
 const down=t*length,hip=step(.04,.19,down),knee=bump(t-.61,.085)
 const sx=mix(skirt?1.29:ball?1.08:1.13,skirt?1.62+.19*t:1.31,hip)
 const fold=hip*(.004*sin(108*x+4*t)+.004*knee*sin(89*t+29*x)+.002*sin(173*x-8*t))
 return [x*sx+side*fold*.45,(.5-t)*length,z*(mix(skirt?.93:ball?.92:1.08,skirt?1:1.35,hip)+fold/.09)]
 }
 const [length,flank]=blocks[shape],long=['zip-jacket','pullover','hoody','wind-jacket'].includes(shape)
 const vest=shape==='sleeveless',hood=shape==='hoody',jacket=long||shape==='wind-jacket-short'
 const d=hood?(t-.205)/.795:t
 const shoulder=step(.025,.22,d),neck=step(.08,.17,a),chest=bump(d-.32,.19)
 const ease=(jacket?.216:vest?.195+.014*step(.72,.99,d):.198)+.008*chest-.008*bump(d-.73,.15)
 const torso=mix(1.01,ease/flank,Math.max(shoulder,neck*.82))
 const arm=step(flank-.012,flank+.043,a)
 let width=a*torso
 if(!vest){
 const reach=long?1.26:shape.startsWith('baseball')||shape==='wind-jacket-short'?1.04:.91
 width=mix(width,ease+(a-flank)*reach,arm)
 if(long)width+=.042*arm*step(.33,.85,d)
 }
 // Lift the shoulder saddle and round the sleeve crown. Preserve the open neck edge.
 const lift=(jacket?.016:.019)*bump(d-.22,.19)*step(.018,.16,d)
 const drop=long||vest?0:.012*arm*step(.26,.48,d)+.022*bump(a-.176,.042)*bump(d-.44,.09)
 const waist=bump(d-.862,.104),axilla=bump(d-.46,.123)
 const gather=sin(73*d+27*x+2*sin(24*x+7*d))+.45*sin(123*d-33*x)
 const folds=(.0055*waist*gather*step(.025,.1,a)+.005*axilla*sin(62*d-52*a+side)+.003*sin(91*x+6*d+sin(15*d))*step(.22,.51,d))*(.28+.72*step(.02,.125,a))
 const seam=.0015*bump(d-.973,.006)-.001*bump(d-.966,.005)
 const depth=(jacket?1.22:1.07)+.075*chest
 return [side*(width+step(.1,.15,a)*(.55*folds+seam)),(.5-t)*length+lift-drop+.003*sin(22*x)*step(.65,.96,d),z*(depth+(folds+seam)/.095)+(vest?.023*step(.55,.94,d):0)]
}
// Four pattern pieces. Join front and back along the inseam below the fork,
// left and right along the rise above it. UV islands follow each drawn outline.
function shorts(j,shape){
 const [length,hem,band,edge]={
 short:[.427,.232,.14,.09],'training-short':[.449,.226,.1,.11],'basketball-short':[.534,.24,.08,.13]
 }[shape]
 const p=[],uv=[],cloth=[],color=[],outer=[],inner=[],cols=52,rows=80
 for(const face of [1,-1])for(const side of [1,-1]){

 for(let r=-2;r<=rows+2;r++)for(let i=0;i<=cols;i++){
 const turn=Math.max(-r,r-rows,0),t=(r<0||r>rows?Math.min(1,Math.max(0,r/rows))+(r<0?1:-1)*(turn-1)*.023:r/rows),u=i/cols,down=t*length,fork=length>.5?.425:.5
 const split=step(.12,fork,t),leg=step(fork,1,t),flare=step(.046,.39,t)
 const half=mix(.174,hem-.014,flare)+.012*leg
 const gap=.014*leg
 const arc=mix(sin(PI*u/2),.5-.5*cos(PI*u),split)
 const x=mix(gap,half,arc),v=side*x
 const lower=sin(PI*u)**.81
 const depth=mix(.083,.093,flare)-.012*leg
 const gather=step(band*.86,band+.06,t)
 const bias=t-.53-.06*side+.54*x-.82*x*x
 const pleat=sin(113*v+2*sin(t*6+v*23)+7*t)+.46*sin(207*v+3*t)
 const folds=gather*(.0021*pleat*(1-.7*leg)
 +.0045*sin(46*bias)*bump(bias,.093)*bump(x-.07,.084)
 +.0025*sin(263*v+6*t)*bump(t-band,.112)
 +.002*sin(67*v-4*t)*bump(t-.76,.24))
 const stitch=bump(t-.9625,.009)+bump(t-band,.009)+bump(t-.025,.009)
 const radial=folds+.0016*stitch-.0015*bump(u-.96,.016)
 const z=face*(depth+radial)*mix(cos(PI*u/2),lower,split)
 const y=(.5-t)*length+.005*leg*(1-arc)+.002*sin(32*v)*leg
 p.push([side*(x+radial*arc*.44-(turn?.0016:0)*(r<0?arc:2*arc-1)),y,z*(turn?.979:1)])
 const border=mix(edge,.023,step(band,.92,t))
 const inset=.022*step(.395,.49,t)
 uv.push([(face===1?.25:.75)+face*side*.5*mix(inset,.5-border,u),.008+.963*t])
 cloth.push([.5+side*u*.33,.012+down])
 color.push(1-.13*stitch-.14*bump(u,.035)-.085*bump(1-u,.02))
 if(i&&r>-2){
 const d=p.length-1,b=d-cols-1
 const tri=[b-1,d-1,d,b-1,d,b]
 outer.push(...(side===face?tri:tri.reverse()))
 }
 }
 }
 inner.push(...outer.slice().reverse())
 const data=[Buffer.alloc(p.length*8),...Array.from({length:6},()=>Buffer.alloc(p.length*4)),Buffer.from(new Uint16Array(outer).buffer),Buffer.from(new Uint16Array(inner).buffer)]
 let off=0
 data.forEach((buf,i)=>{
 Object.assign(j.bufferViews[i],{byteOffset:off,byteLength:buf.length})
 j.accessors[i].count=i<7?p.length:buf.length/2
 off+=buf.length
 })
 j.buffers[0].byteLength=off
 for(let i=0;i<p.length;i++){
 for(let k=0;k<2;k++){
 data[3+k].writeUInt16LE(Math.round((k?cloth:uv)[i][0]*65535),4*i)
 data[3+k].writeUInt16LE(Math.round((k?cloth:uv)[i][1]*65535),4*i+2)
 data[5+k].fill(Math.round(color[i]*(k?146:255)),4*i,4*i+3)
 data[5+k][4*i+3]=255
 }
 }
 return {p,bin:Buffer.concat(data)}
}
function exportCut(shape,source,dest){
 const {b,j,p:original}=read(source+shape+'.glb')
 const h=j.nodes[0].scale[0]*2
 const {p,bin}=shape.endsWith('short')&&!shape.startsWith('wind')?shorts(j,shape):{
 p:original.map(pt=>drape(shape,pt,h)),bin:b.subarray(28+b.readUInt32LE(12))}
 const min=[0,1,2].map(k=>Math.min(...p.map(v=>v[k])))
 const max=min.map((_,k)=>Math.max(...p.map(v=>v[k])))
 const size=max.map((x,k)=>x-min[k]),scale=Math.max(...size)/2
 j.nodes[0].scale=[scale,scale,scale]
 const points=p.map((v,i)=>{
 const xyz=v.map((x,k)=>Math.round((x-(min[k]+max[k])/2)/scale*32767))
 xyz.forEach((x,k)=>bin.writeInt16LE(x,8*i+2*k))
 return new Vector3(...xyz)
 })
 j.accessors[0].max=size.map(x=>Math.round(x/2/scale*32767))
 j.accessors[0].min=j.accessors[0].max.map(x=>-x)
 for(const prim of j.meshes[0].primitives){
 const idx=j.bufferViews[prim.indices],offset=j.bufferViews[prim.attributes.NORMAL].byteOffset
 const normals=points.map(()=>new Vector3())
 for(let i=idx.byteOffset;i<idx.byteOffset+idx.byteLength;i+=6){
 const a=bin.readUInt16LE(i),b=bin.readUInt16LE(i+2),c=bin.readUInt16LE(i+4)
 const n=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
 for(const k of [a,b,c])normals[k].add(n)
 }
 normals.forEach((v,i)=>{
 if(v.lengthSq())v.normalize().toArray().forEach((x,k)=>bin.writeInt8(Math.round(127*x),offset+4*i+k))
 })
 }
 const json=Buffer.from(JSON.stringify(j)),len=Math.ceil(json.length/4)*4
 const out=Buffer.alloc(28+len+bin.length,32)
 b.copy(out,0,0,20)
 out.writeUInt32LE(out.length,8);out.writeUInt32LE(len,12);json.copy(out,20)
 out.writeUInt32LE(bin.length,20+len);out.write('BIN\0',24+len);bin.copy(out,28+len)
 fs.writeFileSync(dest+shape+'.glb',out)
 return size.map(x=>+x.toFixed(5))
}
const [source,dest=base]=process.argv.slice(2)
if(!source||source===dest)throw Error('Provide original pattern GLB directory with trailing slash')
fs.mkdirSync(dest,{recursive:true})
const sizes={}
for(const {parts} of Object.values(catalog))for(const part of parts){
 part.size=sizes[part.shape]??=exportCut(part.shape,source,dest)
 if(part.worn)part.worn={tuck:.048}
}
if(dest===base)fs.writeFileSync('src/data/garment-models.json',JSON.stringify(catalog,null,1)+'\n')
