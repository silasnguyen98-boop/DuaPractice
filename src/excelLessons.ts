import lessons from './excelLessons.json'
export const excelCourse='theory/excel'
export const excelTitle='Excel for Data Analyst'
export type ExcelBlock={kind:string;text:string;src?:string;url?:string;source?:string}
export type ExcelLesson={id:string;category:string;title:string;intro:string;goals?:string[];sections:{id:string;title:string;blocks:ExcelBlock[]}[];exercise:string;answer:string;notes:string[];sources:{title:string;url:string}[]}
export const excelLessons:ExcelLesson[]=lessons
