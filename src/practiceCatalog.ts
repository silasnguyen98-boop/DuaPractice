import {sqlMarketingLessons,sqlMarketingTitle} from './sqlMarketingLessons'
import { sqlAdvancedLessons } from './sqlAdvancedLessons'
import { pythonVisualizationLessons } from './pythonVisualizationLessons'
import { pythonThinkingLessons } from './pythonThinkingLessons'
import { lessons } from './lessons'
import { pythonDataAnalystLessons } from './pythonDataAnalystLessons'
import { sqlLessons } from './sqlLessons'
import type { CatalogCard } from './theoryCatalog'
export const practiceCatalog: CatalogCard[] = [
  {
    id: 'python-basic', title: 'Python cơ bản', description: 'Luyện viết code và giải bài toán từ những kỹ năng Python cơ bản.',
    subject: 'python', tag: 'Python', group: 'mindset', level: 'Cơ bản',
    cover: 'python', course: 'practice/python', lessons: lessons,
    path: '/practice/python', membersOnly: false,
  },
  {
    id: 'python-data-analyst', title: 'Python cho Data Analyst', description: 'Luyện làm sạch, phân tích dữ liệu và tính chỉ số bằng Python.',
    subject: 'python', tag: 'Python · Data Analyst', group: 'mindset', level: 'Ứng dụng',
    cover: 'python', course: 'practice/python-data-analyst', lessons: pythonDataAnalystLessons,
    path: '/practice/python-data-analyst', membersOnly: true,
  },
  {
    id: 'python-thinking', title: '150 bài tập luyện tư duy với Python', description: 'Rèn tư duy logic và cách chia nhỏ bài toán khi viết Python.',
    subject: 'python', tag: 'Python · Tư duy', group: 'mindset', level: 'Cơ bản đến ứng dụng',
    cover: 'python', course: 'practice/python-thinking', lessons: pythonThinkingLessons,
    path: '/practice/python-thinking', membersOnly: true,
  },
  {
    id: 'python-visualization', title: 'Trực quan hóa dữ liệu bằng Python', description: 'Chọn biểu đồ phù hợp và trình bày dữ liệu rõ ràng bằng Python.',
    subject: 'python', tag: 'Python · Visualization', group: 'mindset', level: 'Cơ bản đến ứng dụng',
    cover: 'python', course: 'practice/python-visualization', lessons: pythonVisualizationLessons,
    path: '/practice/python-visualization', membersOnly: true,
  },
  {
    id: 'sql-basic', title: 'SQL Cơ bản', description: 'Luyện lọc, kết hợp và tổng hợp dữ liệu bằng những truy vấn SQL.',
    subject: 'sql', tag: 'SQL', group: 'mindset', level: 'Cơ bản',
    cover: 'sql', course: 'practice/sql', lessons: sqlLessons,
    path: '/practice/sql', membersOnly: false,
  },
  {
    id: 'sql-advanced', title: 'SQL nâng cao', description: 'Giải bài toán SQL nâng cao và tối ưu truy vấn trên SQL Server.',
    subject: 'sql', tag: 'SQL Server · T-SQL', group: 'mindset', level: 'Nâng cao', cover: 'sql', course: 'practice/sql-advanced', lessons: sqlAdvancedLessons, path: '/practice/sql-advanced', membersOnly: true,
  },
  {id:'sql-marketing',title:sqlMarketingTitle,description:'40 tình huống Marketing thực tế trên 11 bảng: từ truy vấn cơ bản đến RFM, cohort và attribution.',subject:'sql',tag:'SQL Server · Marketing',group:'mindset',level:'4 cấp độ',cover:'sql',course:'practice/sql-marketing',lessons:sqlMarketingLessons,path:'/practice/sql-marketing',membersOnly:true},
]
