import { ArrowRight, Check, Crown, ShieldCheck } from 'lucide-react'
import type { User } from './authState'
import './ProfileMembership.css'

const dateLabel = (timestamp: number) => new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }).format(timestamp)

export default function ProfileMembership({ user }: { user: User }) {
  const now = Date.now()
  const expired = user.proExpiresAt != null && user.proExpiresAt <= now
  const admin = user.role === 'admin'
  const plus = user.role === 'plus'
  const pro = user.role === 'student' && !expired
  const days = user.proExpiresAt != null ? Math.ceil((user.proExpiresAt - now) / 86400000) : null
  const benefits = pro || admin
    ? ['Lớp học, bài tập và tài nguyên Pro', 'Tham gia các lớp E-learning miễn phí', 'Workshop, Meetup và Career Talk']
    : plus ? ['Mở tất cả các lớp tự học', 'Mở tất cả bài thực hành', 'Lưu tiến độ học tập và thành tích'] : ['Học các lớp tự học miễn phí', 'Lưu tiến độ học tập và thành tích', 'Tham gia cộng đồng chung']
  return <section className={`profile-panel profile-membership ${pro || admin ? 'has-pro' : ''}`} aria-labelledby="profile-membership-title"><span className="profile-membership-art" aria-hidden="true"><Crown size={104}/></span>
    <div className="profile-membership-top"><div><p className="eyebrow">GÓI TÀI KHOẢN</p><h2 id="profile-membership-title">{admin ? <ShieldCheck size={23}/> : <Crown size={23}/>} {admin ? 'Quản trị viên' : pro ? 'EduLab Pro' : plus ? 'EduLab Plus' : 'EduLab Free'}</h2></div>
      <span className="profile-membership-status">{admin ? 'Có quyền truy cập Pro' : pro ? days == null ? 'Đang sử dụng Pro' : days === 1 ? 'Còn dưới 1 ngày' : `Còn ${days} ngày` : plus ? 'Đang sử dụng Plus' : 'Gói miễn phí'}</span>
    </div>
    {plus && user.plusExpiresAt != null && <p className="profile-membership-note">Plus có hiệu lực đến {dateLabel(user.plusExpiresAt)}. Khi hết hạn, tài khoản chuyển về Free và giữ nguyên tiến độ học.</p>}
    {pro && <dl className="profile-membership-dates"><div><dt>Ngày được cấp</dt><dd>{user.proGrantedAt != null ? dateLabel(user.proGrantedAt) : 'Chưa có thông tin'}</dd></div><div><dt>Thời hạn</dt><dd>{user.proDurationMonths ? user.proDurationMonths === 12 ? '1 năm' : `${user.proDurationMonths} tháng` : 'Chưa thiết lập thời hạn'}</dd></div><div><dt>Ngày hết hạn</dt><dd>{user.proExpiresAt != null ? dateLabel(user.proExpiresAt) : 'Chưa thiết lập thời hạn'}</dd></div></dl>}
    {!admin && !pro && !plus && expired && <p className="profile-membership-expired">Gói Pro đã hết hạn vào {dateLabel(user.proExpiresAt!)}. Tài khoản của bạn hiện sử dụng gói Free.</p>}
    <div className="profile-membership-bottom"><div><h3>Quyền lợi của bạn</h3><ul>{benefits.map(benefit => <li key={benefit}><Check size={16}/>{benefit}</li>)}</ul>{(pro || admin) && <p className="profile-membership-note">Các lớp E-learning cần được duyệt ghi danh và đáp ứng điều kiện riêng của lớp, nếu có.</p>}</div><a href="/upgrade">{pro || admin ? 'Xem đầy đủ quyền lợi' : 'Khám phá EduLab Pro'}<ArrowRight size={16}/></a></div>
    {pro && user.proExpiresAt != null && <p className="profile-membership-note">Khi hết hạn, tài khoản tự động chuyển về Free. Tiến độ học tập của bạn vẫn được lưu.</p>}
  </section>
}
