import { test, expect } from '@playwright/test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import PythonLessonText from '../src/PythonLessonText'

test('lesson prose distinguishes values, keywords, names and operators', () => {
  const html = renderToStaticMarkup(createElement(PythonLessonText, {
    text: 'Nếu score >= 8 thì True, còn False. Dùng if để kiểm tra.', example: 'score = 8',
  }))
  expect(html).toContain('python-token-name">score</code>')
  expect(html).toContain('python-token-operator">&gt;=</code>')
  for (const value of ['8', 'True', 'False']) expect(html).toContain(`python-token-value">${value}</code>`)
  expect(html).toContain('python-token-keyword">if</code>')
  expect(html).toContain('để kiểm tra.')
})
test('Vietnamese words and numbers inside identifiers remain intact', () => {
  const html = renderToStaticMarkup(createElement(PythonLessonText, { text: 'Phân biệt phép gán với so sánh. cột2 và điểm8.' }))
  expect(html).toBe('Phân biệt phép gán với so sánh. cột2 và điểm8.')
})
