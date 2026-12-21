import fs from 'node:fs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {report,catalog} from './render.mjs'
fs.mkdirSync('tmp/cloth',{recursive:true})
let rows=''
const tiles=[]
for(const [key,{parts}] of Object.entries(catalog)){
 const file=report+key+'.webp'
 const {width,height}=await sharp(file).metadata()
 assert.equal(width,4*height)
 for(let i=0;i<4;i++){
 const {channels}=await sharp(await sharp(file).extract({left:i*height,top:0,width:height,height}).resize(100).png().toBuffer()).stats()
 assert(channels.some(c=>c.stdev>3),key)
 }
 const source='../../web/public/images/products/'+key+'-front.webp'
 assert(fs.existsSync(report+source))
 rows+='<article><h3>'+key+' &nbsp; / &nbsp; '+parts.map(p=>p.shape+(p.back?'':' (rear artwork unavailable)')).join(' + ')+'</h3><div><img loading="lazy" src="'+source+'"><a href="'+key+'.webp"><img loading="lazy" src="'+key+'.webp"></a></div></article>'
 const n=tiles.length
 tiles.push({input:await sharp(file).resize(400).png().toBuffer(),left:n%3*400,top:Math.floor(n%24/3)*100})
 if(tiles.length===24||key===Object.keys(catalog).at(-1)){
 await sharp({create:{width:1200,height:Math.ceil(tiles.length/3)*100,channels:3,background:'white'}}).composite(tiles.splice(0)).png().toFile('tmp/cloth/page'+Object.keys(catalog).indexOf(key)+'.png')
 }
}
fs.writeFileSync(report+'index.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>STIGIX V2 | Garment review</title>
<style>body{max-width:1240px;margin:auto;padding:4%;background:#151517;color:#f7f6f5;font:16px/1.5 system-ui}p{max-width:84ch}h1{font-size:clamp(32px,5vw,64px);line-height:1}h2{margin-top:3rem}h3{font:15px monospace;color:#eee}strong{color:#ff6986}img{display:block;width:100%}div{display:grid;grid-template-columns:1fr 4fr;align-items:center;background:white}details{margin:1rem 0}summary{cursor:pointer}aside{position:sticky;top:0;padding:10px 0;background:#151517;display:grid;grid-template-columns:repeat(5,1fr);text-align:center;font-size:clamp(10px,2vw,16px)}article{break-inside:avoid}</style>
<strong>STIGIX &nbsp; / &nbsp; V2 &nbsp; / &nbsp; GEOMETRY REVIEW</strong>
<h1>107 products, four angles</h1>
<p>Each row pairs the original front drawing with four WebGL views of the compressed model. Open a strip for full resolution. Captures use a separate Three.js studio with the viewer light positions, fabric settings and a flat grey background. They show the default artwork. They do not test page controls or mobile performance.</p>
<h2>Football kit comparison</h2>
<p>The supplied studio reference shows sloping shoulders, a low round ribbed neck, a loose hem over the waist and broad leg openings. The new soccer kit follows those proportions more closely. It retains a higher collar from the catalogue drawing. Its shoulder cap is still rounder, the wrinkles more regular and the stitching less distinct than in the reference.</p>
<img src="soccer-a.webp" alt="Updated football kit">
<details><summary>Previous football mesh before viewer adjustments</summary><img style="max-width:560px" src="old.png"></details>
<details><summary>Compare all 20 cuts against the original drawings</summary><p>Each group shows the front drawing, front mesh and side mesh. These diagnostic renders use the same simple lighting for both generations and omit runtime scaling.</p><h3>Previous</h3><img src="before.png"><h3>Revised</h3><img src="audit.png"></details>
<h2>Storefront interaction check</h2><p>Soccer A in desktop Chrome and a mobile viewport with emulated touch. Each row shows the loaded kit, the rotated outfit and the selected colour applied to both pieces. The mask targets the dominant yellow panels on this kit. Some fine edge pixels retain the original colour.</p><img src="store.png" alt="Desktop and mobile rotation and colour test"><h2>Fit and source limits</h2>
<p>The shorts now use four joined panels with separate front and back artwork, open hems and a graded rise. The other cuts use reshaped simulated patterns. All 14 distinct outfit pairs passed a triangle intersection check between the outer top and bottom surfaces at a 48 mm overlap. This test excludes self-intersections and the lining.</p>
<p><strong>Missing rear art</strong> affects track-a through track-g shorts and socks-a. The track shorts use a plain rear panel. Socks use existing colour sheets. The cap drawing shows an angled view and the sock drawing shows several colours. The corresponding first model views show the peak head-on and the red sock in profile.</p>
<p>All 107 fits are estimates. Production validation needs graded patterns or measured shoulder, chest, length, sleeve, waist, rise and inseam dimensions for each cut, plus accessory sizes. The available flat artwork cannot confirm seam placement, side graphics or exact colour variants. Palette substitutions outside the supplied sock variants are simulated.</p>
<h2>Catalogue</h2><aside><span>Drawing</span><span>Front</span><span>Back</span><span>Side</span><span>Three-quarter</span></aside>`+rows)

