import data from './interviewHandbookLessons.json'
export const interviewHandbookCourse='theory/da-interview-intern'
export const interviewHandbookTitle='DA Interview Handbook - Intern'
export type InterviewSection={title:string;paragraphs?:string[];dialogue?:{speaker:string;text:string}[];bullets?:string[];code?:string;example?:{question:string;answer:string;note:string};table?:{columns:string[];rows:string[][]}}
export type InterviewLesson={id:string;title:string;category:string;duration:string;intro:string;takeaway:string;sections:InterviewSection[];checklist:string[];practice:{prompt:string;answer:string}[];opening:{question:string;answer:string;description:string}}
export const interviewHandbookLessons:InterviewLesson[]=data
