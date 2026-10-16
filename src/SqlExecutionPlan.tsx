import { useMemo } from 'react'
export default function SqlExecutionPlan({ xml }: { xml: string }) {
  const operators = useMemo(() => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml')
    return Array.from(doc.getElementsByTagName('RelOp')).map(node => {
      const object = node.getElementsByTagName('Object')[0]
      const runtime = node.getElementsByTagName('RunTimeCountersPerThread')[0]
      return { physical: node.getAttribute('PhysicalOp'), logical: node.getAttribute('LogicalOp'), estimated: node.getAttribute('EstimateRows'), actual: runtime?.getAttribute('ActualRows') ?? '—', object: [object?.getAttribute('Table'), object?.getAttribute('Index')].filter(Boolean).join(' · ') || '—' }
    })
  }, [xml])
  return <details className="sql-execution-plan" open><summary>Execution plan · SQL Server</summary><p>Plan do engine trả về. Dataset nhỏ có thể chọn Scan ngay cả khi đã tạo index; đối chiếu toán tử và số dòng thay vì chỉ đo thời gian.</p><div className="dataset-scroll"><table><thead><tr><th>Toán tử</th><th>Đối tượng</th><th>Dòng ước tính</th><th>Dòng thực tế</th></tr></thead><tbody>{operators.map((op,i)=><tr key={i}><td title={op.logical ?? ''}>{op.physical}</td><td>{op.object}</td><td>{op.estimated}</td><td>{op.actual}</td></tr>)}</tbody></table></div><a href={`data:application/xml;charset=utf-8,${encodeURIComponent(xml)}`} download="sql-execution-plan.sqlplan">Tải execution plan (.sqlplan)</a></details>
}
