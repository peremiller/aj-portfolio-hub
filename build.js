import {mkdirSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
import {readFileSync,writeFileSync} from 'node:fs'
const read=p=>readFileSync(p,'utf8')
const story=read('story.js').replaceAll('export ','')
const page=read('index.html').replace('/*story*/',()=>story)
writeFileSync('dist/server/index.js',story+'\nconst page='+JSON.stringify(page)+';\n'+read('worker.js'))
