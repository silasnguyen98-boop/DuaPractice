import type {SqlLesson} from './sqlLessons'
import data from './sqlCreditLessons.json' with {type:'json'}
export const sqlCreditTitle='Thực chiến SQL trên bộ dữ liệu ngân hàng - Credit Analytics'
export const sqlCreditLessons:SqlLesson[]=data
export const sqlCreditTracks=[
  {
    "id": "level-1",
    "title": "Cấp độ 1 · Dễ",
    "description": "Đọc hồ sơ, khoản vay, giải ngân, kỳ hạn và thanh toán."
  },
  {
    "id": "level-2",
    "title": "Cấp độ 2 · Trung bình",
    "description": "Ghép nhiều nguồn, dư nợ, tài sản bảo đảm và nghĩa vụ đến hạn."
  },
  {
    "id": "level-3",
    "title": "Cấp độ 3 · Khó",
    "description": "CTE, window, DPD, cohort và lịch sử rủi ro."
  },
  {
    "id": "level-4",
    "title": "Cấp độ 4 · Siêu khó",
    "description": "NPL mô phỏng, roll rate, vintage, đối soát và báo cáo điều hành."
  }
]
