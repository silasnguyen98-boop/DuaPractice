import data from './thinkingFoundationCourses.json'
import type {ThinkingCharacterScene} from './thinkingCharactersContent'
export type ThinkingFoundationSlug='data-storytelling'|'business-thinking'|'kpi-metrics'
export type ThinkingFoundationLesson={
 id:string;title:string;category:string;intro:string;goals:string[];sections:{title:string;text:string}[]
 detail:{explanation:{title:string;text:string};worked:{title:string;text:string};pitfall:string;table:{caption:string;columns:string[];rows:(string|number)[][]};conclusion:string;tableGuide?:string;application?:string;bridge?:string}
 story:{scene:ThinkingCharacterScene;question:string;answer:string;description:string}
 visual:{title:string;unit:string;labelColumn:number;valueColumns:number[];rowIndices?:number[];note:string;kind:'bars'|'line'}
}
export type ThinkingFoundationCourseData={id:string;slug:ThinkingFoundationSlug;title:string;description:string;chapters:string[];introduction:{title:string;paragraphs:string[]};lessons:ThinkingFoundationLesson[]}
export const thinkingFoundationCourses=data as ThinkingFoundationCourseData[]
export function thinkingFoundationCourse(slug:ThinkingFoundationSlug){return thinkingFoundationCourses.find(course=>course.slug===slug)!}
