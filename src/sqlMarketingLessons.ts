import type {SqlLesson} from './sqlLessons'
import data from './sqlMarketingLessons.json' with {type:'json'}
export const sqlMarketingTitle='Thực chiến SQL trên bộ dữ liệu Marketing'
export const sqlMarketingLessons:SqlLesson[]=data
export const sqlMarketingTracks=[
 {id:'level-1',title:'Cấp độ 1 · Dễ',description:'Làm quen với dữ liệu: chọn, lọc, sắp xếp và tổng hợp.'},
 {id:'level-2',title:'Cấp độ 2 · Trung bình',description:'Tự xác định khóa nối và kết hợp nhiều bảng.'},
 {id:'level-3',title:'Cấp độ 3 · Khó',description:'Phân tích Marketing bằng CTE, window function, cohort và RFM.'},
 {id:'level-4',title:'Cấp độ 4 · Siêu khó',description:'CLV, retention, attribution, giỏ hàng và báo cáo điều hành.'},
]
