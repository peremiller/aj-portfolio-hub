// Enumerate feasible owners. The largest fraction of available time used
// comes first, then squared utilization and finally the number of moves.
function solve({team,tasks}){
 const load=team.map(()=>0), choice=[], order=tasks.map((t,i)=>i).sort((a,b)=>tasks[b].hours-tasks[a].hours)
 let best=Infinity, variance=Infinity, moves=Infinity, result
 function visit(k,peak,changes){
  if(peak>best)return
  if(k===order.length){
   const cost=load.reduce((s,h,j)=>s+(h/team[j].hours)**2,0)
   if(peak<best||cost<variance-1e-9||(Math.abs(cost-variance)<1e-9&&changes<moves)){
    best=peak;variance=cost;moves=changes;result=choice.slice()
   }
   return
  }
  const i=order[k],t=tasks[i]
  for(let j=0;j<team.length;j++){
   if(t.lock&&t.owner!==j)continue
   choice[i]=j;load[j]+=t.hours
   visit(k+1,Math.max(peak,load[j]/team[j].hours),changes+(j!==t.owner))
   load[j]-=t.hours
  }
 }
 visit(0,0,0)
 return result
}
if(typeof module!=='undefined')module.exports=solve
