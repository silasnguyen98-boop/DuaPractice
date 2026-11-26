import {StreamLanguage,HighlightStyle,syntaxHighlighting} from '@codemirror/language'
import {tags} from '@lezer/highlight'

// Excel strings escape quotes by doubling them; sheet names use single quotes.
export const excelFormulaLanguage=StreamLanguage.define({
 token(stream){
  if(stream.eatSpace())return null
  if(stream.match(/"(?:[^"]|"")*(?:"|$)/))return 'string'
  if(stream.match(/(?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!(?:\$?[A-Za-z]+\$?\d+)?/))return 'variableName'
  if(stream.match(/[A-Za-z_][\w.]*\s*(?=\()/))return 'variableName.function'
  if(stream.match(/\[[^\]]*(?:\]|$)/))return 'variableName'
  if(stream.match(/\$?[A-Za-z]+\$?\d+\b/))return 'variableName'
  if(stream.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/))return 'number'
  if(stream.match(/(?:TRUE|FALSE)\b/i))return 'bool'
  if(stream.match(/[A-Za-z_][\w.]*/))return 'variableName'
  if(stream.match(/[=+*/^&<>:%-]+/))return 'operator'
  if(stream.match(/[(),;{}]/))return 'punctuation'
  stream.next();return null
 },
})
export const excelFormulaHighlighting=syntaxHighlighting(HighlightStyle.define([
 {tag:tags.function(tags.variableName),class:'excel-token-function'},
 {tag:tags.variableName,class:'excel-token-reference'},
 {tag:tags.string,class:'excel-token-string'},
 {tag:tags.number,class:'excel-token-number'},
 {tag:tags.bool,class:'excel-token-boolean'},
 {tag:tags.operator,class:'excel-token-operator'},
 {tag:tags.punctuation,class:'excel-token-punctuation'},
]))
