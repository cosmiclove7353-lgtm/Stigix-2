import {MeshBVH} from 'three-mesh-bvh'
import {GLTFLoader, MeshoptDecoder} from 'three-stdlib'
import {base,catalog} from './render.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {Box3,Vector3,Matrix4,Float32BufferAttribute} from 'three'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder())
const pairs=new Map(),models=new Map()
for(const [key,{parts}] of Object.entries(catalog)){
 for(const {shape,role,size} of parts){
 assert(fs.existsSync('public/textures/garments/'+key+'-'+(shape==='sock'?'red':role)+'.webp'))
 if(!models.has(shape)){
 const {scene}=await loader.parseAsync(Uint8Array.from(fs.readFileSync(base+shape+'.glb')).buffer,'')
 const dim=new Box3().setFromObject(scene,true).getSize(new Vector3())
 assert(dim.distanceTo(new Vector3(...size))<.0001,shape)
 const m=scene.children[0].children[0]
 const g=m.geometry.clone()
 g.setAttribute('position',new Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3))
 for(let i=0;i<g.attributes.position.count;i++)new Vector3().fromBufferAttribute(m.geometry.attributes.position,i).toArray(g.attributes.position.array,i*3)
 g.applyMatrix4(m.matrixWorld)
 g.boundsTree=new MeshBVH(g)
 models.set(shape,g)
 }
 }
 if(parts.length===2)pairs.set(parts.map(p=>p.shape).join('/'),parts)
}
for(const [pair,[a,b]] of pairs){
 const top=models.get(a.shape),bottom=models.get(b.shape)
 const offset=-(a.size[1]+b.size[1])/2+b.worn.tuck
 const hit=top.boundsTree.intersectsGeometry(bottom,new Matrix4().makeTranslation(0,offset,0))
 if(hit)process.exitCode=1
 console.log(pair,hit?'intersection':'clear')
}
console.log(Object.keys(catalog).length,models.size,pairs.size)
