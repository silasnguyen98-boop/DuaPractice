import data from './pythonBasicLessons.json' with {type:'json'}
export type TestCase = {
  expression: string
  expected: unknown
  label: string
}

export type PythonBasicFixture = {label:string;setup:string;expected?:unknown;stdin?:string[];tests?:TestCase[]}

export type Lesson = {
  id: string
  track: string
  number: string
  title: string
  unit: string
  duration: string
  concept: string
  prompt: string
  instruction: string
  hint: string
  answer: string
  starter: string
  tests: TestCase[]
  columns: string[]
  rows: string[][]
  goal: string
  packages?: string[]
  expectedChart?: string
  datasetUrl?: string
  plotting?: boolean
  difficulty?: string
  constraints?: string[]
  explanation?: string
  complexity?: string
  example?: string
  walkthrough?: string[]
  inputSetup?: string
  inputBindings?: Partial<Record<string,string>>
  stdin?: string[]
  fixtures?: PythonBasicFixture[]
  requiredSyntax?: string[]
}

export const tracks = [
  {
    "id": "intro",
    "title": "Làm quen từ số 0",
    "short": "Làm quen",
    "description": "8 bước nhỏ: chạy code, sửa nội dung, dùng biến và tự tính kết quả."
  },
  {
    "id": "print-variables",
    "title": "In kết quả và dùng biến",
    "short": "In kết quả và dùng biến",
    "description": "Biến là tên gắn với một giá trị."
  },
  {
    "id": "types",
    "title": "Kiểu dữ liệu và chuyển kiểu",
    "short": "Kiểu dữ liệu và chuyển kiểu",
    "description": "Chuỗi như \"12\" khác số 12."
  },
  {
    "id": "operators",
    "title": "Tính toán và so sánh",
    "short": "Tính toán và so sánh",
    "description": "+ - * / dùng để tính toán; // chia lấy nguyên, % lấy dư, ** lũy thừa."
  },
  {
    "id": "lists",
    "title": "Danh sách (list)",
    "short": "Danh sách (list)",
    "description": "List chứa nhiều giá trị trong dấu []."
  },
  {
    "id": "tuple-set",
    "title": "Tuple và tập hợp (set)",
    "short": "Tuple và tập hợp (set)",
    "description": "Tuple dùng dấu () và không sửa từng phần tử."
  },
  {
    "id": "strings",
    "title": "Xử lý chữ (string)",
    "short": "Xử lý chữ (string)",
    "description": "Chuỗi là dãy ký tự, cũng có chỉ số và slicing."
  },
  {
    "id": "conditions",
    "title": "Rẽ nhánh if / elif / else",
    "short": "Rẽ nhánh if / elif / else",
    "description": "if kiểm tra điều kiện."
  },
  {
    "id": "input-output",
    "title": "Nhập dữ liệu và định dạng kết quả",
    "short": "Nhập dữ liệu và định dạng kết quả",
    "description": "input(...) luôn trả về chữ."
  },
  {
    "id": "dicts",
    "title": "Từ điển (dictionary)",
    "short": "Từ điển (dictionary)",
    "description": "Dict ánh xạ khóa sang giá trị trong {}."
  },
  {
    "id": "loops",
    "title": "Vòng lặp for và while",
    "short": "Vòng lặp for và while",
    "description": "for đi lần lượt qua các phần tử; while lặp khi điều kiện còn đúng."
  },
  {
    "id": "builtins",
    "title": "Hàm có sẵn trong Python",
    "short": "Hàm có sẵn trong Python",
    "description": "len đếm phần tử; sum tính tổng; min/max tìm nhỏ nhất/lớn nhất; sorted trả list đã sắp; round làm tròn, abs lấy trị tuyệt đối."
  },
  {
    "id": "functions",
    "title": "Tự viết hàm",
    "short": "Tự viết hàm",
    "description": "def tên_hàm(tham_số): khai báo một hàm."
  },
  {
    "id": "comprehensions",
    "title": "Comprehension và generator",
    "short": "Comprehension và generator",
    "description": "[biểu_thức for phần_tử in dữ_liệu if điều_kiện] tạo list gọn từ một vòng lặp."
  },
  {
    "id": "errors",
    "title": "Đọc lỗi và xử lý ngoại lệ",
    "short": "Đọc lỗi và xử lý ngoại lệ",
    "description": "Lỗi cho biết chương trình dừng ở đâu và vì sao."
  },
  {
    "id": "modules-files",
    "title": "Thư viện, ngày tháng và tệp",
    "short": "Thư viện, ngày tháng và tệp",
    "description": "import đưa thư viện vào chương trình."
  },
  {
    "id": "mixed",
    "title": "Bài tập tổng hợp",
    "short": "Bài tập tổng hợp",
    "description": "Chia bài thành từng bước: đọc dữ liệu, làm sạch, xử lý, tổng hợp và trả kết quả."
  }
]
export const lessons: Lesson[] = data
