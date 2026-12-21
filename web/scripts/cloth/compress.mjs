import {MeshoptEncoder} from 'meshoptimizer'
import {GLTFLoader,MeshoptDecoder} from 'three-stdlib'
import {base,read} from './render.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await MeshoptEncoder.ready
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder())
const ext='EXT_meshopt_compression'
for(const name of fs.readdirSync(base).filter(f=>f.endsWith('.glb'))){
 const file=base+name
 const {b,j}=read(file)
 assert(!j.extensionsUsed.includes(ext))
 const bin=b.subarray(28+b.readUInt32LE(12)),chunks=[]
 let offset=0
 for(const v of j.bufferViews){
 const mode=v.target===34963?'TRIANGLES':'ATTRIBUTES'
 const byteStride=v.byteStride??2,count=v.byteLength/byteStride
 const bytes=MeshoptEncoder.encodeGltfBuffer(bin.subarray(v.byteOffset,v.byteOffset+v.byteLength),count,byteStride,mode,0)
 v.buffer=1
 v.extensions={[ext]:{buffer:0,byteOffset:offset,byteLength:bytes.length,byteStride,count,mode}}
 const aligned=Buffer.alloc(Math.ceil(bytes.length/4)*4)
 aligned.set(bytes)
 chunks.push(aligned)
 offset+=aligned.length
 }
 j.extensionsUsed.push(ext)
 j.extensionsRequired.push(ext)
 j.buffers=[{byteLength:offset},{byteLength:bin.length,extensions:{[ext]:{fallback:true}}}]
 const json=Buffer.from(JSON.stringify(j)),len=Math.ceil(json.length/4)*4
 const out=Buffer.alloc(28+len+offset,32)
 b.copy(out,0,0,20)
 out.writeUInt32LE(out.length,8);out.writeUInt32LE(len,12);json.copy(out,20)
 out.writeUInt32LE(offset,20+len);out.write('BIN\0',24+len);Buffer.concat(chunks).copy(out,28+len)
 const [before,after]=await Promise.all([b,out].map(buf=>loader.parseAsync(Uint8Array.from(buf).buffer,'')))
 for(const [i,m] of before.scene.children[0].children.entries()){
 const g=after.scene.children[0].children[i].geometry
 assert.equal(m.geometry.index.count,g.index.count)
 for(const key of Object.keys(g.attributes)){
 const attr=g.attributes[key],src=m.geometry.attributes[key]
 assert.deepEqual(attr.array,src.array)
 }
 }
 fs.writeFileSync(file,out)
 console.log(name,out.length)
}
