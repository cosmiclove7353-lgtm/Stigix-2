import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {catalog,report} from './render.mjs'
const pending=new Set(Object.keys(catalog))
const server=createServer(async(req,res)=>{
 const url=req.url.slice(1)
 if(req.method==='POST'){
 const chunks=[]
 for await(const c of req)chunks.push(c)
 if(url==='error'){console.error(Buffer.concat(chunks).toString());process.exitCode=1;res.end();stop();return}
 if(!pending.delete(url)){res.writeHead(400).end();return}
 fs.writeFileSync(report+url+'.webp',Buffer.concat(chunks))
 console.log(url)
 res.end()
 if(!pending.size)stop()
 return
 }
 if(url==='catalog'){res.end(JSON.stringify(catalog));return}
 const file=url||'scripts/cloth/studio.html'
 if(!/^(node_modules\/three\/|public\/(models|textures)\/|scripts\/cloth\/studio.html$)/.test(file)||file.includes('..')||file.includes('\\')||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.webp':'image/webp'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
let chrome
function stop(){chrome.kill();server.close();clearTimeout(timer)}
const timer=setTimeout(()=>{console.error(pending);process.exitCode=1;stop()},300000)
server.listen(0,'127.0.0.1',()=>{
 chrome=spawn(process.argv[2],['--headless=new','--no-first-run','--enable-unsafe-swiftshader','--disable-background-networking','--user-data-dir='+path.resolve('tmp/studio-profile'),'http://127.0.0.1:'+server.address().port],{stdio:'ignore',windowsHide:true})
 chrome.on('exit',()=>{if(pending.size){console.error('Incomplete',pending.size);process.exitCode=1}server.close();clearTimeout(timer)})
})
