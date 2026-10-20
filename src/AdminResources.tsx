import {useState} from 'react'
import {useAuth} from './authState'
import LoadingScreen from './LoadingScreen'
import {resourceCategories, type Resource, type ResourceDraft} from './resourceModel'
import useResources from './useResources'
import './Resources.css'

const empty = (): ResourceDraft => ({title:'', description:'', category:'dataset', source:'', viewUrl:'', downloadUrl:'', visible:true, sortOrder:0})
export default function AdminResources({reload}: {reload: number}) {
  const {refresh} = useAuth()
  const [draft, setDraft] = useState<ResourceDraft>(empty), [selected, setSelected] = useState<string | null>(null)
  const [search, setSearch] = useState(''), [query, setQuery] = useState(''), [category, setCategory] = useState('')
  const [page, setPage] = useState(1), [version, setVersion] = useState(0)
  const [saving, setSaving] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState(''), [deleting, setDeleting] = useState(false)
  const {data, loading, error: loadError} = useResources(true, reload + version, search, category, page)
  function select(resource?: Resource) {
    setSelected(resource?.id ?? null); setDraft(resource ?? empty()); setDeleting(false); setError(''); setNotice('')
  }
  async function save(remove = false) {
    if (!remove && !draft.viewUrl.trim() && !draft.downloadUrl.trim()) {setError('Hãy nhập ít nhất một link xem hoặc link tải.'); return}
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch(`/api/admin/resources${selected ? `/${selected}` : ''}`, {method:remove ? 'DELETE' : selected ? 'PATCH' : 'POST', headers:{'Content-Type':'application/json'}, ...(!remove ? {body:JSON.stringify(draft)} : {})})
      if (response.status === 401 || response.status === 403) void refresh()
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Chưa lưu được tài nguyên. Vui lòng thử lại.')
      setNotice(remove ? 'Đã xóa tài nguyên.' : 'Đã lưu tài nguyên.'); setDeleting(false)
      if (remove) {setSelected(null); setDraft(empty())}
      else setSelected(result.id)
      setPage(1); setVersion(value => value + 1)
    } catch (failure) {setError(failure instanceof Error ? failure.message : 'Chưa lưu được tài nguyên.')}
    finally {setSaving(false)}
  }
  return <section aria-label="Quản lý tài nguyên">
    <button className="resource-admin-new" disabled={saving} onClick={() => select()}>Thêm tài nguyên</button>
    <div className="resources-toolbar"><label>Loại tài nguyên<select aria-label="Lọc tài nguyên quản trị" value={category} disabled={saving} onChange={event => {setCategory(event.target.value); setPage(1)}}><option value="">Tất cả</option>{Object.entries(resourceCategories).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label><form onSubmit={event => {event.preventDefault(); setSearch(query.trim()); setPage(1)}}><input aria-label="Tìm tài nguyên quản trị" placeholder="Tìm tên, mô tả hoặc tác giả" value={query} onChange={event => setQuery(event.target.value)} disabled={saving}/><button disabled={saving}>Tìm kiếm</button></form></div>
    {error && <p role="alert" className="auth-error">{error}</p>}{notice && <p role="status" className="admin-notice">{notice}</p>}
    <div className="resource-admin-layout"><div>{loading ? <LoadingScreen compact message="Đang tải tài nguyên…"/> : loadError ? <p role="alert">{loadError}</p> : data && <><p>{data.total} tài nguyên</p><nav className="resource-admin-list" aria-label="Danh sách tài nguyên">{data.resources.map(resource => <button key={resource.id} disabled={saving} aria-pressed={selected === resource.id} onClick={() => select(resource)}><strong>{resource.title}</strong><small>{resourceCategories[resource.category]} · {resource.visible ? 'Đang hiển thị' : 'Đã ẩn'}</small></button>)}</nav>{!data.resources.length && <p>Chưa có tài nguyên phù hợp.</p>}{data.total > data.pageSize && <div className="resource-pagination"><button disabled={saving || page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page} / {Math.ceil(data.total / data.pageSize)}</span><button disabled={saving || page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button></div>}</>}</div>
      <form className="resource-editor" aria-label="Thông tin tài nguyên" onSubmit={event => {event.preventDefault(); void save()}}><h2>{selected ? 'Sửa tài nguyên' : 'Thêm tài nguyên'}</h2><fieldset disabled={saving}>
        <label>Tên tài nguyên<input required maxLength={160} value={draft.title} onChange={event => setDraft({...draft, title:event.target.value})}/></label>
        <label>Loại tài nguyên<select value={draft.category} onChange={event => setDraft({...draft, category:event.target.value as ResourceDraft['category']})}>{Object.entries(resourceCategories).map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <label>Mô tả<textarea rows={4} maxLength={2000} value={draft.description} onChange={event => setDraft({...draft, description:event.target.value})}/></label>
        <label>Nguồn / tác giả<input maxLength={160} value={draft.source} onChange={event => setDraft({...draft, source:event.target.value})}/></label>
        <label>Link xem bên ngoài<input type="url" maxLength={2048} placeholder="https://…" value={draft.viewUrl} onChange={event => setDraft({...draft, viewUrl:event.target.value})}/></label>
        <label>Link tải bên ngoài<input type="url" maxLength={2048} placeholder="https://…" value={draft.downloadUrl} onChange={event => setDraft({...draft, downloadUrl:event.target.value})}/></label>
        <small>Nhập ít nhất một link xem hoặc tải. Người học sẽ mở liên kết bên ngoài trong tab mới.</small>
        <label>Thứ tự hiển thị<input type="number" required min={0} max={10000} step={1} value={draft.sortOrder} onChange={event => setDraft({...draft, sortOrder:Number(event.target.value)})}/></label>
        <label className="resource-visible"><input type="checkbox" checked={draft.visible} onChange={event => setDraft({...draft, visible:event.target.checked})}/>Hiển thị công khai</label>
        <div className="resource-editor-actions"><button type="submit">{saving ? 'Đang lưu…' : 'Lưu tài nguyên'}</button>{selected && <button className="resource-delete" type="button" onClick={() => setDeleting(true)}>Xóa tài nguyên</button>}</div>
        {deleting && <div className="resource-delete-confirm"><p>Xóa “{draft.title}” khỏi thư viện? Liên kết và tệp ở nguồn bên ngoài vẫn được giữ nguyên.</p><div className="resource-editor-actions"><button className="resource-delete" type="button" onClick={() => void save(true)}>Xác nhận xóa</button><button type="button" onClick={() => setDeleting(false)}>Hủy</button></div></div>}
      </fieldset></form>
    </div>
  </section>
}
