import { sql, MSSQL } from '@codemirror/lang-sql'
import { classHighlighter, highlightTree } from '@lezer/highlight'
import type { ReactNode } from 'react'

const parser = sql({ dialect: MSSQL }).language.parser
function InlineSql({ code }: { code: string }) {
  const parts: ReactNode[] = []
  let cursor = 0
  highlightTree(parser.parse(code), classHighlighter, (from, to, className) => {
    if (from > cursor) parts.push(code.slice(cursor, from))
    parts.push(<span className={className} key={from}>{code.slice(from, to)}</span>)
    cursor = to
  })
  if (cursor < code.length) parts.push(code.slice(cursor))
  return <code className="sql-inline-code">{parts}</code>
}
export default function SqlLessonText({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/g).map((part, index) => part.startsWith('`') && part.endsWith('`') ? <InlineSql key={index} code={part.slice(1, -1)} /> : part)}</>
}
