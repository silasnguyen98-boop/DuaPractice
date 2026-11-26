export const sqlBasicPracticeTitle = 'Thực chiến SQL cơ bản'
import data from './sqlBasicLessons.json' with { type: 'json' }
import fixtures from './sqlBasicData.json' with { type: 'json' }
export type SqlTable = { name: string; columns: string[]; rows: (string | number | null)[][] }
export type SqlBrief = {scenario:string;task:string;outputs:{name:string;description:string}[];rules:string[];sources:string[];example?:string}
export type SqlLesson = { expectedResults?:{columns:string[];values:(string|number|null)[][]}[]; brief?:SqlBrief; id: string; number: string; track: string; title: string; concept: string; explanation?: string; example?: string; instruction: string; hint: string; answer: string; starter: string; ordered?: boolean; datasetId?: string; tables?: string[]; engine?: string; checks?: unknown[] }
export const sqlTracks = [
  {
    "id": "intro",
    "title": "Làm quen từ số 0",
    "description": "8 bước nhỏ: đọc bảng, chọn cột, sửa câu SQL và tự viết truy vấn đầu tiên."
  },
  {
    "id": "select",
    "title": "Chọn dữ liệu cần xem",
    "description": "SELECT chọn cột; FROM chọn bảng."
  },
  {
    "id": "where",
    "title": "Lọc từng dòng dữ liệu",
    "description": "WHERE giữ những dòng thỏa điều kiện."
  },
  {
    "id": "like-null",
    "title": "Tìm chữ và dữ liệu còn thiếu",
    "description": "LIKE 'A%' tìm chữ bắt đầu bằng A; % thay cho một chuỗi, _ thay cho một ký tự."
  },
  {
    "id": "order",
    "title": "Sắp xếp và lấy những dòng đầu",
    "description": "ORDER BY sắp xếp kết quả: ASC tăng dần, DESC giảm dần."
  },
  {
    "id": "strings",
    "title": "Làm việc với dữ liệu chữ",
    "description": "Hàm nhận một giá trị trong ngoặc và trả về giá trị mới cho từng dòng."
  },
  {
    "id": "numeric-date",
    "title": "Tính toán với số và ngày",
    "description": "ROUND(x, n) làm tròn n chữ số; ABS lấy trị tuyệt đối."
  },
  {
    "id": "case-null",
    "title": "Phân loại và thay giá trị thiếu",
    "description": "CASE WHEN điều_kiện THEN kết_quả ELSE mặc_định END kiểm tra từ trên xuống và lấy nhánh đúng đầu tiên."
  },
  {
    "id": "aggregate",
    "title": "Từ nhiều dòng thành một con số",
    "description": "COUNT(*) đếm mọi dòng; COUNT(cột) đếm giá trị không NULL."
  },
  {
    "id": "group-having",
    "title": "Tính riêng cho từng nhóm",
    "description": "GROUP BY gom các dòng có cùng giá trị để tính từng nhóm."
  },
  {
    "id": "join",
    "title": "Ghép thông tin giữa các bảng",
    "description": "JOIN ghép dòng theo điều kiện ON, thường là hai cột mã cùng ý nghĩa."
  },
  {
    "id": "subquery",
    "title": "Giải câu hỏi nhỏ trước",
    "description": "Truy vấn con là một SELECT nằm trong ngoặc."
  },
  {
    "id": "mixed",
    "title": "Ghép các bước đã học",
    "description": "Đọc đề và tách thành: bảng nguồn → nối bảng → lọc dòng → tính theo nhóm → lọc nhóm → sắp xếp."
  }
]
export const sqlLessons: SqlLesson[] = data
export const sqlFixtures: { label: string; tables: SqlTable[] }[] = fixtures
export const sqlTables = sqlFixtures[0].tables
export const sqlSchema = Object.fromEntries(sqlTables.map(table => [table.name, table.columns]))
