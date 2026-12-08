import {statisticsPythonSlug,statisticsPythonCourse,statisticsPythonTitle,statisticsPythonDescription} from './statisticsPythonCatalog'
import {databaseFoundationsCourse,databaseFoundationsTitle,databaseFoundationsDescription} from './databaseFoundations'
import {thinkingFoundationCourses} from './thinkingFoundationCourses'
import {productAnalyticsTitle} from './productAnalyticsCatalog'
import {operationsAnalyticsTitle} from './operationsAnalyticsCatalog'
import {ecommerceAnalyticsTitle} from './ecommerceAnalyticsCatalog'
import {bankingAnalyticsTitle} from './bankingAnalyticsCatalog'
import {financialAnalyticsTitle} from './financialAnalyticsCatalog'
import {dataDrivenMarketingTitle} from './dataDrivenMarketingCatalog'
import {domainKnowledgeTitle} from './domainKnowledgeCatalog'
import { courseTitles } from './courseTitles'
import { learningCourses } from './learningCourses'
import { lessons } from './lessons'
import type { LearningRoute } from './routeModel'
export type CatalogSubject = LearningRoute['language']
export type CatalogGroup = 'data-literacy' | 'domain' | 'mindset' | 'tools' | 'practice' | 'interview' | 'cases' | 'advanced' | 'certification'
export type CatalogCard = {graphic?: import('./CourseCoverGraphic').GraphicKind | null; id: string; title: string; description: string; subject: CatalogSubject; tag: string; group: CatalogGroup; level: string; cover: string; course: string; lessons: { id: string; title: string }[]; path: string; membersOnly: boolean }
const course = (id: string) => learningCourses.find(item => item.id === id)!
function create(id: string, title: string, description: string, subject: CatalogSubject, tag: string, group: CatalogGroup, level: string, cover: string, source: string, subset?: (lesson: { id: string; title: string }) => boolean): CatalogCard {
  const item = course(source)
  return { id, title: (source===databaseFoundationsCourse || source===statisticsPythonCourse || thinkingFoundationCourses.some(c=>c.id===source) || source === 'theory/cv-portfolio-da' || source === 'theory/da-interview-intern' || source === 'theory/product-analytics' || source === 'theory/operations-analytics' || source === 'theory/ecommerce-analytics' || source === 'theory/banking-analytics' || source === 'theory/financial-analytics' || source === 'theory/data-driven-marketing' || source === 'theory/domain-knowledge' || source === 'theory/applied-math' || source === 'theory/sql-advanced' || source === 'theory/python-data-analyst' || source === 'theory/python-intermediate' || source === 'theory/python-data-analyst-intermediate' || source === 'theory/python-data-analyst-advanced') ? item.title : group === 'cases' || group === 'practice' ? title : courseTitles[subject], description, subject, tag, group, level, cover, course: source, lessons: subset ? item.lessons.filter(subset) : item.lessons, path: item.path ?? `/${source}`, membersOnly: source.startsWith('practice/') || source.startsWith('certification/') }
}
export const theoryCatalog: CatalogCard[] = [
  create('da-interview-intern','DA Interview Handbook - Intern','Cẩm nang kinh nghiệm cho người mới: từ CV, portfolio và HR đến technical interview, kể dự án và chuẩn bị trước buổi phỏng vấn.','da101','DA Interview','interview','Cơ bản','foundation','theory/da-interview-intern'),
  create('cv-portfolio-da','CV & Portfolio for Data Analyst','Xây dựng CV và portfolio cho DA Intern/Fresher: viết kỹ năng, kể dự án, phân tích hồ sơ mẫu và chuẩn bị trước khi ứng tuyển.','da101','CV & Portfolio','interview','Cơ bản','foundation','theory/cv-portfolio-da'),
  create('data-driven-marketing',dataDrivenMarketingTitle,'Nền tảng Marketing dựa trên dữ liệu: đọc hiểu chỉ số, đánh giá chiến dịch và ra quyết định có căn cứ.','da101','Marketing','data-literacy','Cơ bản','mindset','theory/data-driven-marketing'),
  create('domain-knowledge',domainKnowledgeTitle,'Hiểu nghiệp vụ các ngành để đặt câu hỏi, chọn KPI và đưa ra đề xuất kinh doanh. Bắt đầu với Marketing Data Analytics.','da101','Marketing','domain','Trung cấp','foundation','theory/domain-knowledge'),
  create('financial-analytics',financialAnalyticsTitle,'Phân tích doanh thu, chi phí, lợi nhuận, ngân sách và dòng tiền; xây báo cáo tài chính có thể đối soát.','da101','Finance','domain','Trung cấp','dashboard','theory/financial-analytics'),
  create('banking-analytics',bankingAnalyticsTitle,'Phân tích khách hàng, tiền gửi, tín dụng, giao dịch, rủi ro và hiệu quả chi nhánh ngân hàng.','da101','Banking','domain','Trung cấp','dashboard','theory/banking-analytics'),
  create('ecommerce-analytics',ecommerceAnalyticsTitle,'Phân tích đơn hàng, doanh thu, sản phẩm, khách hàng, chuyển đổi, giao nhận và hiệu quả thương mại điện tử.','da101','E-commerce','domain','Trung cấp','dashboard','theory/ecommerce-analytics'),
  create('operations-analytics',operationsAnalyticsTitle,'Phân tích quy trình, năng suất, SLA, khối lượng công việc, chất lượng và hiệu quả sử dụng nguồn lực doanh nghiệp.','da101','Operations','domain','Trung cấp','dashboard','theory/operations-analytics'),
  create('product-analytics',productAnalyticsTitle,'Phân tích hành vi, onboarding, activation, engagement, feature adoption, retention và thử nghiệm cải tiến sản phẩm số.','da101','Digital Product','domain','Trung cấp','dashboard','theory/product-analytics'),
  create('growth-analytics', 'Growth Analytics - Phân tích dữ liệu tăng trưởng', 'Cùng Dừa phân tích website bán đồ gia dụng: Acquisition, funnel, Retention và experiment để đề xuất bước tăng trưởng tiếp theo.', 'growth-analytics', 'Growth Analytics', 'mindset', 'Cơ bản', 'statistics', 'theory/growth-analytics'),
  create('database-foundations',databaseFoundationsTitle,databaseFoundationsDescription,'da101','Cơ sở dữ liệu','mindset','Cơ bản','sql',databaseFoundationsCourse),
  ...thinkingFoundationCourses.map(c=>create(c.slug,c.title,c.description,'da101',c.slug==='data-storytelling'?'Storytelling':c.slug==='business-thinking'?'Business Thinking':'KPI & Metrics','mindset','Cơ bản','mindset',c.id)),
  create('data-driven', 'Data Mindset & Data-Driven', 'Tư duy dữ liệu từ đặt câu hỏi, đọc chỉ số đến kiểm tra nguyên nhân và ra quyết định có căn cứ.', 'data-driven', 'Data-Driven', 'mindset', 'Cơ bản', 'mindset', 'theory/data-driven'),
  create('applied-math','Toán ứng dụng cho Phân tích dữ liệu','Tính tỷ lệ, đọc tăng trưởng và so sánh dữ liệu trong công việc.','statistics','Toán ứng dụng','mindset','Cơ bản','statistics','theory/applied-math'),
  create('da101', 'DA101 - Nhập môn Data', 'Hiểu nghề phân tích dữ liệu và cách đi từ câu hỏi đến kết luận.', 'da101', 'DA101', 'mindset', 'Cơ bản', 'foundation', 'theory/da101'),
  create(statisticsPythonSlug,statisticsPythonTitle,statisticsPythonDescription,'statistics','Thống kê · Python','tools','Trung cấp','statistics',statisticsPythonCourse),
  create('statistics', 'Xác suất & thống kê', 'Hiểu biến động, kiểm chứng giả thuyết và đọc dữ liệu có căn cứ.', 'statistics', 'Statistics', 'mindset', 'Cơ bản', 'statistics', 'theory/statistics'),
  create('excel', 'Excel for Data Analyst', '25 bài từ nền tảng Excel, công thức và Pivot Table đến dashboard, Power Query và Power BI.', 'excel', 'Excel', 'tools', 'Cơ bản', 'sheets', 'theory/excel'),
  create('sheets', 'Google Sheet cho Data Analyst (Cơ bản)', 'Bắt đầu từ ô, hàng, cột; làm từng phép tính nhỏ rồi tự tạo báo cáo bán hàng đầu tiên.', 'google-sheets', 'Google Sheets', 'tools', 'Cơ bản', 'sheets', 'theory/google-sheets'),
  create('sql', 'SQL cho Data Analyst (Cơ bản)', 'Truy vấn, kết hợp bảng và tính chỉ số để trả lời câu hỏi dữ liệu.', 'sql', 'SQL', 'tools', 'Cơ bản', 'sql', 'theory/sql'),
  create('sql-advanced-theory', 'SQL cho Data Analyst (Nâng cao)', 'Viết truy vấn phức tạp, tối ưu SQL và xử lý bài toán phân tích.', 'sql', 'SQL Server', 'tools', 'Nâng cao', 'sql', 'theory/sql-advanced'),
  create('python', 'Lập trình python (cơ bản)', 'Nắm nền tảng Python và tự viết những chương trình đầu tiên.', 'python', 'Python', 'tools', 'Cơ bản', 'python', 'theory/python'),
  create('python-analyst-advanced', 'Python cho Data Analyst (Nâng cao)', 'Xử lý dữ liệu lớn, xây luồng phân tích và tự động hóa báo cáo.', 'python', 'Python', 'tools', 'Nâng cao', 'python', 'theory/python-data-analyst-advanced'),
  create('python-analyst-intermediate', 'Python cho Data Analyst (Trung cấp)', 'Xử lý dữ liệu phức tạp và phân tích chuỗi thời gian với pandas.', 'python', 'Python', 'tools', 'Trung cấp', 'python', 'theory/python-data-analyst-intermediate'),
  create('python-intermediate', 'Lập trình Python (Trung cấp)', 'Tổ chức code, xử lý lỗi và xây chương trình Python dễ bảo trì.', 'python', 'Python', 'tools', 'Trung cấp', 'python', 'theory/python-intermediate'),
  create('python-analyst-basic', 'Python cho Dân Data Analyst (Cơ bản)', 'Dùng NumPy và pandas để làm sạch, khám phá và phân tích dữ liệu.', 'python', 'Python', 'tools', 'Cơ bản', 'python', 'theory/python-data-analyst'),
  create('sql-practice', 'SQL Cơ bản', 'Luyện truy vấn, kết hợp bảng và tổng hợp dữ liệu qua từng bài SQL.', 'sql', 'SQL', 'practice', 'Cơ bản', 'sql', 'practice/sql'),
  create('python-practice', 'Thực hành Python', 'Tự viết code, kiểm tra kết quả và rèn kỹ năng Python nền tảng.', 'python', 'Python', 'practice', 'Cơ bản', 'python', 'practice/python', lesson => lessons.some(item => item.id === lesson.id && item.track !== 'cases')),
  create('python-data-analyst', 'Python cho Data Analyst', 'Luyện làm sạch, phân tích dữ liệu và tính chỉ số bằng Python.', 'python', 'Python', 'practice', 'Ứng dụng', 'python', 'practice/python-data-analyst'),
  create('sheets-case', 'Bài thực hành bán hàng · Google Sheet', 'Phân tích doanh thu và tìm động lực tăng trưởng bằng Sheets.', 'google-sheets', 'Bán hàng', 'cases', 'Cơ bản', 'sheets', 'theory/google-sheets', lesson => lesson.id === 'sheets-14'),
  create('python-cases', 'Business Case · Python', 'Giải bài toán kinh doanh và trình bày kết quả phân tích bằng Python.', 'python', 'Python', 'cases', 'Cơ bản', 'foundation', 'practice/python', lesson => lessons.some(item => item.id === lesson.id && item.track === 'cases')),
  create('powerbi-case', 'Power BI · Case tổng hợp', 'Biến dữ liệu thô thành báo cáo Power BI có mô hình và phân quyền.', 'power-bi', 'Power BI', 'cases', 'Cơ bản', 'powerbi', 'certification/power-bi', lesson => lesson.id === 'case-study'),
  create('ml', 'Machine Learning nền tảng', 'Hiểu cách mô hình học từ dữ liệu và đánh giá chất lượng dự đoán.', 'machine-learning', 'Machine Learning', 'advanced', 'Cơ bản', 'ml', 'theory/machine-learning'),
  create('ai', 'AI cho Data Analyst', 'Dùng AI hỗ trợ phân tích dữ liệu và kiểm tra độ tin cậy của đầu ra.', 'ai', 'AI', 'advanced', 'Cơ bản', 'ai', 'theory/ai'),
].filter(card => card.lessons.length > 0)
