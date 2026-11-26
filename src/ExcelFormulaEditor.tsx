import {useEffect,useEffectEvent,useId,useRef,useState} from 'react'
import {basicSetup} from 'codemirror'
import {autocompletion,acceptCompletion,startCompletion,type CompletionContext,type Completion} from '@codemirror/autocomplete'
import {EditorState,Prec} from '@codemirror/state'
import {EditorView,keymap} from '@codemirror/view'
import {Lightbulb} from 'lucide-react'
import type {Workbook} from '../shared/excel-labs/formulas.mjs'
import {excelFunctions,formulaSignature,insideFormulaString} from './excelFormulaSupport'
import {excelFormulaLanguage,excelFormulaHighlighting} from './excelFormulaLanguage'
import './ExcelFormulaEditor.css'
type Props={value:string;workbook:Workbook;onChange:(value:string)=>void;onRun:()=>void;readOnly?:boolean}
function completionOptions(workbook:Workbook):Completion[]{
 const functions=excelFunctions.map(f=>({label:f.name,type:'function',detail:f.signature,info:f.description,apply:(view:EditorView,_completion:Completion,from:number,to:number)=>{const follows=view.state.sliceDoc(to,to+1)==='(';view.dispatch({changes:{from,to,insert:f.name+(follows?'':'()')},selection:{anchor:from+f.name.length+1}})}}))
 const data:Completion[]=workbook.sheets.flatMap(sheet=>[
  {label:sheet.name+'[#All]',type:'variable',detail:'Toàn bộ bảng, gồm tiêu đề'},
  {label:sheet.name+'!A1',type:'variable',detail:'Tham chiếu ô trên sheet '+sheet.name},
  ...sheet.rows[0].map(column=>({label:sheet.name+'['+column+']',type:'property',detail:'Cột '+column+' · không gồm tiêu đề'})),
 ])
 const columns=data.map(option=>({...option,apply:(view:EditorView,_completion:Completion,from:number,to:number)=>{const consume=option.label.endsWith(']')&&view.state.sliceDoc(to,to+1)===']';view.dispatch({changes:{from,to:to+(consume?1:0),insert:option.label},selection:{anchor:from+option.label.length}})}}))
 return [...functions,...columns,...Object.entries(workbook.names??{}).map(([name,value])=>({label:name,type:'constant',detail:'Named range · '+String(value)})),{label:'TRUE',type:'constant',detail:'Giá trị logic đúng'},{label:'FALSE',type:'constant',detail:'Giá trị logic sai'}]
}
export default function ExcelFormulaEditor({value,workbook,onChange,onRun,readOnly=false}:Props){
 const container=useRef<HTMLDivElement>(null),editor=useRef<EditorView|null>(null),initial=useRef(value),id=useId()
 const [signature,setSignature]=useState(()=>formulaSignature(value,value.length))
 const change=useEffectEvent(onChange),run=useEffectEvent(onRun)
 useEffect(()=>{initial.current=value},[value])
 useEffect(()=>{
  if(!container.current)return
  const options=completionOptions(workbook)
  const complete=(context:CompletionContext)=>{
   if(context.state.readOnly||insideFormulaString(context.state.sliceDoc(0,context.pos)))return null
   const token=context.matchBefore(/[A-Za-z_][A-Za-z0-9_.]*(?:\[[^\]]*|!\$?[A-Za-z]*\$?\d*)?/)
   if(!token&&!context.explicit)return null
   return {from:token?.from??context.pos,options,validFor:/^[A-Za-z_][A-Za-z0-9_.]*(?:\[[^\]]*|!\$?[A-Za-z]*\$?\d*)?$/}
  }
  const view=new EditorView({parent:container.current,state:EditorState.create({doc:initial.current,selection:{anchor:initial.current.length},extensions:[
   basicSetup,excelFormulaLanguage,excelFormulaHighlighting,EditorView.lineWrapping,EditorState.readOnly.of(readOnly),
   EditorView.contentAttributes.of({'aria-label':'Công thức Excel',spellcheck:'false',autocapitalize:'off',autocorrect:'off'}),
   autocompletion({override:[complete],activateOnTyping:true,defaultKeymap:true}),
   Prec.highest(keymap.of([{key:'Mod-Enter',run:()=>{run();return true}},{key:'Tab',run:acceptCompletion}])),
   EditorView.updateListener.of(update=>{if(update.docChanged)change(update.state.doc.toString());if(update.docChanged||update.selectionSet)setSignature(formulaSignature(update.state.doc.toString(),update.state.selection.main.head))}),
  ]})})
  editor.current=view;setSignature(formulaSignature(view.state.doc.toString(),view.state.selection.main.head))
  return()=>{view.destroy();editor.current=null}
 },[workbook,readOnly])
 useEffect(()=>{const view=editor.current;if(view&&view.state.doc.toString()!==value)view.dispatch({changes:{from:0,to:view.state.doc.length,insert:value}})},[value])
 return <div className="excel-formula-editor"><div className="practice-editor-size"><button type="button" disabled={readOnly} onClick={()=>{const view=editor.current;if(view){view.focus();startCompletion(view)}}}><Lightbulb size={13}/> Gợi ý hàm <kbd>Ctrl + Space</kbd></button></div><div ref={container} className="editor-area" aria-describedby={id}/><div id={id} className="excel-formula-signature" aria-live="polite">{signature?<><code>{signature.name}({signature.args.map((arg,i)=><span key={i}>{i>0?', ':''}{i===signature.active?<strong>{arg}</strong>:arg}</span>)})</code><p>{signature.description}</p></>:<span>Gõ tên hàm để xem gợi ý. ↑ ↓ để chọn · Tab / Enter để chèn · Esc để đóng.</span>}</div></div>
}
