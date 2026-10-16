import AdminLearnerDetails from './AdminLearnerDetails'
import LoadingScreen from './LoadingScreen'
import { useEffect, useState, type FormEvent } from 'react'
import { useAuth, type UserRole } from './authState'
type AdminUser = { id: string; name: string; email: string; role: UserRole; disabled?:number; last_login_at: number }
type UserList = { users: AdminUser[]; total: number; page: number; pageSize: number }
const roles: UserRole[] = ['guest', 'student', 'admin']
export default function AdminUsers({ onChanged, reload }: { onChanged: () => void; reload: number }) {
  const { user, refresh } = useAuth()
  const [data, setData] = useState<UserList | null>(null)
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [drafts, setDrafts] = useState<Record<string, UserRole>>({})
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selected,setSelected]=useState<string|null>(null)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setData(null); setError(''); setDrafts({})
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
      const response = await fetch(`/api/admin/users/${encodeURIComponent(target.id)}/role`, { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) })
      if (response.status === 401 || response.status === 403) { setError('Phiên đăng nhập hoặc quyền quản trị đã thay đổi.'); await refresh(); return }
      const result = await response.json() as { user?: AdminUser; error?: string }
      if (!response.ok || !result.user) { setError(result.error || 'Chưa lưu được role. Vui lòng thử lại.'); return }
      setNotice(`Đã đổi quyền của ${target.email} thành ${{guest:'Khách',student:'Học viên',admin:'Quản trị viên'}[result.user.role]}.`)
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
  return <section className="admin-users"><div className="admin-users-heading"><h2>Người dùng</h2>{data && <span>{data.total} tài khoản</span>}</div><form className="admin-users-search" onSubmit={submitSearch}><input aria-label="Tìm người dùng" placeholder="Tìm theo tên hoặc email" value={query} onChange={event => setQuery(event.target.value)}/><button type="submit">Tìm kiếm</button></form>
    {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    {!data && !error ? <LoadingScreen compact message="Đang tải người dùng…"/> : data && <><div className="admin-users-scroll"><table className="admin-users-table"><thead><tr><th scope="col">Người dùng</th><th scope="col">Đăng nhập gần nhất</th><th scope="col">Quyền truy cập</th><th scope="col">Thao tác</th></tr></thead><tbody>{data.users.map(target => <tr key={target.id}><td><strong>{target.name}{target.id === user?.id ? ' (Bạn)' : ''}</strong><span>{target.email}</span>{Boolean(target.disabled)&&<small className="admin-account-locked">Đã khóa</small>}</td><td>{new Date(target.last_login_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</td><td><select aria-label={`Role của ${target.email}`} value={drafts[target.id] || target.role} disabled={saving !== null} onChange={event => setDrafts(current => ({ ...current, [target.id]: event.target.value as UserRole }))}>{roles.map(role => <option key={role} value={role}>{{guest:'Khách',student:'Học viên',admin:'Quản trị viên'}[role]}</option>)}</select></td><td><div className="admin-user-actions"><button onClick={()=>setSelected(target.id)} aria-label={`Xem hồ sơ ${target.email}`}>Hồ sơ</button><button disabled={saving !== null || !drafts[target.id] || drafts[target.id] === target.role} onClick={() => void save(target)} aria-label={`Lưu role của ${target.email}`}>{saving === target.id ? 'Đang lưu…' : 'Lưu quyền'}</button><button disabled={saving!==null||target.id===user?.id} onClick={()=>void toggleAccount(target)} aria-label={`${target.disabled?'Mở khóa':'Khóa'} ${target.email}`}>{target.disabled?'Mở khóa':'Khóa tài khoản'}</button></div></td></tr>)}</tbody></table></div>{data.users.length === 0 && <p>Không tìm thấy người dùng.</p>}<div className="admin-pagination"><button disabled={page <= 1 || saving !== null} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page} / {Math.max(1, Math.ceil(data.total / data.pageSize))}</span><button disabled={page * data.pageSize >= data.total || saving !== null} onClick={() => setPage(value => value + 1)}>Trang sau</button></div></>}
    {selected&&<AdminLearnerDetails id={selected} reload={reload} onClose={()=>setSelected(null)}/>}
  </section>
}
