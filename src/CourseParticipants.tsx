import {useState} from 'react'
import {Users} from 'lucide-react'
import type {CoursePolicy} from './courseEnrollmentState'

export default function CourseParticipants({policy}: {policy?: CoursePolicy}) {
  const [failed, setFailed] = useState<string[]>([])
  const images = (policy?.participantAvatars ?? []).slice(0, 3).filter(image => !failed.includes(image))
  return <span className="theory-course-participants" title="Số người đã được chấp thuận tham gia lớp">
    {images.length ? <span className="course-participant-avatars" aria-hidden="true">{images.map((image, index) => <img key={`${image}-${index}`} src={image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(current => [...current, image])}/>)}</span> : <Users size={13} aria-hidden="true"/>}
    <span>{policy?.participantCount !== undefined ? `${policy.participantCount.toLocaleString('vi-VN')} người tham gia` : 'Đang cập nhật số người tham gia'}</span>
  </span>
}
