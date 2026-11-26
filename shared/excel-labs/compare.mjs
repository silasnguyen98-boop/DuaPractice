export function sameResult(a,b){
 if(typeof a==='number'&&typeof b==='number')return Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(b))
 if(a===b)return true
 if(a==null||b==null||typeof a!==typeof b)return false
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>sameResult(x,b[i]))
 if(typeof a==='object'){const ka=Object.keys(a).sort(),kb=Object.keys(b).sort();return sameResult(ka,kb)&&ka.every(k=>sameResult(a[k],b[k]))}
 return false
}
