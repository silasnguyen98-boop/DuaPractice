import {excelLabCourses} from './excelLabCatalog'
import {sqlBankingCourses} from './sqlBankingCourses'
import {sqlCreditLessons,sqlCreditTitle} from './sqlCreditLessons'
import {sqlRetailBankingLessons,sqlRetailBankingTitle} from './sqlRetailBankingLessons'
import {sqlProductLessons,sqlProductTitle} from './sqlProductLessons'
import {sqlMarketingLessons,sqlMarketingTitle} from './sqlMarketingLessons'
import { sqlAdvancedLessons } from './sqlAdvancedLessons'
import { pythonVisualizationLessons } from './pythonVisualizationLessons'
import { pythonThinkingLessons } from './pythonThinkingLessons'
import { lessons } from './lessons'
import { pythonDataAnalystLessons } from './pythonDataAnalystLessons'
import { sqlLessons, sqlBasicPracticeTitle } from './sqlLessons'
import type { CatalogCard } from './theoryCatalog'
export const practiceCatalog: CatalogCard[] = [
  ...excelLabCourses.map((c):CatalogCard=>({id:c.slug,title:c.title,description:c.slug==='excel-functions'?'8 phần · 24 bài học · công thức chạy trực tiếp trên dữ liệu kinh doanh.':'8 phần · 24 bài học · pandas, openpyxl, xl() và tự động hóa báo cáo Excel.',subject:c.slug==='excel-functions'?'excel':'python',tag:c.slug==='excel-functions'?'Excel · Cơ bản':'Python × Excel · Chỉ admin',group:'mindset',level:c.slug==='excel-functions'?'Cơ bản':'8 phần',cover:c.slug==='excel-functions'?'sheets':'python',course:c.id,lessons:c.lessons,path:c.path,membersOnly:c.slug!=='excel-functions'})),
  ...sqlBankingCourses.map((c):CatalogCard => ({id:c.id,title:c.title,description:c.description,subject:'sql',tag:'SQL Server · '+c.subject,group:'mindset',level:'4 cấp độ',cover:'sql',course:'practice/'+c.id,lessons:c.lessons,path:'/practice/'+c.id,membersOnly:true})),
  {
    id: 'python-basic', title: 'Python cơ bản', description: 'Bắt đầu từ số 0 với 8 bài làm quen, rồi luyện viết Python qua 158 bài có hướng dẫn từng bước.',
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
    id: 'sql-basic', title: sqlBasicPracticeTitle, description: 'Bắt đầu từ số 0 với 8 bài làm quen, rồi luyện lọc, kết hợp và tổng hợp dữ liệu bằng SQL.',
    subject: 'sql', tag: 'SQL', group: 'mindset', level: 'Cơ bản',
    cover: 'sql', course: 'practice/sql', lessons: sqlLessons,
    path: '/practice/sql', membersOnly: false,
  },
  {
    id: 'sql-advanced', title: 'Thực chiến SQL nâng cao', description: 'Giải bài toán SQL nâng cao và tối ưu truy vấn trên SQL Server.',
    subject: 'sql', tag: 'SQL Server · T-SQL', group: 'mindset', level: 'Nâng cao', cover: 'sql', course: 'practice/sql-advanced', lessons: sqlAdvancedLessons, path: '/practice/sql-advanced', membersOnly: true,
  },
  {id:'sql-credit',title:sqlCreditTitle,description:'40 tình huống tín dụng trên 9 bảng: hồ sơ, giải ngân, lịch trả nợ, thanh toán, dư nợ, tài sản bảo đảm và rủi ro.',subject:'sql',tag:'SQL Server · Credit Analytics',group:'mindset',level:'4 cấp độ',cover:'sql',course:'practice/sql-credit',lessons:sqlCreditLessons,path:'/practice/sql-credit',membersOnly:true},
  {id:'sql-retail-banking',title:sqlRetailBankingTitle,description:'40 tình huống trên 8 bảng: khách hàng, tài khoản, dòng tiền, tiết kiệm, thẻ, CASA, cohort và đối soát số dư.',subject:'sql',tag:'SQL Server · Retail Banking',group:'mindset',level:'4 cấp độ',cover:'sql',course:'practice/sql-retail-banking',lessons:sqlRetailBankingLessons,path:'/practice/sql-retail-banking',membersOnly:true},
  {id:'sql-product',title:sqlProductTitle,description:'40 tình huống Product Analytics trên 9 bảng: acquisition, engagement, funnel, retention, feature adoption, churn, revenue và A/B testing.',subject:'sql',tag:'SQL Server · Product Analytics',group:'mindset',level:'8 nhóm bài',cover:'sql',course:'practice/sql-product',lessons:sqlProductLessons,path:'/practice/sql-product',membersOnly:true},
  {id:'sql-marketing',title:sqlMarketingTitle,description:'40 tình huống Marketing thực tế trên 11 bảng: từ truy vấn cơ bản đến RFM, cohort và attribution.',subject:'sql',tag:'SQL Server · Marketing',group:'mindset',level:'4 cấp độ',cover:'sql',course:'practice/sql-marketing',lessons:sqlMarketingLessons,path:'/practice/sql-marketing',membersOnly:true},
]
