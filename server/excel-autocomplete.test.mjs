import {test} from 'node:test'
import assert from 'node:assert/strict'
import {excelFunctions,formulaSignature,insideFormulaString} from '../src/excelFormulaSupport.ts'
import {readFileSync} from 'node:fs'
test('suggestions cover all curriculum functions with Vietnamese descriptions and signatures',()=>{
 const names=excelFunctions.map(f=>f.name);assert.equal(new Set(names).size,names.length)
 for(const f of excelFunctions){assert.ok(f.description.length>10);assert.ok(f.signature.startsWith(f.name+'('));assert.ok(f.args.length)}
 const c=JSON.parse(readFileSync(new URL('./excel-functions-lab.json',import.meta.url)))
 for(const m of c.modules)for(const l of m.lessons)for(const e of l.exercises)for(const match of e.solution.matchAll(/([A-Z][A-Z.]+)\(/g))assert.ok(names.includes(match[1]),match[1])
})
test('argument help follows nested functions and ignores commas in strings and table references',()=>{
 for(const [text,name,index] of [['=SUM(', 'SUM',0],['=IF(A1="North, East",1,','IF',2],['=IFERROR(SUM(Sales[Revenue]),','IFERROR',1],['=SUMIFS(Sales[Revenue],Sales[Region],','SUMIFS',2],['=SUM(Sales[Column, Label],','SUM',1]]){
  const hint=formulaSignature(text,text.length);assert.equal(hint?.name,name);assert.equal(hint?.active,index)
 }
 assert.equal(formulaSignature('=SUM(A1)',8),null)
})
test('quoted strings including escaped quotes suppress formula completions',()=>{
 assert.equal(insideFormulaString('=IF(A1="SU'),true)
 assert.equal(insideFormulaString('=IF(A1="a""b'),true)
 assert.equal(insideFormulaString('=IF(A1="a""b",SUM('),false)
})
