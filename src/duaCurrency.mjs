// Integer wallet/API amounts are tenths of a DUA. Never divide persisted balances.
export const duaScale=10
export const duaUnitVersion='20261107-dua-10-to-1'
const full=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:0})
const compact=new Intl.NumberFormat('vi-VN',{notation:'compact',maximumFractionDigits:0})
export const duaAmount=minor=>minor/duaScale
export const formatDua=minor=>full.format(duaAmount(minor))
export const formatDuaCompact=minor=>Math.abs(duaAmount(minor))>=100000?compact.format(duaAmount(minor)):formatDua(minor)
export function duaMinor(value){
 const text=String(value).trim().replace(',','.')
 if(!/^\d+(?:\.\d)?$/.test(text))throw Error('Nhập số DUA hợp lệ, tối đa một chữ số thập phân.')
 const [whole,fraction='0']=text.split('.'),minor=Number(whole)*duaScale+Number(fraction)
 if(!Number.isSafeInteger(minor))throw Error('Số DUA quá lớn.')
 return minor
}
// Only for one-time conversion of historical system-generated labels.
export function convertLegacyDuaText(value){
 if(typeof value!=='string')return value
 return value.replace(/((?<![\p{L}\d])\d+(?:\.\d{3})*(?:,\d+)?)(\s*DUA(?: Coins)?\b)(?!\s*Edu\b)/gu,(_,number,suffix)=>formatDua(Number(number.replaceAll('.','').replace(',','.')))+suffix)
}

// Display stored DUA labels without altering their underlying transaction amounts.
export function roundDuaText(value){
 if(typeof value!=='string')return value
 return value.replace(/(\d+(?:\.\d{3})*,\d+)(\s*DUA(?: Coins)?\b)(?!\s*Edu\b)/gu,(_,number,suffix)=>full.format(Number(number.replaceAll('.','').replace(',','.')))+suffix)
}
