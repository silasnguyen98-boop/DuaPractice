import { sqlSets } from './quiz-content/sql.mjs'
import { excelSets } from './quiz-content/excel.mjs'
import { biSets } from './quiz-content/bi.mjs'
import { pythonSets } from './quiz-content/python.mjs'
import { statsSets } from './quiz-content/stats.mjs'
import { businessSets, challengeSets } from './quiz-content/business.mjs'
import { businessRevision } from './quiz-content/business-revision.mjs'
import { pythonRevision } from './quiz-content/python-revision.mjs'
import { sqlRevision } from './quiz-content/sql-revision.mjs'
import { theoryRevision } from './quiz-content/theory-revision.mjs'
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

const revisions = { ...sqlRevision, ...pythonRevision, ...theoryRevision, ...businessRevision }
const sources = groups.flatMap(([category, icon, sets]) => sets.map(set => ({ ...set, category, icon })))

function makeEdition(set, index, version) {
  return {
    ...set, mode: 'knowledge', position: index + 6, version,
    questions: set.questions.map((question, position) => orderChoices(question, index, position)),
  }
}

export const stockQuizVersions = new Map()
export const newKnowledge = sources.map((set, index) => {
  const revision = revisions[set.id]
  if (!revision) return makeEdition(set, index, 1)
  const { add, prompts } = Array.isArray(revision) ? { add: revision } : revision
  const kept = set.questions
    .filter((_, position) => position >= add.length * 2 || position % 2 === 0)
    .map((question, index) => prompts?.[index] ? { ...question, prompt: prompts[index] } : question)
  stockQuizVersions.set(set.id, makeEdition(set, index, 1))
  return makeEdition({ ...set, questions: [...kept, ...add] }, index, 2)
})
