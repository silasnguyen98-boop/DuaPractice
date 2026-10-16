import { useCourseEnrollment } from './courseEnrollmentState'
export default function CoursePrice({course}:{course:string}) {
  const {courses,loading,error}=useCourseEnrollment()
  const policy=courses.find(item=>item.id===course)
  const label=loading ? 'Đang tải học phí…' : error ? 'Chưa tải được học phí' : policy?.pricing==='free' ? 'Miễn phí' : policy?.pricing==='members' ? 'Chỉ dành cho hội viên' : policy?.pricing==='paid' && policy.priceVnd ? `${new Intl.NumberFormat('vi-VN').format(policy.priceVnd)} VNĐ` : 'Học phí đang cập nhật'
  return <span className={`course-price price-${policy?.pricing ?? 'unknown'}`}>{label}</span>
}
