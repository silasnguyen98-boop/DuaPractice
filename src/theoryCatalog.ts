import { courseTitles } from './courseTitles'
import { learningCourses } from './learningCourses'
import { lessons } from './lessons'
import type { LearningRoute } from './routeModel'
export type CatalogSubject = LearningRoute['language']
export type CatalogGroup = 'mindset' | 'tools' | 'practice' | 'cases' | 'advanced'
export type CatalogCard = {graphic?: import('./CourseCoverGraphic').GraphicKind | null; id: string; title: string; description: string; subject: CatalogSubject; tag: string; group: CatalogGroup; level: string; cover: string; course: string; lessons: { id: string; title: string }[]; path: string; membersOnly: boolean }
const course = (id: string) => learningCourses.find(item => item.id === id)!
function create(id: string, title: string, description: string, subject: CatalogSubject, tag: string, group: CatalogGroup, level: string, cover: string, source: string, subset?: (lesson: { id: string; title: string }) => boolean): CatalogCard {
  const item = course(source)
  return { id, title: (source === 'theory/applied-math' || source === 'theory/sql-advanced' || source === 'theory/python-data-analyst' || source === 'theory/python-intermediate' || source === 'theory/python-data-analyst-intermediate' || source === 'theory/python-data-analyst-advanced') ? item.title : group === 'cases' || group === 'practice' ? title : courseTitles[subject], description, subject, tag, group, level, cover, course: source, lessons: subset ? item.lessons.filter(subset) : item.lessons, path: item.path ?? `/${source}`, membersOnly: source.startsWith('practice/') || source.startsWith('certification/') }
}
export const theoryCatalog: CatalogCard[] = [
  create('applied-math','Toán ứng dụng cho Phân tích dữ liệu','Tính tỷ lệ, đọc tăng trưởng và so sánh dữ liệu trong công việc.','statistics','Toán ứng dụng','mindset','Cơ bản','statistics','theory/applied-math'),
  create('da101', 'DA101 – Nhập môn Data', 'Hiểu nghề phân tích dữ liệu và cách đi từ câu hỏi đến kết luận.', 'da101', 'DA101', 'mindset', 'Cơ bản', 'foundation', 'theory/da101'),
  create('mindset', 'Data Mindset', 'Đặt câu hỏi sắc hơn, kiểm tra bằng chứng và tránh kết luận vội.', 'data-mindset', 'Tư duy dữ liệu', 'mindset', 'Cơ bản', 'mindset', 'theory/data-mindset'),
  create('statistics', 'Xác suất & thống kê', 'Hiểu biến động, kiểm chứng giả thuyết và đọc dữ liệu có căn cứ.', 'statistics', 'Statistics', 'mindset', 'Cơ bản', 'statistics', 'theory/statistics'),
  create('sheets', 'Google Sheets cho Data', 'Làm sạch dữ liệu, dùng công thức và tổng hợp báo cáo trên Sheets.', 'google-sheets', 'Google Sheets', 'tools', 'Cơ bản', 'sheets', 'theory/google-sheets'),
  create('sql', 'SQL cho Data Analyst (Cơ bản)', 'Truy vấn, kết hợp bảng và tính chỉ số để trả lời câu hỏi dữ liệu.', 'sql', 'SQL', 'tools', 'Cơ bản', 'sql', 'theory/sql'),
  create('sql-advanced-theory', 'SQL cho Data Analyst (Nâng cao)', 'Viết truy vấn phức tạp, tối ưu SQL và xử lý bài toán phân tích.', 'sql', 'SQL Server', 'tools', 'Nâng cao', 'sql', 'theory/sql-advanced'),
  create('python', 'Lập trình python (cơ bản)', 'Nắm nền tảng Python và tự viết những chương trình đầu tiên.', 'python', 'Python', 'tools', 'Cơ bản', 'python', 'theory/python'),
  create('python-analyst-advanced', 'Python cho Data Analyst (Nâng cao)', 'Xử lý dữ liệu lớn, xây luồng phân tích và tự động hóa báo cáo.', 'python', 'Python', 'advanced', 'Nâng cao', 'python', 'theory/python-data-analyst-advanced'),
  create('python-analyst-intermediate', 'Python cho Data Analyst (Trung cấp)', 'Xử lý dữ liệu phức tạp và phân tích chuỗi thời gian với pandas.', 'python', 'Python', 'tools', 'Trung cấp', 'python', 'theory/python-data-analyst-intermediate'),
  create('python-intermediate', 'Lập trình Python (Trung cấp)', 'Tổ chức code, xử lý lỗi và xây chương trình Python dễ bảo trì.', 'python', 'Python', 'tools', 'Trung cấp', 'python', 'theory/python-intermediate'),
  create('python-analyst-basic', 'Python cho Dân Data Analyst (Cơ bản)', 'Dùng NumPy và pandas để làm sạch, khám phá và phân tích dữ liệu.', 'python', 'Python', 'tools', 'Cơ bản', 'python', 'theory/python-data-analyst'),
  create('sql-practice', 'SQL Cơ bản', 'Luyện truy vấn, kết hợp bảng và tổng hợp dữ liệu qua từng bài SQL.', 'sql', 'SQL', 'practice', 'Cơ bản', 'sql', 'practice/sql'),
  create('python-practice', 'Thực hành Python', 'Tự viết code, kiểm tra kết quả và rèn kỹ năng Python nền tảng.', 'python', 'Python', 'practice', 'Cơ bản', 'python', 'practice/python', lesson => lessons.some(item => item.id === lesson.id && item.track !== 'cases')),
  create('python-data-analyst', 'Python cho Data Analyst', 'Luyện làm sạch, phân tích dữ liệu và tính chỉ số bằng Python.', 'python', 'Python', 'practice', 'Ứng dụng', 'python', 'practice/python-data-analyst'),
  create('sheets-case', 'Sales Case · Google Sheets', 'Phân tích doanh thu và tìm động lực tăng trưởng bằng Sheets.', 'google-sheets', 'Bán hàng', 'cases', 'Cơ bản', 'sheets', 'theory/google-sheets', lesson => lesson.id === 'sheets-14'),
  create('python-cases', 'Business Case · Python', 'Giải bài toán kinh doanh và trình bày kết quả phân tích bằng Python.', 'python', 'Python', 'cases', 'Cơ bản', 'foundation', 'practice/python', lesson => lessons.some(item => item.id === lesson.id && item.track === 'cases')),
  create('powerbi-case', 'Power BI · Case tổng hợp', 'Biến dữ liệu thô thành báo cáo Power BI có mô hình và phân quyền.', 'power-bi', 'Power BI', 'cases', 'Cơ bản', 'powerbi', 'certification/power-bi', lesson => lesson.id === 'case-study'),
  create('ml', 'Machine Learning nền tảng', 'Hiểu cách mô hình học từ dữ liệu và đánh giá chất lượng dự đoán.', 'machine-learning', 'Machine Learning', 'advanced', 'Cơ bản', 'ml', 'theory/machine-learning'),
  create('ai', 'AI cho Data Analyst', 'Dùng AI hỗ trợ phân tích dữ liệu và kiểm tra độ tin cậy của đầu ra.', 'ai', 'AI', 'advanced', 'Cơ bản', 'ai', 'theory/ai'),
].filter(card => card.lessons.length > 0)
