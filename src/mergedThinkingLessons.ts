import {dataDrivenLessons} from './dataDrivenLessons'
import {mindsetLessons} from './mindsetLessons'
import editorial from './thinkingCourseEditorial.json' with {type:'json'}
const chapters=[
 ['1. Từ mục tiêu đến câu hỏi',['data-driven-01','data-driven-04','mindset-03','mindset-04','data-driven-17']],
 ['2. Đọc và kiểm tra dữ liệu',['data-driven-10','data-driven-11','data-driven-13','data-driven-14','data-driven-12']],
 ['3. Chọn chỉ số và cân nhắc đánh đổi',['data-driven-09','mindset-11']],
 ['4. Tìm nguyên nhân và tránh kết luận vội',['data-driven-15','mindset-07','mindset-08','mindset-09']],
 ['5. Từ insight đến quyết định',['data-driven-16','data-driven-18','mindset-12','mindset-14']],
 ['6. Thực hành qua tình huống',['data-driven-19','data-driven-20','data-driven-21']],
] as const
const source=[...dataDrivenLessons,...mindsetLessons]
export const mergedThinkingLessons=chapters.flatMap(([category,ids])=>ids.map(id=>{
 const lesson=source.find(l=>l.id===id)!
 const {conclusion,...reading}=editorial[id]
 return {...lesson,...reading,category,narrativeConclusion:conclusion}
}))
