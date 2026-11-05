export function vietnamDay(timestamp: number): string
export function learningCalendarSummary(entries: {course:string;lesson:string;completed:boolean;completedAt?:number|null}[], today:string): {counts:Record<string,number>;streak:number;longest:number}
