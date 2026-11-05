import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { studentProjectImages } from './studentProjects'
import './StudentProjectAlbum.css'

export default function StudentProjectAlbum({ compact = false }: { compact?: boolean }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const thumbnails = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState(0)
  const [slide, setSlide] = useState(0)
  const slides = studentProjectImages
  const item = slides[slide]
  const photo = studentProjectImages[selected]
  useEffect(() => {
    const strip = thumbnails.current
    const active = strip?.children[slide] as HTMLElement | undefined
    if (strip && active) strip.scrollTo({left:active.offsetLeft - (strip.clientWidth - active.clientWidth) / 2})
  }, [slide])
  if (!photo) return null

  function move(direction: number) {
    setSelected(index => (index + direction + studentProjectImages.length) % studentProjectImages.length)
  }

  return <section className="student-project-album" aria-labelledby="student-project-title">
    <header><div><h2 id="student-project-title">Lớp học và sản phẩm học viên</h2>{!compact && <p className="student-project-intro">Một số hình ảnh lớp học và sản phẩm học viên thực hiện sau khi học lớp Bình Dân học Data.</p>}</div><button className="student-project-see-all" type="button" aria-haspopup="dialog" onClick={() => { setSelected(0); viewer.current?.showModal() }}>{compact ? 'Xem thêm bài làm' : 'Xem thêm lớp học và sản phẩm học viên'}<ArrowRight size={16}/></button></header>
    {compact ? <div className="student-project-previews">{[0,3,5].map(index => { const image=slides[index]; return <button className="student-project-card" key={image.src} type="button" aria-label={`Xem đồ án: ${image.title}`} aria-haspopup="dialog" onClick={()=>{setSelected(index);viewer.current?.showModal()}}><span className="student-project-preview"><img src={image.src} alt={image.title} loading="lazy"/></span><span className="student-project-caption"><strong>{image.title}</strong></span></button> })}</div> : <div className="student-project-slideshow" role="region" aria-roledescription="trình chiếu" aria-label="Ảnh lớp học và sản phẩm học viên">
      <div className="student-project-slide" aria-live="polite">
        <button key={item.src} className="student-project-card" type="button" aria-label={`Xem đồ án: ${item.title}`} aria-haspopup="dialog" onClick={() => { setSelected(slide); viewer.current?.showModal() }}>
          <span className="student-project-preview"><img src={item.src} alt={item.title} loading="lazy"/><span className="student-project-expand"><Expand size={16}/>Xem ảnh</span></span>
          <span className="student-project-caption"><strong>{item.title}</strong><span>{item.description}</span>{item.project && <small>{item.project}</small>}</span>
        </button>
      </div>
      <div className="student-project-thumbnails" ref={thumbnails} role="group" aria-label="Chọn ảnh lớp học và sản phẩm học viên">{slides.map((image, index) => <button key={image.src} type="button" aria-label={`Chọn ảnh ${index + 1}: ${image.title}`} aria-pressed={slide === index} title={image.title} onClick={() => setSlide(index)}><img src={image.src} alt="" loading="lazy"/><span>{index + 1}</span></button>)}</div>
      <div className="student-project-slide-controls"><button type="button" aria-label="Slide đồ án trước" onClick={() => setSlide(index => (index - 1 + slides.length) % slides.length)}><ArrowLeft size={20}/></button><span aria-live="polite">{slide + 1} / {slides.length}</span><button type="button" aria-label="Slide đồ án tiếp theo" onClick={() => setSlide(index => (index + 1) % slides.length)}><ArrowRight size={20}/></button></div>
    </div>
    }
    <dialog ref={viewer} className="student-project-viewer" aria-labelledby="student-project-viewer-title" onClick={event => { if (event.target === event.currentTarget) viewer.current?.close() }} onKeyDown={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1) } }}>
      <header><div><h2 id="student-project-viewer-title">{photo.title}</h2><p>{photo.description}</p>{photo.project && <p>{photo.project}</p>}</div><form method="dialog"><button aria-label="Đóng ảnh đồ án" autoFocus><X size={22}/></button></form></header>
      <div className="student-project-full-image"><img src={photo.src} alt={photo.title}/></div>
      <footer><span>{selected + 1} / {studentProjectImages.length}</span><div><button type="button" onClick={() => move(-1)} aria-label="Ảnh đồ án trước" disabled={studentProjectImages.length < 2}><ArrowLeft size={20}/></button><button type="button" onClick={() => move(1)} aria-label="Ảnh đồ án tiếp theo" disabled={studentProjectImages.length < 2}><ArrowRight size={20}/></button></div></footer>
    </dialog>
  </section>
}
