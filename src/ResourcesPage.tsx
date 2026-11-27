import {useState} from 'react'
import {ArrowUpRight, Download, FolderOpen} from 'lucide-react'
import AppNavigation from './AppNavigation'
import LoadingScreen from './LoadingScreen'
import {resourceCategories} from './resourceModel'
import useResources from './useResources'
import type useLearningRoute from './useLearningRoute'
import './Resources.css'

export default function ResourcesPage({route}: {route: ReturnType<typeof useLearningRoute>}) {
  const initialQuery = () => new URLSearchParams(location.search).get('q') ?? ''
  const [query, setQuery] = useState(initialQuery), [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState(''), [page, setPage] = useState(1), [version, setVersion] = useState(0)
  const {data, loading, error} = useResources(false, version, search, category, page)
  return <div className="app-shell general-shell"><AppNavigation section="resources" language={route.language} onLanguage={route.setLanguage} onSection={route.setSection} trail="Tài nguyên"/>
    <main className="resources-main"><header className="resources-heading"><span className="resources-icon"><FolderOpen size={28}/></span><p className="eyebrow">THƯ VIỆN TÀI NGUYÊN</p><h1>Tài liệu cho hành trình học Data.</h1><p>Dataset để thực hành, cheatsheet để tra cứu sách và hướng dẫn để học sâu hơn.</p></header>
      <div className="resources-toolbar"><label>Loại tài nguyên<select aria-label="Lọc loại tài nguyên" value={category} onChange={event => {setCategory(event.target.value); setPage(1)}}><option value="">Tất cả</option>{Object.entries(resourceCategories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <form onSubmit={event => {event.preventDefault(); setSearch(query.trim()); setPage(1)}}><input aria-label="Tìm tài nguyên" placeholder="Tìm tên, mô tả hoặc tác giả…" value={query} onChange={event => setQuery(event.target.value)}/><button type="submit">Tìm kiếm</button></form></div>
      {loading ? <LoadingScreen compact message="Đang tải tài nguyên…"/> : error ? <div role="alert"><p>{error}</p><button onClick={() => setVersion(value => value + 1)}>Thử lại</button></div> : data && <>
        <p className="resources-count">{data.total} tài nguyên{search || category ? ' phù hợp' : ''}</p>
        {data.resources.length ? <div className="resources-grid">{data.resources.map(resource => <article className="resource-card" key={resource.id}><span className="resource-category">{resourceCategories[resource.category]}</span><h2>{resource.title}</h2>{resource.source && <p className="resource-source">Nguồn / tác giả: {resource.source}</p>}<p className="resource-description">{resource.description}</p><div className="resource-links">{resource.viewUrl && <a href={resource.viewUrl} target="_blank" rel="noopener noreferrer">Xem tài liệu<ArrowUpRight size={16}/></a>}{resource.downloadUrl && <a className="resource-download" href={resource.downloadUrl} target="_blank" rel="noopener noreferrer">Tải tài nguyên<Download size={16}/></a>}</div></article>)}</div> : <div className="resources-empty"><FolderOpen size={32}/><h2>{search || category ? 'Chưa tìm thấy tài nguyên phù hợp.' : 'Tài nguyên đang được bổ sung.'}</h2><p>{search || category ? 'Thử từ khóa khác hoặc chọn tất cả loại tài nguyên.' : 'Dataset, cheatsheet, sách và hướng dẫn sẽ xuất hiện tại đây khi được đăng.'}</p></div>}
        {data.total > data.pageSize && <div className="resource-pagination"><button disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Trang trước</button><span>Trang {page} / {Math.ceil(data.total / data.pageSize)}</span><button disabled={page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Trang sau</button></div>}
      </>}
    </main></div>
}
