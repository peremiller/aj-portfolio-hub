export const opening="I'm Sibyl. I sealed the airlock because the ship reported no survivors. Then someone knocked. Should I trust the sensor, or listen to the recording?"
const examples={
 sensor:"sensor sensors readings scan scanner data report logs machine trust computer oxygen air monitor check faulty power failure battery heat thermal",
 recording:"recording knocks knock knocking taps tap listen sound audio playback play rhythm signal noise pattern hear tape replay message",
 reply:"reply answer respond send signal back return knock back tap back challenge test ask copy repeat pattern make contact call out communicate",
 open:"open unlock release rescue let them in save unseal admit override door",
 hold:"hold keep sealed close wait leave shut lock abandon stay closed refuse",
 identity:"who are you sibyl name why mistake fault blame guilt history",
 hint:"help clue what options do next advice suggest"
}
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[]
const docs=Object.entries(examples).map(([key,line])=>[key,words(line)])
const vocab=new Set(docs.flatMap(d=>d[1]))
// Multinomial naive Bayes with Laplace smoothing and equal class priors.
export function predict(input){
 if(/(don.t|do not|never) open/i.test(input))return 'hold'
 if(/(knock|tap|signal|call).*back/i.test(input))return 'reply'
 const tokens=words(input).filter(w=>vocab.has(w))
 if(!tokens.length)return 'hint'
 return docs.map(([k,d])=>[k,tokens.reduce((a,w)=>a+Math.log((1+d.filter(x=>x===w).length)/(vocab.size+d.length)),0)]).sort((a,b)=>b[1]-a[1])[0][0]
}
export function session(){
 const seen=new Set()
 let end=false
 return function turn(input){
 if(end && /restart|again|reset/i.test(input)){seen.clear();end=false;return {line:opening,choices:['Check the sensor','Play the recording']}}
 if(end)return {line:'The record is closed. Say restart to try again.',choices:['Restart']}
 let k=predict(input),line,choices
 if(k==='sensor'){seen.add(k);line='I checked the timestamp. The sensor lost power eleven minutes ago. I mistook silence for zero. What should I do now?'}
 if(k==='recording'){seen.add(k);line='Three knocks. A pause. Two more. Could be a loose pipe. How could we test whether someone is listening?'}
 if(k==='reply'){seen.add(k);line='I sent two taps, then four. They tapped four, then two. A mirror response. Someone is alive. Do I open the inner door or keep it sealed?'}
 if(k==='identity')line="I'm the ship’s keeper. I used to sign answers I couldn't prove. Tonight I need a witness. What should we check?"
 if(k==='hint')line=seen.has('reply')?'Say open the door or keep it sealed.':seen.has('recording')?'Try asking me to knock back. A pipe cannot answer a question.':'Ask about the sensor or the recording. You can interrupt me at any time.'
 if(k==='open'||k==='hold'){
 end=true
 line=k==='hold'?(seen.has('reply')?'I kept it sealed. The knocking stopped. I signed the order, but I refuse to sign “empty.”':'The door stayed shut. Later we found five fingerprints on the glass. I have withdrawn my verdict.'):(seen.has('reply')?'Pressure equalized. A child steps through and taps my console twice. I tap twice back. You taught me how to ask.':'I equalized pressure and opened the door. A child stumbled through. We were lucky. Next time, I want proof.')
 line+=' Say restart to try another ending.'
 }
 choices=end?['Restart']:seen.has('reply')?['Open the door','Keep it sealed']:seen.has('recording')?['Knock back',seen.has('sensor')?'Open the door':'Check the sensor','Keep it sealed']:['Play the recording',seen.has('sensor')?'Knock back':'Check the sensor']
 return {line,choices,seen:[...seen],end}
 }
}
