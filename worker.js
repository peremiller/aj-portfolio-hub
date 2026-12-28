async function sign(secret,value,hash='SHA-256'){
 const bytes=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',bytes.encode(secret),{name:'HMAC',hash},false,['sign'])
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,bytes.encode(value)))))
}
function matches(a,b){if(!a||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
export default {async fetch(req,env){
 const url=new URL(req.url),secret=env.TWILIO_AUTH_TOKEN
 if(url.pathname==='/')return new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8'}})
 const deny=()=>new Response('Unavailable',{status:403})
 if(!secret)return deny()
 if(url.pathname==='/voice'&&req.method==='POST'){
 const p=new URLSearchParams(await req.text())
 const data=req.url+[...p.keys()].sort().map(k=>k+p.get(k)).join('')
 if(!matches(req.headers.get('X-Twilio-Signature'),await sign(secret,data,'SHA-1')))return deny()
 const expiry=Date.now()+60000,token=encodeURIComponent(await sign(secret,String(expiry)))
 return new Response(`<Response><Connect><ConversationRelay url="wss://${url.host}/relay/${expiry}/${token}" welcomeGreeting="${opening}" interruptible="speech"/></Connect></Response>`,{headers:{'Content-Type':'text/xml'}})
 }
 const [,path,exp,token]=url.pathname.split('/')
 if(path!=='relay'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket'||!(Number(exp)>Date.now())||!matches(decodeURIComponent(token||''),await sign(secret,exp)))return deny()
 const [client,ws]=Object.values(new WebSocketPair())
 ws.accept()
 const turn=session()
 ws.addEventListener('message',e=>{
 try{const m=JSON.parse(e.data)
 if(m.type==='prompt'&&m.last!==false){
 const answer=turn(String(m.voicePrompt||'').slice(0,800))
 ws.send(JSON.stringify({type:'text',token:answer.line,last:true,interruptible:true}))
 }}catch{ws.close(1003,'Invalid message')}
 })
 return new Response(null,{status:101,webSocket:client})
}}
