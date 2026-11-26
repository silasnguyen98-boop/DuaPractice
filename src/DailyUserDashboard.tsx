import {useEffect, useState} from 'react'
import {AccountButton, GoogleSignIn} from './AuthContext'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
import './DailyUserDashboard.css'

type DailyMetrics = {
  date: string
  newUsers: number
  totalUsers: number
  dailyActiveUsers: number | null
}

const formatNumber = (value: number | null) => value?.toLocaleString('vi-VN') ?? '—'
const formatDate = (date: string) => date.split('-').reverse().join('/')

function DailyChart({title, rows, metric}: {
  title: string
  rows: DailyMetrics[]
  metric: 'newUsers' | 'dailyActiveUsers'
}) {
  const maximum = Math.max(1, ...rows.map(row => row[metric] ?? 0))
  return <section className="daily-dashboard-panel">
    <h2>{title}</h2>
    <div className="daily-dashboard-chart" role="group" aria-label={title}>
      {rows.map(row => {
        const value = row[metric]
        const label = `${formatDate(row.date)} · ${value === null ? 'Chưa có dữ liệu' : formatNumber(value)}`
        return <div key={row.date} className="daily-dashboard-bar" tabIndex={0} aria-label={label}>
          {value !== null && <span style={{height: `${Math.max(1, value / maximum * 100)}%`}}/>}
          <span className="daily-dashboard-tooltip" aria-hidden="true">{label}</span>
        </div>
      })}
    </div>
    <div className="daily-dashboard-dates"><span>{formatDate(rows[0].date)}</span><span>{formatDate(rows[rows.length - 1].date)}</span></div>
  </section>
}

export default function DailyUserDashboard() {
  const {user, loading} = useAuth()
  const userId = user?.id
  const canView = user?.role === 'admin' || user?.isMod === true
  const [report, setReport] = useState<{userId: string; rows: DailyMetrics[]} | null>(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    document.title = 'Dashboard người dùng · DUA Edu'
  }, [])

  useEffect(() => {
    setReport(null)
    setError('')
    if (!userId || !canView) return
    const controller = new AbortController()
    async function load(id: string) {
      try {
        const response = await fetch('/api/dashboard/daily-user-metrics', {
          cache: 'no-store',
          signal: controller.signal,
        })
        const body = await response.json() as {rows?: DailyMetrics[]; error?: string}
        if (!response.ok || !Array.isArray(body.rows)) {
          throw Error(body.error || 'Chưa tải được báo cáo.')
        }
        if (!controller.signal.aborted) setReport({userId: id, rows: body.rows})
      } catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : 'Chưa tải được báo cáo.')
        }
      }
    }

    void load(userId)
    return () => controller.abort()
  }, [userId, canView, version])

  const rows = report?.userId === userId ? report?.rows : undefined
  const latest = rows?.at(-1)
  const recent = rows?.slice(-30) ?? []

  return <div className="daily-dashboard">
    <header className="daily-dashboard-nav">
      <a href="/">DUA Edu</a>
      <AccountButton/>
    </header>
    <main className="daily-dashboard-main">
      <h1>Dashboard người dùng</h1>
      {loading ? <LoadingScreen message="Đang kiểm tra đăng nhập…"/> :
        !user ? <section className="daily-dashboard-panel"><p>Đăng nhập bằng tài khoản Admin hoặc Mod để xem báo cáo.</p><GoogleSignIn/></section> :
        !canView ? <p>Báo cáo dành cho Admin và Mod.</p> :
        error ? <section className="daily-dashboard-panel"><p role="alert">{error}</p><button type="button" onClick={() => setVersion(value => value + 1)}>Thử lại</button></section> :
        !rows ? <LoadingScreen message="Đang tải báo cáo…"/> :
        !latest ? <p>Chưa có dữ liệu cho ngày đã kết thúc.</p> :
        <>
          <p>Dữ liệu đến hết ngày {formatDate(latest.date)} · Giờ Việt Nam</p>
          <dl className="daily-dashboard-summary">
            <div><dt>New Users</dt><dd>{formatNumber(latest.newUsers)}</dd></div>
            <div><dt>Total Users</dt><dd>{formatNumber(latest.totalUsers)}</dd></div>
            <div><dt>Daily Active Users (DAU)</dt><dd>{formatNumber(latest.dailyActiveUsers)}</dd></div>
          </dl>
          <div className="daily-dashboard-charts">
            <DailyChart title="New Users · 30 ngày gần nhất" rows={recent} metric="newUsers"/>
            <DailyChart title="DAU · 30 ngày gần nhất" rows={recent} metric="dailyActiveUsers"/>
          </div>
          <section className="daily-dashboard-panel">
            <h2>Số liệu theo ngày</h2>
            <p>DAU đếm tài khoản có phiên đăng nhập khi mở ứng dụng, mỗi tài khoản một lần mỗi ngày. Dấu — biểu thị ngày chưa có dữ liệu.</p>
            <div className="daily-dashboard-table">
              <table>
                <thead><tr><th scope="col">Date</th><th scope="col">New Users</th><th scope="col">Total Users</th><th scope="col">DAU</th></tr></thead>
                <tbody>{[...rows].reverse().map(row => <tr key={row.date}>
                  <th scope="row">{formatDate(row.date)}</th>
                  <td>{formatNumber(row.newUsers)}</td>
                  <td>{formatNumber(row.totalUsers)}</td>
                  <td>{formatNumber(row.dailyActiveUsers)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </section>
        </>}
    </main>
  </div>
}
