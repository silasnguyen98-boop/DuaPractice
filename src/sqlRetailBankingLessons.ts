import type {SqlLesson} from './sqlLessons'
import data from './sqlRetailBankingLessons.json' with {type:'json'}
export const sqlRetailBankingTitle='Thực chiến SQL trên bộ dữ liệu ngân hàng - Retail Banking'
export const sqlRetailBankingLessons:SqlLesson[]=data
export const sqlRetailBankingTracks=[
  {
    "id": "level-1",
    "title": "Cấp độ 1 · Dễ",
    "description": "Đọc dữ liệu tài khoản, giao dịch, số dư, tiền gửi và thẻ."
  },
  {
    "id": "level-2",
    "title": "Cấp độ 2 · Trung bình",
    "description": "Nối bảng, tránh cộng trùng, phân tích dòng tiền và CASA."
  },
  {
    "id": "level-3",
    "title": "Cấp độ 3 · Khó",
    "description": "CTE, window function, cohort và chuỗi hành vi."
  },
  {
    "id": "level-4",
    "title": "Cấp độ 4 · Siêu khó",
    "description": "Báo cáo điều hành, funnel, RFM và đối soát số dư."
  }
]
