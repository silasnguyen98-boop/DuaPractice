export const churnExample = [
  { id: 'KH01', score: .92, actual: 1 }, { id: 'KH02', score: .81, actual: 1 },
  { id: 'KH03', score: .73, actual: 0 }, { id: 'KH04', score: .64, actual: 1 },
  { id: 'KH05', score: .55, actual: 0 }, { id: 'KH06', score: .46, actual: 1 },
  { id: 'KH07', score: .38, actual: 0 }, { id: 'KH08', score: .27, actual: 0 },
  { id: 'KH09', score: .18, actual: 1 }, { id: 'KH10', score: .09, actual: 0 },
]
export function classificationMetrics(threshold: number) {
  let tp = 0, fp = 0, fn = 0, tn = 0
  for (const point of churnExample) {
    if (point.score >= threshold) { if (point.actual) tp++; else fp++ }
    else { if (point.actual) fn++; else tn++ }
  }
  const precision = tp+fp ? tp/(tp+fp) : null
  const recall = tp/(tp+fn)
  const f1 = 2*tp+fp+fn ? 2*tp/(2*tp+fp+fn) : null
  return { tp, fp, fn, tn, precision, recall, f1, accuracy: (tp+tn)/churnExample.length }
}
export function regressionMetrics(actual: number[], predicted: number[]) {
  const n = actual.length
  const average = actual.reduce((a,b)=>a+b,0)/n
  const errors = actual.map((value,i)=>value-predicted[i])
  const sse = errors.reduce((a,b)=>a+b*b,0)
  const sst = actual.reduce((a,b)=>a+(b-average)**2,0)
  return { errors, mae: errors.reduce((a,b)=>a+Math.abs(b),0)/n, rmse: Math.sqrt(sse/n), r2: sst ? 1-sse/sst : null }
}
export type MlPoint = { x: number; y: number }
export const clusterPoints: MlPoint[] = [{x:1,y:2},{x:2,y:1},{x:2,y:3},{x:3,y:2},{x:7,y:8},{x:8,y:7},{x:8,y:9},{x:9,y:8}]
export function kmeansStep(points: MlPoint[], centers: MlPoint[]) {
  const labels = points.map(point => centers.reduce((best, center, i) => (point.x-center.x)**2+(point.y-center.y)**2 < (point.x-centers[best].x)**2+(point.y-centers[best].y)**2 ? i : best, 0))
  const next = centers.map((center,i)=>{const members=points.filter((_,j)=>labels[j]===i);return members.length?{x:members.reduce((a,p)=>a+p.x,0)/members.length,y:members.reduce((a,p)=>a+p.y,0)/members.length}:center})
  return { labels, centers: next }
}
