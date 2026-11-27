export const q = (prompt, answer, distractors, explanation, context) => ({ prompt, answer: String(answer), distractors: distractors.map(String), explanation, ...(context && { context }) })
export const code = text => ({ type: 'code', text })
export const table = (columns, rows) => ({ type: 'table', columns, rows })
export const chart = (title, values) => ({ type: 'chart', title, points: values.map(([label, value]) => ({ label, value })) })
export const variants = (...writers) => writers.flatMap((writer, index) => [writer(0, index), writer(1, index)])
export const num = (prompt, answer, distractors, explanation, context) => q(prompt, answer, distractors, explanation, context)
export const pct = value => `${Number(value.toFixed(2)).toLocaleString('vi-VN')}%`
export const rates = (prompt, answer, distractors, explanation, context) => q(prompt, pct(answer), distractors.map(pct), explanation, context)
export const set = (id, title, level, description, questions) => ({ id, title, level, description, questions })
export function orderChoices({ answer, distractors, ...item }, quizIndex, index) {
  const correct = (index * 3 + quizIndex + Math.floor(index / 4)) % 4
  const options = [...distractors]
  options.splice(correct, 0, answer)
  return { ...item, options, correct }
}
export function items(lines) {
  return lines.trim().split('\n').map(line => {
    const [prompt, correct, first, second, third, explanation] = line.trim().split('|')
    return q(prompt, correct, [first, second, third], explanation)
  })
}
