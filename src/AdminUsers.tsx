import AccountTierBadge from './AccountTierBadge'
import AdminLearnerDetails from './AdminLearnerDetails'
import LoadingScreen from './LoadingScreen'
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth, type UserRole } from './authState'
type AdminUser = { id: string; name: string; email: string; role: UserRole; isMod?: boolean; disabled?:number; last_login_at: number; proGrantedAt?:number|null; proExpiresAt?:number|null; proDurationMonths?:number|null }
type UserList = { users: AdminUser[]; total: number; page: number; pageSize: number }
const roleLabels = {guest:'Guest — Free', plus:'Plus — Tự học và thực hành', student:'Pro — Học viên', admin:'Quản trị viên'}
const roles: UserRole[] = ['guest', 'plus', 'student', 'admin']
export default function AdminUsers({ onChanged, reload }: { onChanged: () => void; reload: number }) {
  const { user, refresh } = useAuth()
  const [data, setData] = useState<UserList | null>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [drafts, setDrafts] = useState<Record<string, UserRole>>({})
  const [durations,setDurations]=useState<Record<string,number>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selected,setSelected]=useState<string|null>(null)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setData(null); setError(''); setDrafts({}); setDurations({})
      try {
        const response = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}&page=${page}`, { credentials: 'same-origin', cache: 'no-store', signal: controller.signal })
        if (response.status === 401 || response.status === 403) { await refresh(); return }
        if (!response.ok) throw new Error('USERS_UNAVAILABLE')
        const result = await response.json() as UserList
        if (!controller.signal.aborted) setData(result)
      } catch { if (!controller.signal.aborted) setError('Chưa tải được danh sách người dùng. Vui lòng làm mới.') }
    }
    void load()
    return () => controller.abort()
  }, [search, page, reload, refresh])
  function submitSearch(event: FormEvent) { event.preventDefault(); setPage(1); setSearch(query.trim()); setNotice('') }
  async function save(target: AdminUser) {
    const role = drafts[target.id] || target.role
    setSaving(target.id); setError(''); setNotice('')
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(target.id)}/role`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role, ...(role==='student'?{durationMonths:durations[target.id]??12}:{}) }) })
      if (response.status === 401 || response.status === 403) { setError('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.'); await refresh(); return }
      const result = await response.json() as { user?: AdminUser; error?: string }
      if (!response.ok || !result.user) { setError(result.error || 'Chưa lưu được role. Vui lòng thử lại.'); return }
      setNotice(result.user.role==='student'?`Đã cấp Pro cho ${target.email} đến ${new Date(result.user.proExpiresAt!).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}.`:`Đã đổi quyền của ${target.email} thành ${roleLabels[result.user.role]}.`)
      onChanged()
      if (target.id === user?.id) await refresh()
    } catch { setError('Chưa lưu được role. Vui lòng thử lại.') }
    finally { setSaving(null) }
  }
  async function toggleAccount(target:AdminUser){
    setSaving(target.id);setError('');setNotice('')
    try{
      const response=await fetch(`/api/admin/users/${encodeURIComponent(target.id)}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({disabled:!target.disabled})})
      if(response.status===401||response.status===403)void refresh()
      if(!response.ok)throw Error((await response.json()).error||'Chưa đổi được trạng thái tài khoản.')
      setNotice(target.disabled?'Đã mở lại tài khoản.':'Đã khóa tài khoản và kết thúc các phiên đăng nhập.');onChanged()
    }catch(e){setError(e instanceof Error?e.message:'Chưa lưu được thay đổi.')}
    finally{setSaving(null)}
  }
  async function toggleModerator(target: AdminUser) {
    setSaving(target.id); setError(''); setNotice('')
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(target.id)}/moderator`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isMod: !target.isMod }),
      })
      if (response.status === 401 || response.status === 403) void refresh()
      const result = await response.json() as { isMod?: boolean; error?: string }
      if (!response.ok) throw Error(result.error || 'Chưa lưu được quyền Mod.')
      setNotice(result.isMod ? `Đã cấp quyền Mod cho ${target.email}.` : `Đã thu hồi quyền Mod của ${target.email}.`)
      onChanged()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Chưa lưu được quyền Mod.')
    } finally {
      setSaving(null)
    }
  }
  return <section className="admin-users"><div className="admin-users-heading"><h2>Người dùng</h2>{data && <span>{data.total} tài khoản</span>}</div><p className="admin-tier-help">Plus mở các lớp tự học và bài thực hành. Pro có thời hạn 1, 3, 6 tháng hoặc 1 năm và tự chuyển về Free khi hết hạn. Cấp lại Pro sẽ tính thời hạn mới từ lúc lưu. Tài khoản Pro cũ chưa có thời hạn vẫn giữ quyền cho đến khi được cấp lại.</p><form className="admin-users-search" onSubmit={submitSearch}><input aria-label="Tìm người dùng" placeholder="Tìm theo tên hoặc email" value={query} onChange={event => setQuery(event.target.value)}/><button type="submit">Tìm kiếm</button></form>
    {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    {!data && !error ? <LoadingScreen compact message="Đang tải người dùng…"/> : data && <><div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th scope="col">Người dùng</th><th scope="col">Đăng nhập gần nhất</th><th scope="col">Quyền truy cập</th><th scope="col">Thời hạn Pro</th><th scope="col">Thao tác</th></tr></thead><tbody>{data.users.map(target => <tr key={target.id}><td><strong>{target.name} <AccountTierBadge role={target.role}/>{target.id === user?.id ? ' (Bạn)' : ''}</strong><span>{target.email}</span>{target.isMod && <small>Mod</small>}{Boolean(target.disabled)&&<small className="admin-account-locked">Đã khóa</small>}</td><td>{new Date(target.last_login_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</td><td><select aria-label={`Role của ${target.email}`} value={drafts[target.id] || target.role} disabled={saving !== null} onChange={event => setDrafts(current => ({ ...current, [target.id]: event.target.value as UserRole }))}>{roles.map(role => <option key={role} value={role}>{roleLabels[role]}</option>)}</select></td><td><div className="admin-pro-membership">{(drafts[target.id]||target.role)==='student'&&<select aria-label={`Thời hạn Pro của ${target.email}`} value={durations[target.id]??(target.role==='student'?'':12)} disabled={saving!==null} onChange={event=>setDurations(current=>({...current,[target.id]:Number(event.target.value)}))}>{target.role==='student'&&<option value="" disabled>Chọn thời hạn cấp lại</option>}{[1,3,6,12].map(months=><option key={months} value={months}>{months===12?'1 năm':`${months} tháng`}</option>)}</select>}{target.proDurationMonths&&<small>Thời hạn: {target.proDurationMonths===12?'1 năm':`${target.proDurationMonths} tháng`}</small>}{target.proGrantedAt&&<small>Cấp lúc: {new Date(target.proGrantedAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</small>}{target.proExpiresAt?<small>Hết hạn: {new Date(target.proExpiresAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</small>:target.role==='student'?<small>Pro cũ · Chưa thiết lập thời hạn</small>:<small>—</small>}</div></td><td><div className="admin-user-actions"><button onClick={()=>setSelected(target.id)} aria-label={`Xem hồ sơ ${target.email}`}>Hồ sơ</button><button disabled={saving !== null || ((!drafts[target.id] || drafts[target.id] === target.role) && !((drafts[target.id]||target.role)==='student'&&durations[target.id]))} onClick={() => void save(target)} aria-label={`Lưu role của ${target.email}`}>{saving === target.id ? 'Đang lưu…' : target.role==='student'&&(drafts[target.id]||target.role)==='student'?'Cấp lại Pro':'Lưu quyền'}</button>{target.role !== 'admin' && <button disabled={saving !== null} onClick={() => void toggleModerator(target)}>{target.isMod ? 'Thu hồi Mod' : 'Cấp quyền Mod'}</button>}<button disabled={saving!==null||target.id===user?.id} onClick={()=>void toggleAccount(target)} aria-label={`${target.disabled?'Mở khóa':'Khóa'} ${target.email}`}>{target.disabled?'Mở khóa':'Khóa tài khoản'}</button></div></td></tr>)}</tbody></table></div>{data.users.length === 0 && <p>Không tìm thấy người dùng.</p>}<div className="admin-pagination"><button disabled={page <= 1 || saving !== null} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span><button disabled={page * data.pageSize >= data.total || saving !== null} onClick={() => setPage(value => value + 1)}>Trang sau</button></div></>}
    {selected&&<AdminLearnerDetails id={selected} reload={reload} onClose={()=>setSelected(null)}/>}
  </section>
}
