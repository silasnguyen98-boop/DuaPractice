// Remove only solutions, preserving instructional examples and local grading inputs.
export function redactSolutions(value){
 if(Array.isArray(value))return value.map(redactSolutions)
 if(!value||typeof value!=='object')return value
 const copy=Object.fromEntries(Object.entries(value).map(([k,v])=>[k,redactSolutions(v)]))
 if(typeof value.answer==='string'&&('exercise'in value||'starter'in value||'prompt'in value)){copy.answer='';if('starter'in value&&'complexity'in value)copy.complexity=''}
 if(typeof value.answer==='number')copy.answer=null
 if(value.learningSupport)copy.learningSupport={...copy.learningSupport,answer:''}
 if(value.reading?.answer)copy.reading={...copy.reading,answer:''}
 if(value.worked)copy.worked={...copy.worked,steps:[],conclusion:''}
 if(typeof value.answer==='number'&&typeof value.formula==='string'){copy.formula='';copy.note='';if(copy.application)copy.application={...copy.application,interpretation:''}}
 if('correctChoice'in value&&'precision'in value){copy.steps=[];copy.limitation='';copy.correctChoice=null}
 return copy
}
export function solutionEdit(path){
 return path.includes('answer')||path.includes('worked')||path.includes('workedExample')||(path[0]==='formula')||(path[0]==='note')||(path[0]==='application'&&path[1]==='interpretation')||(path[0]==='depth'&&['steps','limitation'].includes(path[1]))
}
