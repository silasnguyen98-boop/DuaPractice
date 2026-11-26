export type Workbook={sheets:{name:string;rows:(string|number|boolean|null)[][]}[];names?:Record<string,number|string>}
export function evaluateFormula(code:string,workbook:Workbook,defaultSheet?:string):unknown
