import { useEffect, useEffectEvent, useRef, useState, useId } from 'react'
import { basicSetup } from 'codemirror'
import { python } from '@codemirror/lang-python'
import { sql, SQLite, MSSQL, MySQL } from '@codemirror/lang-sql'
import { sqlSchema } from './sqlLessons'
import { acceptCompletion } from '@codemirror/autocomplete'
import { indentWithTab } from '@codemirror/commands'
import { HighlightStyle, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { Compartment, EditorState, Prec } from '@codemirror/state'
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

const isDarkPracticeTheme = () => document.documentElement.dataset.theme === 'dark' && document.documentElement.dataset.darkContent === 'true'

const darkEditorTheme = EditorView.theme({
  '&': {
    backgroundColor: '#111b16',
    color: '#eef4e9',
    caretColor: '#e2facb',
  },
  '.cm-content': {
    caretColor: '#e2facb',
    backgroundColor: '#111b16',
  },
  '.cm-scroller': {
    backgroundColor: '#111b16',
  },
  '.cm-gutters': {
    backgroundColor: '#0f1815',
    color: '#b5c4af',
    borderRight: '1px solid #617566',
  },
  '.cm-lineNumbers .cm-gutterElement': {
    color: '#b5c4af',
  },
  '.cm-activeLine': {
    backgroundColor: '#263b2d',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#263b2d',
  },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    background: '#3e5b46 !important',
  },
  '.cm-cursor': {
    borderLeftColor: '#e2facb',
  },
  '.cm-matchingBracket': {
    backgroundColor: '#405b35',
    outline: '1px solid #b1d68b',
    color: '#fff',
  },
  '.cm-tooltip': {
    backgroundColor: '#27392d',
    color: '#eef4e9',
    borderColor: '#8aaa72',
  },
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
    backgroundColor: '#354e2e',
    color: '#e2facb',
  },
})

type Props = {
  value: string
  onChange?: (value: string) => void
  onRun?: () => void
  readOnly?: boolean
  language?: 'python' | 'sql'
  sqlDialect?: 'sqlite' | 'sqlserver' | 'mysql'
  resizable?: boolean
  schema?: Record<string, string[]>
}

export default function PythonEditor({ value, onChange, onRun, readOnly = false, resizable = false, language = 'python', schema = sqlSchema, sqlDialect = 'sqlite' }: Props) {
  const [compact,setCompact]=useState(false)
  const editorId=useId()
  const container = useRef<HTMLDivElement>(null)
  const editor = useRef<EditorView | null>(null)
  const [configuration] = useState(() => new Compartment())
  const getInitialValue = useEffectEvent(() => value)
  const handleChange = useEffectEvent((code: string) => onChange?.(code))
  const handleRun = useEffectEvent(() => onRun?.())

  useEffect(() => {
    if (!container.current) return
    const themeCompartment = new Compartment()
    const view = new EditorView({
      parent: container.current,
      doc: getInitialValue(),
      extensions: [
        basicSetup,
        EditorView.lineWrapping,
        configuration.of([]),
        indentUnit.of('    '),
        syntaxHighlighting(pythonColors),
        themeCompartment.of(isDarkPracticeTheme() ? darkEditorTheme : []),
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
    const themeObserver = new MutationObserver(() => view.dispatch({ effects: themeCompartment.reconfigure(isDarkPracticeTheme() ? darkEditorTheme : []) }))
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-dark-content'] })
    return () => { themeObserver.disconnect(); editor.current = null; view.destroy() }
  }, [configuration])

  useEffect(() => {
    editor.current?.dispatch({ effects: configuration.reconfigure([
      language === 'sql' ? sql({
        dialect: sqlDialect === 'sqlserver' ? MSSQL : sqlDialect === 'mysql' ? MySQL : SQLite,
        schema,
        upperCaseKeywords: true,
      }) : python(),
      EditorState.readOnly.of(readOnly),
      EditorView.contentAttributes.of({
        'aria-label': `${readOnly ? 'Đáp án' : 'Mã'} ${language === 'sql' ? 'SQL' : 'Python'}`,
        spellcheck: 'false',
        autocapitalize: 'off',
        autocorrect: 'off',
      }),
    ]) })
  }, [configuration, readOnly, language, schema, sqlDialect])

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
