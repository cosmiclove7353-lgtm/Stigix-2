import {load,render,report,catalog} from './render.mjs'
import sharp from 'sharp'
const seen=new Set()
export const keys=Object.keys(catalog).filter(k=>catalog[k].parts.some(p=>!seen.has(p.shape))&&catalog[k].parts.forEach(p=>seen.add(p.shape))===undefined)
console.log(keys)
const layers=[]
for(const [i,key] of keys.entries()){
 const parts=load(key,process.argv[2])
 for(const [a,input] of [await sharp('public/images/products/'+key+'-front.webp').resize(150,150,{fit:'contain'}).png().toBuffer(),await render(parts,0,150),await render(parts,1.57,150)].entries())layers.push({input,left:i%3*450+a*150,top:Math.floor(i/3)*150})
}
await sharp({create:{width:1350,height:Math.ceil(keys.length/3)*150,channels:3,background:'white'}}).composite(layers).png().toFile(report+'audit.png')
