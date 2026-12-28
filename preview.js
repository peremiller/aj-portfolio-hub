import './build.js'
import {createServer} from 'node:http'
const worker=(await import('./dist/server/index.js')).default
createServer(async(req,res)=>{const r=await worker.fetch(new Request('http://localhost'+req.url),{});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())}).listen(Number(process.argv[process.argv.indexOf('--port')+1])||process.env.PORT||3000,'0.0.0.0')
