import type {SqlLesson} from './sqlLessons'
import data from './sqlProductLessons.json' with {type:'json'}
export const sqlProductTitle='Thực chiến SQL trên bộ dữ liệu Product Analytics'
export const sqlProductLessons:SqlLesson[]=data
export const sqlProductTracks=[
  {
    "id": "acquisition",
    "title": "User Acquisition",
    "description": "Nguồn người dùng, tăng trưởng và chất lượng kênh."
  },
  {
    "id": "engagement",
    "title": "User Engagement",
    "description": "DAU, WAU, MAU, stickiness và thời lượng phiên."
  },
  {
    "id": "funnel",
    "title": "Funnel Analysis",
    "description": "Chuỗi sự kiện đúng thứ tự và thời gian chuyển đổi."
  },
  {
    "id": "retention",
    "title": "Retention & Cohort",
    "description": "D1, D7, D30, cohort và cửa sổ quan sát đủ dài."
  },
  {
    "id": "adoption",
    "title": "Feature Adoption",
    "description": "Độ phủ, tần suất và sử dụng lặp lại tính năng."
  },
  {
    "id": "subscription",
    "title": "Subscription & Churn",
    "description": "Thuê bao trả phí, trial, hủy và churn theo kỳ."
  },
  {
    "id": "revenue",
    "title": "Revenue Analytics",
    "description": "Dòng tiền, MRR, ARPU và doanh thu không cộng trùng."
  },
  {
    "id": "experiment",
    "title": "A/B Testing",
    "description": "Phân nhóm, exposure, conversion và chênh lệch mô tả."
  }
]
