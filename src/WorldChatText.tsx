import type {ReactNode} from 'react'

function trimUrl(candidate:string){
 let url=candidate.replace(/[.,!?;:…]+$/u,'')
 // Keep parentheses that belong to a URL, but leave sentence punctuation outside.
 const pairs=[['(',')'],['[',']'],['{','}']]
 let trimmed=true
 while(trimmed){
  trimmed=false
  for(const [open,close] of pairs){
   if(url.endsWith(close)&&url.split(close).length>url.split(open).length){url=url.slice(0,-1).replace(/[.,!?;:…]+$/u,'');trimmed=true}
  }
 }
 return url
}

export default function WorldChatText({text}:{text:string}){
 const parts:ReactNode[]=[]
 let cursor=0
 for(const match of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s<>"'`“”‘’]+/giu)){
  const label=trimUrl(match[0])
  let url:URL
  try{url=new URL(/^www\./i.test(label)?`https://${label}`:label)}catch{continue}
  if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)continue
  const start=match.index
  parts.push(text.slice(cursor,start),<a key={start} href={url.href} target="_blank" rel="noopener noreferrer nofollow ugc">{label}</a>)
  cursor=start+label.length
 }
 parts.push(text.slice(cursor))
 return <>{parts}</>
}
