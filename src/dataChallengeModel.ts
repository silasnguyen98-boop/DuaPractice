import config from '../shared/data-challenge.json'

export const {rubric, maxDomainLength, maxRewardLength} = config
export const challengesApi = '/api/data-challenges'
export const adminChallengesApi = '/api/admin/data-challenges'

export const challengeStatuses = {
  draft:'Bản nháp', upcoming:'Sắp diễn ra', open:'Đang diễn ra', grading:'Đang chấm điểm', finished:'Đã kết thúc', deleted:'Đã xóa',
} as const
export type ChallengeStatus = keyof typeof challengeStatuses
export const learnerStatuses = {
  registered:'Đã đăng ký', submitted:'Đã nộp bài', waiting:'Chờ kết quả', result:'Đã có kết quả',
} as const
export type ChallengeSettings = {
  title:string; summary:string; level:string; startsAt:number; endsAt:number; resultsAt:number;
  briefUrl:string; datasetUrl:string; submissionGuideUrl:string; domain:string; reward:string;
}
type ChallengeStats = {
  joined:number; submitted:number; completionRate:number|null; average:number|null;
}
export type ChallengeSummary = Omit<ChallengeSettings,'briefUrl'|'datasetUrl'|'submissionGuideUrl'> & {
  id:number; status:ChallengeStatus; stats:ChallengeStats;
}
export type ChallengeGrade = {total:number; scores:Record<string,number>; comment:string}
export type LearnerChallenge = ChallengeSummary & Pick<ChallengeSettings,'briefUrl'|'datasetUrl'|'submissionGuideUrl'> & {
  hasDataset:boolean; serverTime:number;
  own:{status:keyof typeof learnerStatuses; submittedAt:number|null; url:string|null;
    grade:ChallengeGrade|null; feedback:string|null} | null;
  leaderboard:{entries:{rank:number;name:string;score:number}[]; current:{rank:number;score:number}|null; total:number};
}
export type AdminChallengeSummary = ChallengeSummary & ChallengeSettings & {
  revision:number;
  stats:ChallengeStats & {
    graded:number; views:number; viewers:number; feedbacks:number;
    participationRate:number|null; repeatRate:number|null; feedbackRate:number|null;
  };
}
export type AdminChallengeEntry = {
  id:number; name:string; submittedAt:number|null; url:string|null;
  scores:Record<string,number>|null; total:number|null; comment:string|null; feedback:string|null; revision:number;
}
export type AdminChallenge = AdminChallengeSummary & {entries:AdminChallengeEntry[]; canPublishResults:boolean;serverTime:number}

export function nextChallengeUpdate(data:Pick<AdminChallenge,'status'|'startsAt'|'endsAt'|'resultsAt'|'serverTime'>) {
  const next = data.status === 'upcoming' ? data.startsAt
    : data.status === 'open' ? data.endsAt : data.status === 'grading' ? data.resultsAt : 0
  return next > data.serverTime ? Math.min(2147483647,next-data.serverTime+100) : null
}

const vietnamTime = 'Asia/Ho_Chi_Minh'
const dateTime = new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:vietnamTime})
const dateOnly = new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:vietnamTime})
const number = new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1})
const pct = new Intl.NumberFormat('vi-VN',{style:'percent',maximumFractionDigits:1})
export const formatChallengeDate = (time:number) => dateTime.format(time)
export const formatChallengeDates = (start:number,end:number) => dateOnly.formatRange(start,end-1)
export const challengeNumber = (id:number) => `#${String(id).padStart(3,'0')}`
export const formatChallengeNumber = (value:number|null) => value === null ? '—' : number.format(value)
export const formatChallengeRate = (value:number|null) => value === null ? '—' : pct.format(value)

export function challengeDateInput(time:number) {
  // datetime-local displays the wall time without converting to the browser timezone.
  return time ? new Date(time + 7*60*60*1000).toISOString().slice(0,16) : ''
}

export async function challengeRequest<T>(url:string, options?:RequestInit):Promise<T> {
  const response = await fetch(url,{...options,credentials:'same-origin',cache:'no-store'})
  if (response.ok) return response.json() as Promise<T>
  const content = await response.json().catch(()=>null) as {error?:string}|null
  throw new Error(content?.error ?? (response.status === 413 ? 'Nội dung gửi quá dài.' : 'Chưa kết nối được. Vui lòng thử lại.'))
}

export function postChallenge<T>(url:string, data?:unknown) {
  const options:RequestInit = {method:'POST'}
  if (data !== undefined) {
    options.headers = {'Content-Type':'application/json'}
    options.body = JSON.stringify(data)
  }
  return challengeRequest<T>(url,options)
}
