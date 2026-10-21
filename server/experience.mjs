import {readFileSync} from 'node:fs'
export const experienceRules=JSON.parse(readFileSync(new URL('../src/experienceRules.json',import.meta.url),'utf8'))
export const lessonXP=course=>course.startsWith('practice/')?experienceRules.practice:experienceRules.knowledge
export const levelFromXP=xp=>1+Math.floor(Math.max(0,xp??0)/experienceRules.perLevel)
