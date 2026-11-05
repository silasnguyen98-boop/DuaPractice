import { useEffect, useEffectEvent, useRef, useState, useId } from 'react'
import { basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { sql, SQLite, MSSQL } from '@codemirror/lang-sql'
import { sqlSchema } from './sqlLessons'
import { acceptCompletion } from '@codemirror/autocomplete'
import { indentWithTab } from '@codemirror/commands'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { EditorState, Prec } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { tags } from '@lezer/highlight'

const pythonColors = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--code-keyword, #8b3fb0)' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--code-string, #23784b)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--code-number, #b66520)' },
  { tag: tags.comment, color: 'var(--code-comment, #7c867d)', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: 'var(--code-function, #246baf)' },
  { tag: tags.standard(tags.variableName), color: 'var(--code-function, #246baf)' },
  { tag: tags.operator, color: 'var(--code-operator, #a34b46)' },
])

type Props = {
  value: string
  onChange?: (value: string) => void
  onRun?: () => void
  readOnly?: boolean
  language?: 'python' | 'sql'
  sqlDialect?: 'sqlite' | 'sqlserver'
  resizable?: boolean
  schema?: Record<string, string[]>
}

export default function PythonEditor({ value, onChange, onRun, readOnly = false, resizable = false, language = 'python', schema = sqlSchema, sqlDialect = 'sqlite' }: Props) {
  const [compact,setCompact]=useState(false)
  const editorId=useId()
  const container = useRef<HTMLDivElement>(null)
  const editor = useRef<EditorView | null>(null)
  const initialValue = useRef(value)
  const handleChange = useEffectEvent((code: string) => onChange?.(code))
  const handleRun = useEffectEvent(() => onRun?.())

  useEffect(() => { initialValue.current = value }, [value])

  useEffect(() => {
    if (!container.current) return
    const view = new EditorView({
      parent: container.current,
      doc: initialValue.current,
      extensions: [
        basicSetup,
        EditorView.lineWrapping,
        language === 'sql' ? sql({ dialect: sqlDialect === 'sqlserver' ? MSSQL : SQLite, schema, upperCaseKeywords: true }) : python(),
        EditorState.readOnly.of(readOnly),
        indentUnit.of('    '),
        syntaxHighlighting(pythonColors),
        EditorView.contentAttributes.of({
          'aria-label': `${readOnly ? 'Đáp án' : 'Mã'} ${language === 'sql' ? 'SQL' : 'Python'}`,
          spellcheck: 'false',
          autocapitalize: 'off',
          autocorrect: 'off',
        }),
        Prec.highest(keymap.of([
          { key: 'Mod-Enter', run: () => { handleRun(); return true } },
          { key: 'Tab', run: acceptCompletion },
          indentWithTab,
        ])),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) handleChange(update.state.doc.toString())
        }),
      ],
    })
    editor.current = view
    return () => { editor.current = null; view.destroy() }
  }, [readOnly, language, schema, sqlDialect])

  useEffect(() => {
    const view = editor.current
    if (view && view.state.doc.toString() !== value) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
    }
  }, [value])

  return <div className={`practice-code-editor${compact?' is-compact':''}`}>
    {resizable&&!readOnly&&<div className="practice-editor-size"><button type="button" aria-controls={editorId} aria-expanded={!compact} onClick={()=>{if(container.current)container.current.style.height='';setCompact(value=>!value)}}>{compact?'Mở rộng vùng code':'Thu nhỏ vùng code'}</button></div>}
    <div className="editor-area" id={editorId} ref={container}/>
  </div>
}
