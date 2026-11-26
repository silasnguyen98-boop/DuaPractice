import {useState} from 'react'
import {Users} from 'lucide-react'
import {courseParticipantCount} from './courseParticipantCount.mjs'
import type {CoursePolicy} from './courseEnrollmentState'

export default function CourseParticipants({policy,label='người tham gia',title}: {policy?: Pick<CoursePolicy,'id'|'participantCount'|'participantAvatars'>;label?:string;title?:string}) {
  const [failed, setFailed] = useState<string[]>([])
  const count = policy ? courseParticipantCount(policy.id, policy.participantCount) : undefined
  const images = (policy?.id.startsWith('classes/') ? [] : policy?.participantAvatars ?? []).slice(0, 3).filter(image => !failed.includes(image))
  return <span className="theory-course-participants" title={title ?? (policy?.id.startsWith('classes/') ? 'Số hiển thị gồm số nền của lớp và số ghi danh đã được chấp thuận' : 'Số người đã được chấp thuận tham gia lớp')}>
    {images.length ? <span className="course-participant-avatars" aria-hidden="true">{images.map((image, index) => <img key={`${image}-${index}`} src={image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(current => [...current, image])}/>)}</span> : <Users size={13} aria-hidden="true"/>}
    <span>{count !== undefined ? `${count.toLocaleString('vi-VN')} ${label}` : 'Đang cập nhật số người tham gia'}</span>
  </span>
}
