export type StatisticsPythonFormula = {
  title: string
  latex: string
  explanation: string
  optional?: true
}

export type StatisticsPythonLessonContent = {
  title: string
  intro: string
  overview: {concept: string; why: string; steps: [string, string, string]}
  sections: {title: string; text: string}[]
  formulas: StatisticsPythonFormula[]
  worked: {title: string; steps: string[]; conclusion: string}
  example: string
  next?: string
}
