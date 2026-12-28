const solve=require('./dist/solver'), assert=require('node:assert/strict')
function check(hours,values,answer){
 const team=hours.map(hours=>({hours})),tasks=values.map(h=>({hours:Math.abs(h),owner:0,lock:h<0}))
 const out=solve({team,tasks}),load=team.map(()=>0)
 tasks.forEach((t,i)=>{if(t.lock)assert.equal(out[i],0);load[out[i]]+=t.hours})
 assert.equal(Math.max(...load.map((h,i)=>h/hours[i])),answer)
}
check([4,8],[4,2,3],.75)
check([4,8],[-6,2,3],1.5)
check([2,2],[2,2,2],2)
check([3,3],[1.5,1.5],.5)
check([1,2],[],0)
