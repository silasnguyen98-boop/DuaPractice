import type { ReactNode } from 'react'

const keywords = new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '))
const values = new Set(['True', 'False', 'None'])
const builtins = new Set('print input len range int float str bool list tuple dict set sum min max sorted enumerate zip type round abs'.split(' '))
const tokens = /(?<![\p{L}\p{N}_])(?:"[^"\n]*"|'[^'\n]*'|-?\d+(?:\.\d+)?|[A-Za-z_]\w*)(?![\p{L}\p{N}_])|==|!=|>=|<=|\*\*|\/\/|[+*/%<>=]/gu

/** Highlight Python terms inside prose without treating Vietnamese words as code. */
function pythonLessonParts(text: string, example = ''): ReactNode[] {
  const identifiers = new Set(example.match(/\b[A-Za-z_]\w*\b/g) ?? [])
  const parts: ReactNode[] = []
  let cursor = 0
  for (const match of text.matchAll(tokens)) {
    const token = match[0]
    const kind = values.has(token) || /^-?\d/.test(token) ? 'value'
      : /^['"]/.test(token) ? 'string'
      : keywords.has(token) ? 'keyword'
      : builtins.has(token) ? 'function'
      : /^[+*/%<>=!]/.test(token) ? 'operator'
      : identifiers.has(token) ? 'name' : null
    if (!kind) continue
    parts.push(text.slice(cursor, match.index))
    parts.push(<code className={`python-inline-token python-token-${kind}`} key={match.index}>{token}</code>)
    cursor = match.index + token.length
  }
  parts.push(text.slice(cursor))
  return parts
}

export default function PythonLessonText({ text, example = '' }: { text: string; example?: string }) {
  return <>{pythonLessonParts(text, example)}</>
}
