import data from './sqlBasicLessons.json' with { type: 'json' }
import fixtures from './sqlBasicData.json' with { type: 'json' }
export type SqlTable = { name: string; columns: string[]; rows: (string | number | null)[][] }
export type SqlLesson = { id: string; number: string; track: string; title: string; concept: string; instruction: string; hint: string; answer: string; starter: string; ordered?: boolean; datasetId?: string; tables?: string[]; engine?: string; checks?: unknown[] }
export const sqlTracks = [
  {
    "id": "select",
    "title": "SELECT & FROM",
    "description": "Bắt đầu với việc đọc bảng, chọn các cột cần xem và đặt tên cho kết quả."
  },
  {
    "id": "where",
    "title": "WHERE & Operators",
    "description": "Lọc dữ liệu theo điều kiện: so sánh số, chữ, khoảng giá và ngày tháng."
  },
  {
    "id": "like-null",
    "title": "LIKE & NULL",
    "description": "Tìm theo mẫu chữ và nhận biết dữ liệu còn thiếu (NULL)."
  },
  {
    "id": "order",
    "title": "ORDER BY",
    "description": "Sắp xếp kết quả từ nhỏ đến lớn, lớn đến nhỏ hoặc theo nhiều tiêu chí."
  },
  {
    "id": "strings",
    "title": "String Functions",
    "description": "Cắt, ghép và làm sạch dữ liệu chữ như tên, email và số điện thoại."
  },
  {
    "id": "numeric-date",
    "title": "Numeric & Date Functions",
    "description": "Tính toán với số và làm việc với ngày đặt hàng, tháng, năm."
  },
  {
    "id": "case-null",
    "title": "CASE WHEN & NULL Handling",
    "description": "Phân loại dữ liệu theo từng trường hợp và xử lý giá trị còn thiếu."
  },
  {
    "id": "aggregate",
    "title": "Aggregate Functions",
    "description": "Đếm số dòng, tính tổng, trung bình, giá trị nhỏ nhất và lớn nhất."
  },
  {
    "id": "group-having",
    "title": "GROUP BY & HAVING",
    "description": "Chia dữ liệu thành nhóm, tính toán từng nhóm và lọc nhóm theo kết quả."
  },
  {
    "id": "join",
    "title": "JOIN Fundamentals",
    "description": "Nối các bảng theo cột mã để lấy thông tin liên quan từ nhiều nơi."
  },
  {
    "id": "subquery",
    "title": "Subquery Basics",
    "description": "Giải một câu hỏi nhỏ trước, rồi dùng kết quả đó để giải câu hỏi chính."
  },
  {
    "id": "mixed",
    "title": "Mixed SQL Practice",
    "description": "Kết hợp các kỹ năng đã học để giải từng bước một bài toán thực tế."
  }
]
export const sqlLessons: SqlLesson[] = data
export const sqlFixtures: { label: string; tables: SqlTable[] }[] = fixtures
export const sqlTables = sqlFixtures[0].tables
export const sqlSchema = Object.fromEntries(sqlTables.map(table => [table.name, table.columns]))
