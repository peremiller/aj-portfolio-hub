import {session} from './story.js'
import assert from 'node:assert/strict'
import worker from './dist/server/index.js'
import {createHmac} from 'node:crypto'
const outcomes=new Set()
for(const test of [false,true])for(const decision of ['Open the door','Keep it sealed']){
 const turn=session()
 assert.match(turn('check the sensor').line,/power/)
 assert.match(turn('play the recording').line,/pipe/)
 if(test)assert.match(turn('knock back').line,/mirror/)
 const result=turn(decision)
 assert(result.end)
 outcomes.add(result.line)
 assert.match(turn('Restart').line,/airlock/)
}
assert.equal(outcomes.size,4)
const url='https://example.org/voice'
const headers={'X-Twilio-Signature':createHmac('sha1','test').update(url+'CallSid123').digest('base64')}
const request=()=>new Request(url,{method:'POST',headers,body:'CallSid=123'})
assert.equal((await worker.fetch(request(),{})).status,403)
assert.equal((await worker.fetch(request(),{TWILIO_AUTH_TOKEN:'bad'})).status,403)
const xml=await (await worker.fetch(request(),{TWILIO_AUTH_TOKEN:'test'})).text()
assert.match(xml,/ConversationRelay url="wss:/)
