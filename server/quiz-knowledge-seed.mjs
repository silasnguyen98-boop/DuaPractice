import { sqlSets } from './quiz-content/sql.mjs'
import { excelSets } from './quiz-content/excel.mjs'
import { biSets } from './quiz-content/bi.mjs'
import { pythonSets } from './quiz-content/python.mjs'
import { statsSets } from './quiz-content/stats.mjs'
import { businessSets, challengeSets } from './quiz-content/business.mjs'
import { orderChoices } from './quiz-content/helpers.mjs'

const groups = [
  ['SQL', 'database', sqlSets],
  ['Excel & Power Query', 'table', excelSets],
  ['Power BI & Trực quan hóa', 'chart', biSets],
  ['Python', 'brain', pythonSets],
  ['Toán & Thống kê', 'compass', statsSets],
  ['Business Analytics', 'briefcase', businessSets],
  ['Thử thách phân tích', 'fingerprint', challengeSets],
]

export const newKnowledge = groups
  .flatMap(([category, icon, sets]) => sets.map(set => ({ ...set, category, icon })))
  .map((set, index) => ({
    ...set,
    mode: 'knowledge',
    position: index + 6,
    version: 1,
    questions: set.questions.map((question, position) => orderChoices(question, index, position)),
  }))
