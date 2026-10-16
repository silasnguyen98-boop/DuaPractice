import data from './sqlBasicLessons.json' with { type: 'json' }
import fixtures from './sqlBasicData.json' with { type: 'json' }
export type SqlTable = { name: string; columns: string[]; rows: (string | number | null)[][] }
export type SqlLesson = { id: string; number: string; track: string; title: string; concept: string; instruction: string; hint: string; answer: string; starter: string; ordered?: boolean; datasetId?: string; tables?: string[]; engine?: string; checks?: unknown[] }
export const sqlTracks = [
  {
    "id": "select",
    "title": "SELECT & FROM",
    "description": "Chọn cột, DISTINCT, TOP và alias. TOP lấy số dòng đầu sau ORDER BY; thêm khóa phụ khi có đồng hạng."
  },
  {
    "id": "where",
    "title": "WHERE & Operators",
    "description": "So sánh, AND, OR, NOT, IN và BETWEEN. BETWEEN bao gồm hai đầu; NULL không so sánh bằng toán tử =."
  },
  {
    "id": "like-null",
    "title": "LIKE & NULL",
    "description": "LIKE với % và _, IS NULL và IS NOT NULL. Chuỗi rỗng khác NULL; LIKE theo quy tắc ASCII mặc định của engine."
  },
  {
    "id": "order",
    "title": "ORDER BY",
    "description": "Sắp tăng, giảm và nhiều cột. Luôn chỉ rõ khóa phụ khi giới hạn số dòng hoặc cần thứ tự xác định."
  },
  {
    "id": "strings",
    "title": "String Functions",
    "description": "CONCAT, LEFT, RIGHT, SUBSTRING, TRIM và REPLACE. Vị trí SUBSTRING bắt đầu từ 1; CONCAT xem NULL như chuỗi rỗng."
  },
  {
    "id": "numeric-date",
    "title": "Numeric & Date Functions",
    "description": "ROUND, ABS, YEAR, MONTH, DATEADD và DATEDIFF trên ngày ISO YYYY-MM-DD. DATEADD kẹp ngày cuối tháng; DATEDIFF đếm ranh giới lịch, không phải số tháng tròn."
  },
  {
    "id": "case-null",
    "title": "CASE WHEN & NULL Handling",
    "description": "CASE phân nhánh; ISNULL và COALESCE thay giá trị thiếu; NULLIF tránh mẫu số 0. COALESCE không tự coi chuỗi rỗng là NULL."
  },
  {
    "id": "aggregate",
    "title": "Aggregate Functions",
    "description": "SUM, COUNT, AVG, MIN, MAX. COUNT(*) đếm dòng; COUNT(cột) bỏ NULL; SUM và AVG bỏ NULL và trả NULL khi không có quan sát."
  },
  {
    "id": "group-having",
    "title": "GROUP BY & HAVING",
    "description": "Tổng hợp theo nhóm. WHERE lọc trước GROUP BY; HAVING lọc nhóm sau khi tổng hợp. Nhóm NULL vẫn là một nhóm riêng."
  },
  {
    "id": "join",
    "title": "JOIN Fundamentals",
    "description": "INNER, LEFT, RIGHT và FULL JOIN; khóa nối, số dòng bị nhân, điều kiện ON và WHERE. Các bộ dữ liệu có ID không khớp để luyện đối soát."
  },
  {
    "id": "subquery",
    "title": "Subquery Basics",
    "description": "Subquery trong WHERE, SELECT và FROM. EXISTS kiểm tra sự tồn tại; NOT EXISTS tránh bẫy NULL của NOT IN."
  },
  {
    "id": "mixed",
    "title": "Mixed SQL Practice",
    "description": "Kết hợp lọc, tổng hợp, JOIN, CASE và subquery trong các tình huống kinh doanh cơ bản."
  }
]
export const sqlLessons: SqlLesson[] = data
export const sqlFixtures: { label: string; tables: SqlTable[] }[] = fixtures
export const sqlTables = sqlFixtures[0].tables
export const sqlSchema = Object.fromEntries(sqlTables.map(table => [table.name, table.columns]))
