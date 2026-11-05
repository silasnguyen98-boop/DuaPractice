import {Globe, MessageCircle, ArrowUpRight} from 'lucide-react'
import './SiteFooter.css'

export default function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Thông tin DUA Edu">
      <span><strong>DataLab</strong> · Một sản phẩm của DUA Edu</span>
      <div className="site-footer-connections">
      <div className="site-footer-support">
        <strong>Học tập & hỗ trợ</strong>
        <a href="https://zalo.me/g/jklouwyv60291ncrfcq6" target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true"/>Nhóm Zalo hỗ trợ<ArrowUpRight size={14} aria-hidden="true"/></a>
        <a href="https://www.facebook.com/groups/duaeducommunity" target="_blank" rel="noopener noreferrer"><Globe size={16} aria-hidden="true"/>Cộng đồng Facebook học tập<ArrowUpRight size={14} aria-hidden="true"/></a>
      </div>
      <div className="site-footer-fanpage">
        <a href="https://www.facebook.com/profile.php?id=61568059236647" target="_blank" rel="noopener noreferrer"><Globe size={16} aria-hidden="true"/>Fanpage DUA Edu<ArrowUpRight size={14} aria-hidden="true"/></a>
        <p>Theo dõi fanpage để cập nhật kiến thức, tài liệu và bài học mới từ DUA Edu nhé!</p>
        <a className="site-footer-follow" href="https://www.facebook.com/profile.php?id=61568059236647" target="_blank" rel="noopener noreferrer">Theo dõi DUA Edu<ArrowUpRight size={14} aria-hidden="true"/></a>
      </div>
      </div>
    </footer>
  )
}
