const $=id=>document.getElementById(id),box=document.querySelector('dialog')
const colors=['#c8b4f7','#ffac83','#9cdac9','#ffdc79','#ffbbd9']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
function sample(){return {name:'Campus garden pitch',example:true,team:['Maya','Leo','Sam'].map((name,i)=>({name,hours:[5,4,6][i]})),tasks:['Research plants','Survey students','Draft budget','Design slides','Write script','Present pitch'].map((name,i)=>({name,hours:[3,2,2,3,1,1][i],owner:[0,0,0,2,1,1][i],lock:i===0}))}}
let plan=sample(),draft,proposal
try{plan=JSON.parse(localStorage.fairshare||'null')||plan}catch{}
function modal(title,html){$('title').textContent=title;$('content').innerHTML=html;box.showModal()}
function loads(owners=plan.tasks.map(t=>t.owner)){
 return plan.team.map((m,j)=>plan.tasks.reduce((sum,t,i)=>sum+(owners[i]===j?t.hours:0),0))
}
function save(){plan.example=false;render()}
function render(summaryOnly=false){
 try{localStorage.fairshare=JSON.stringify(plan)}catch{$('status').parentElement.lastChild.textContent=' · Storage unavailable'}
 const {team,tasks}=plan,h=loads(),sum=arr=>arr.reduce((a,b)=>a+b,0),total=sum(h),cap=sum(team.map(m=>m.hours))
 $('status').textContent=plan.example?'Example project':'Your project'
 $('project').innerHTML='<h2>'+esc(plan.name)+'</h2><button class="plain" aria-label="Rename project" onclick="rename()">✎</button>'
 $('count').textContent=tasks.length+' TASK'+(tasks.length===1?'':'S')+' · '+total+' H'
 if(!summaryOnly) $('tasks').innerHTML=tasks.map((t,i)=>`<div class="task">
 <input aria-label="Task ${i+1}" maxlength="46" value="${esc(t.name)}" onchange="plan.tasks[${i}].name=this.value.trim()||'Untitled task';this.value=plan.tasks[${i}].name;persist()">
 <input type="number" aria-label="Hours for ${esc(t.name)}" min=".5" max="100" step=".5" value="${t.hours}" onchange="changeHours(this,${i})">
 <select aria-label="Owner for ${esc(t.name)}" style="background:${colors[t.owner]}77" onchange="plan.tasks[${i}].owner=+this.value;save()">${team.map((m,j)=>'<option value="'+j+'" '+(t.owner===j?'selected':'')+'>'+esc(m.name)+'</option>').join('')}</select>
 <button class="plain" aria-label="Lock owner for ${esc(t.name)}" aria-pressed="${t.lock}" onclick="plan.tasks[${i}].lock=!plan.tasks[${i}].lock;save()"><svg viewBox="0 0 24 24" fill="${t.lock?'#ffda78':'none'}" stroke="${t.lock?'#192721':'#657269'}" stroke-width="2"><rect x="4" y="10" width="16" height="12" rx="3"/><path fill="none" d="M7 10V7a5 5 0 0 1 10 0v${t.lock?3:0}M12 14v4"/></svg></button>
 <button class="plain" aria-label="Remove ${esc(t.name)}" onclick="plan.tasks.splice(${i},1);save()">×</button></div>`).join('')
 $('add').disabled=tasks.length>=9
 if($('add').disabled)$('add').textContent='9 task limit';else $('add').textContent='＋ Add task'
 $('balance').disabled=!tasks.length
 $('members').innerHTML=team.map((m,i)=>`<div class="member"><div class="row"><strong><span class="face" style="background:${colors[i]}">${esc(m.name[0].toUpperCase())}</span>${esc(m.name)}</strong><b class="${h[i]>m.hours?'danger':''}">${h[i]} / ${m.hours} h</b></div><div class="meter"><div style="width:${Math.min(100,100*h[i]/m.hours)}%;background:${colors[i]}"></div></div></div>`).join('')
 const over=team.flatMap((m,i)=>h[i]>m.hours?[esc(m.name)+' is '+(h[i]-m.hours)+' h over capacity']:[])
 $('note').innerHTML=over.length?'<b class="danger">'+over.join('. ')+'.</b><br>'+(total>cap?'The team needs '+(total-cap)+' more hours or a smaller scope.':'Try balancing the remaining tasks.'):'<b>'+total+' of '+cap+' hours assigned.</b> Everyone is within their available time.'
}
function persist(){plan.example=false;$('status').textContent='Your project';try{localStorage.fairshare=JSON.stringify(plan)}catch{}}
function changeHours(el,i){if(!el.value||!el.validity.valid){el.value=plan.tasks[i].hours;return modal('Check the hours','Use 0.5 to 100 hours in half-hour steps.')}plan.tasks[i].hours=+el.value;persist();render(true)}
function rename(){modal('Project name','<form onsubmit="event.preventDefault();plan.name=this.elements[0].value.trim()||plan.name;box.close();save()"><input required maxlength="48" aria-label="Project name" value="'+esc(plan.name)+'"><button class="primary">Save name</button></form>')}
function add(){plan.tasks.push({name:'New task',hours:1,owner:0,lock:false});save();$('tasks').lastChild.querySelector('input').select()}
function edit(){draft=plan.team.map((m,id)=>({...m,id}));teamForm()}
function teamForm(){
 modal('Edit team',`<p>Enter each person’s available hours for this project. Removing a member moves their tasks to the first remaining person and unlocks them.</p><form onsubmit="event.preventDefault();updateTeam()"><div class="row"><small>Name</small><small>Available hours</small></div>`+draft.map((m,i)=>`<div class="row"><input required maxlength="18" aria-label="Member ${i+1}" value="${esc(m.name)}" oninput="draft[${i}].name=this.value.trim()"><input type="number" required min=".5" max="100" step=".5" aria-label="Availability ${i+1}" value="${m.hours}" oninput="draft[${i}].hours=+this.value"><button type="button" aria-label="Remove member ${i+1}" ${draft.length<=2?'disabled':''} onclick="draft.splice(${i},1);teamForm()">×</button></div>`).join('')+`<button type="button" ${draft.length>=5?'disabled':''} onclick="draft.push({name:'',hours:4});teamForm()">＋ Add member</button><p id="warning" role="alert"></p><button class="primary">Save team</button></form>`)
}
function updateTeam(){
 if(draft.some(m=>!m.name)||new Set(draft.map(m=>m.name.toLowerCase())).size!==draft.length){$('warning').textContent='Use a different name or nickname for each member.';return}
 plan.tasks.forEach(t=>{const i=draft.findIndex(m=>m.id===t.owner);if(i<0)t.lock=false;t.owner=Math.max(0,i)})
 plan.team=draft.map(({name,hours})=>({name,hours}));box.close();save()
}
function balance(){
 proposal=solve(plan)
 const before=loads(),after=loads(proposal),team=plan.team,peak=h=>Math.max(...h.map((x,i)=>x/team[i].hours))
 const changes=plan.tasks.flatMap((t,i)=>proposal[i]===t.owner?[]:['<p><strong>'+esc(t.name)+'</strong> · '+t.hours+' h<br>'+esc(team[t.owner].name)+' → '+esc(team[proposal[i]].name)+'</p>'])
 modal(changes.length?'Review the split':'Already balanced',team.map((m,i)=>'<div class="row"><strong>'+esc(m.name)+'</strong><span>'+before[i]+' h → <b>'+after[i]+' h</b> of '+m.hours+' h</span></div>').join('')+'<p>Highest share of available time used <b>'+Math.round(100*peak(before))+'% → '+Math.round(100*peak(after))+'%</b></p>'+(peak(after)>1?'<p class="danger">No split fits everyone’s hours. Unlock tasks, split large tasks into smaller ones, or reduce the scope.</p>':'')+changes.join('')+(changes.length?'<button class="primary" onclick="plan.tasks.forEach((t,i)=>t.owner=proposal[i]);box.close();save()">Apply split</button>':'<p>No allowed reassignment improves this split.</p>'))
}
function share(){
 const h=loads(),txt=plan.name+'\n'+plan.team.map((m,i)=>'\n'+m.name+' ('+h[i]+'/'+m.hours+' h)\n'+(plan.tasks.filter(t=>t.owner===i).map(t=>'• '+t.name+' — '+t.hours+' h'+(t.lock?' (fixed)':'')).join('\n')||'No tasks')).join('\n')
 modal('Share plan','<pre id="copy">'+esc(txt)+'</pre><button class="primary" id="clip">Copy plan</button>')
 $('clip').onclick=async()=>{try{await navigator.clipboard.writeText(txt);$('clip').textContent='Copied!'}catch{getSelection().selectAllChildren($('copy'));$('clip').textContent='Text selected · use Copy'}}
}
function resetPlan(example){modal(example?'Load example?':'Start a new project?','<p>This replaces the current plan. Copy it first if you want to keep it.</p><button class="primary" id="reset">Replace plan</button>');$('reset').onclick=()=>{plan=example?sample():{name:'New project',tasks:[],team:[{name:'Me',hours:4},{name:'Teammate',hours:4}]};box.close();render();if(!example)rename()}}
function help(){modal('How it works','<p>1. Choose New project or edit the example. Click the pencil to rename it. Set available hours for 2–5 people under Edit team.</p><p>2. Enter up to nine tasks in half-hour steps. Click a lock to keep that task with its owner when balancing.</p><p>3. Balance workload checks possible splits to minimize the highest percentage of anyone’s available time used. Ties favor a smaller sum of squared percentages, then fewer changes. Each task stays whole.</p><p>Review skills and preferences together before applying. Share plan copies a text snapshot. Only one editable plan is saved in this browser.</p>')}
render()
