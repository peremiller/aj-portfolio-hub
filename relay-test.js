import assert from 'node:assert/strict'
import {createHmac,randomBytes} from 'node:crypto'
import {Miniflare} from 'miniflare'

const secret = randomBytes(16).toString('hex')
const mf = new Miniflare({
  modules:true, scriptPath:'dist/server/index.js',
  compatibilityDate:'2025-06-01',
  bindings:{TWILIO_AUTH_TOKEN:secret}
})
const sockets=[]
async function connect(id){
  const url='https://example.org/voice'
  const params=new URLSearchParams({To:'+15550101000',CallSid:id,From:'+15550101001'})
  const signed=url+[...params.keys()].sort().map(k=>k+params.get(k)).join('')
  const signature=createHmac('sha1',secret).update(signed).digest('base64')
  const response=await mf.dispatchFetch(url,{
    method:'POST',body:params,headers:{'X-Twilio-Signature':signature}
  })
  assert.equal(response.status,200)
  const xml=await response.text()
  const endpoint=xml.match(/url="(wss:[^"]+)"/)[1].replace('wss:', 'https:')
  const upgrade=await mf.dispatchFetch(endpoint,{headers:{Upgrade:'websocket'}})
  assert.equal(upgrade.status,101)
  const socket=upgrade.webSocket
  sockets.push(socket)
  socket.accept()
  socket.send(JSON.stringify({type:'setup',callSid:id}))
  return socket
}
function prompt(socket,voicePrompt){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('No answer')),3000)
    socket.addEventListener('message',event=>{
      clearTimeout(timer)
      const answer=JSON.parse(event.data)
      assert.equal(answer.type,'text')
      assert.equal(answer.last,true)
      resolve(answer.token)
    },{once:true})
    socket.send(JSON.stringify({type:'prompt',voicePrompt,last:true}))
  })
}
try{
  const first=await connect('CA1'), second=await connect('CA2')
  first.send(JSON.stringify({type:'prompt',voicePrompt:'Open',last:false}))
  assert.match(await prompt(first,'Check the sensor'),/power/)
  first.send(JSON.stringify({type:'interrupt',utteranceUntilInterrupt:'I checked'}))
  assert.match(await prompt(first,'Play the recording'),/loose pipe/)
  assert.match(await prompt(first,'Knock back'),/mirror/)
  assert.match(await prompt(first,'Open the door'),/taught me/)
  assert.match(await prompt(second,'Open the door'),/lucky/)
  assert.match(await prompt(first,'Restart'),/airlock/)
  console.log('Passed signed webhook, WebSocket upgrade, partial speech, interruption sequence, separate sessions, endings and restart.')
}finally{
  for(const socket of sockets)socket.close()
  await mf.dispose()
}
