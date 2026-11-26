export const rewardTiers=[{id:'top10',label:'Top 10',from:1,to:10,percent:50},{id:'top30',label:'Hạng 11–30',from:11,to:30,percent:30},{id:'remaining',label:'Hạng 31+',from:31,to:null,percent:20}]
export const compareContributors=(a,b)=>b.xp-a.xp||a.name.localeCompare(b.name,'vi')||a.userId.localeCompare(b.userId)
export const tierAt=rank=>rank<=10?'top10':rank<=30?'top30':'remaining'
// Integer accounting units only. A lower tier is capped at the smallest payment in the tier above.
function weighted(rows,budget,cap=Number.MAX_SAFE_INTEGER){
 if(!rows.length)return {amounts:[],left:budget}
 const sum=rows.reduce((total,r)=>total+BigInt(r.xp),0n)
 const amounts=rows.map(r=>Math.min(cap,Number(BigInt(budget)*BigInt(r.xp)/sum)))
 let left=budget-amounts.reduce((a,b)=>a+b,0)
 for(let i=0;i<rows.length&&left>0;i++)if(amounts[i]<cap){amounts[i]++;left--}
 return {amounts,left}
}
export function tieredPayouts(members,budget){
 if(!Number.isSafeInteger(budget)||budget<0)throw Error('Invalid team reward budget')
 const rows=[...members].filter(m=>m.xp>0).sort(compareContributors),result=new Map()
 if(!rows.length)return result
 const groups=[rows.slice(0,10),rows.slice(10,30),rows.slice(30)]
 const budgets=[Math.floor(budget*.5),Math.floor(budget*.3),0];budgets[2]=budget-budgets[0]-budgets[1]
 for(let i=1;i<3;i++)if(!groups[i].length){budgets[0]+=budgets[i];budgets[i]=0}
 const allocations=[],first=weighted(groups[0],budgets[0]);allocations.push(first.amounts)
 let carry=first.left,cap=Math.min(...first.amounts)
 for(let i=1;i<3;i++){
  if(!groups[i].length){allocations.push([]);continue}
  const paid=weighted(groups[i],budgets[i],cap);allocations.push(paid.amounts);carry+=paid.left;cap=Math.min(...paid.amounts)
 }
 if(carry)allocations[0]=weighted(groups[0],budgets[0]+carry).amounts
 groups.forEach((group,index)=>group.forEach((member,i)=>result.set(member.userId,allocations[index][i])))
 return result
}
