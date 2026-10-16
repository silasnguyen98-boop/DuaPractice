import { chromium } from 'playwright-core'
import fs from 'node:fs'
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage()
  await page.goto(process.env.SQL_VISUAL_BASE_URL || 'http://127.0.0.1:4173/theory/sql')
  const visuals = await page.evaluate(async () => {
    const topicsPath = '/src/knowledgeTopics.ts'
    const datasetsPath = '/src/theoryDatasets.ts'
    const runtimePath = '/src/sqlRuntime.ts'
    const { knowledgeTopics } = await import(topicsPath)
    const { theoryTables } = await import(datasetsPath)
    const { executeSqlExample } = await import(runtimePath)
    const output = {}
    for (const topic of knowledgeTopics.filter(topic => topic.language === 'sql')) {
      const tables = theoryTables(topic.id)
      const board = (result, name) => ({name, columns: result.columns, rows: result.values})
      const input = tables.map(table => ({name: table.name, columns: table.columns, rows: table.rows}))
      const steps = [{title: 'Bắt đầu từ dữ liệu', description: topic.intro, tables: input, code: ''}]
      for (const [title, description, code] of topic.visualSteps) {
        const results = await executeSqlExample(code, tables)
        const formatted = code.replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|INNER JOIN|LEFT JOIN|UNION ALL|AND) /g, '\n$1 ').replace(/; SELECT /g, ';\n\nSELECT ')
        steps.push({title, description, code: formatted, tables: results.map((r, i) => board(r, results.length > 1 ? `Bước xử lý · bảng ${i + 1}` : 'Bước xử lý'))})
      }
      const results = await executeSqlExample(topic.example, tables)
      steps.push({title: 'Đối chiếu kết quả', description: results.length > 1 ? 'Ví dụ có nhiều câu SELECT. Mỗi bảng dưới đây tương ứng một kết quả, theo thứ tự chạy.' : 'Đây là kết quả của toàn bộ câu lệnh ở phần Chạy thử bên dưới.', code: topic.example, tables: results.map((r,i) => board(r, results.length > 1 ? `Kết quả ${i + 1}` : 'Kết quả'))})
      output[topic.id] = {title: topic.title, steps}
    }
    return output
  })
  fs.writeFileSync(new URL('../src/sqlBasicVisuals.json', import.meta.url), JSON.stringify(visuals, null, 2) + '\n')
  console.log(`Generated ${Object.keys(visuals).length} SQL basic visuals`)
} finally { await browser.close() }
