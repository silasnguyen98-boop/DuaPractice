import {databaseFoundationsDialogues} from './databaseFoundationsDialogues'
import {databaseVisualGuide} from './databaseFoundationsVisualGuide'
import {databaseCheckOptions,databaseRecapPoints} from './databaseFoundationsChecks'
import {databaseFoundationsReading} from './databaseFoundationsReading'

export const databaseFoundationsCourse = 'theory/database-foundations'
export const databaseFoundationsTitle = 'Nền tảng cơ sở dữ liệu'
export const databaseFoundationsDescription = 'Đọc và nối các bảng để hiểu số doanh thu trên báo cáo đến từ những đơn hàng nào.'
export const databaseFoundationsIntroduction = {
  title: 'Từ một đơn hàng đến con số doanh thu',
  paragraphs: [
    'Theo dõi một vài đơn ở cửa hàng Dưa Home để thấy dữ liệu được lưu, nối và đưa vào báo cáo như thế nào.',
    'Lớp có 5 chương và 32 bài. Mỗi bài giải thích khái niệm rồi dùng bảng hoặc sơ đồ để minh họa. Bạn có thể bắt đầu ngay cả khi chưa học SQL.',
  ],
}

type ExampleTable = { title: string; columns: string[]; rows: string[][]; emphasis?: number[]; note?: string }
type Step = { title: string; text: string }
type ExampleCode = { title: string; text: string }
export type DatabaseVisual =
  | { kind: 'tables'; title: string; tables: ExampleTable[] }
  | { kind: 'steps'; title: string; steps: Step[] }
  | { kind: 'compare'; title: string; options: Step[] }
  | { kind: 'code'; title: string; examples: ExampleCode[] }
  | { kind: 'order-storage'; title: string; orderId: string; products: {id: string; name: string}[] }
  | { kind: 'relationships'; title: string; links: { left: string; label: string; right: string }[] }
  | { kind: 'join'; title: string }
  | { kind: 'dashboard'; title: string; metric: string; items: {label: string; amount: number}[] }

export type DatabaseLesson = {
  id: string; title: string; category: string; intro: string; goals: string[]
  reading: (typeof databaseFoundationsReading)[number]
  illustration: DatabaseVisual
  guide: (typeof databaseVisualGuide)[number]
  dialogue: (typeof databaseFoundationsDialogues)[number]
  sections: Step[]; recap?: string[]; visual: DatabaseVisual
  check: { question: string; response: string; options: string[]; correctIndex: number }
}

const chapters = [
  '1. Làm quen với cơ sở dữ liệu',
  '2. Cấu trúc của cơ sở dữ liệu',
  '3. Mối quan hệ giữa các bảng',
  '4. Tìm và quản lý dữ liệu',
  '5. Cơ sở dữ liệu trong phân tích dữ liệu',
]
const table = (title: string, columns: string[], ...rows: string[][]): ExampleTable => ({title, columns, rows})
const tables = (title: string, ...examples: ExampleTable[]): DatabaseVisual => ({kind: 'tables', title, tables: examples})
const steps = (title: string, ...items: [string, string][]): DatabaseVisual => ({
  kind: 'steps', title, steps: items.map(([name, text]) => ({title: name, text})),
})
const compare = (title: string, ...items: [string, string][]): DatabaseVisual => ({
  kind: 'compare', title, options: items.map(([name, text]) => ({title: name, text})),
})
const code = (title: string, ...items: [string, string][]): DatabaseVisual => ({
  kind: 'code', title, examples: items.map(([name, text]) => ({title: name, text})),
})

const relationships = (title: string, ...links: [string, string, string][]): DatabaseVisual => ({
  kind: 'relationships', title, links: links.map(([left, label, right]) => ({left, label, right})),
})

const illustrations: Record<number, DatabaseVisual> = {
  1: steps('Hình dung từ một con số đến một cơ sở dữ liệu',
    ['Một giá trị', '320.000 ₫'], ['Một bản ghi', 'O101 · 03/12 · 320.000 ₫'], ['Cơ sở dữ liệu', 'Lưu các bảng đơn hàng, khách hàng và sản phẩm.']),
  2: relationships('Hình dung các bộ phận làm việc trên cùng một đơn',
    ['Bán hàng', 'tạo →', 'O101 · Chờ đóng gói'], ['Kho', 'cập nhật →', 'O101 · Đã đóng gói'], ['Chăm sóc khách', 'tra →', 'O101 · Đã đóng gói']),
  3: compare('Hình dung khi nào dùng Excel hoặc cơ sở dữ liệu',
    ['Excel · Thử giá bán', 'Đổi mức giảm giá trong một ô để xem doanh thu dự kiến.'],
    ['Cơ sở dữ liệu · Nhận đơn', 'Ghi đơn từ nhiều khách đang đặt cùng lúc.']),
  4: steps('Hình dung DBMS đứng giữa ứng dụng và dữ liệu',
    ['Ứng dụng', 'Gửi yêu cầu đọc hoặc ghi.'], ['DBMS', 'Thực hiện yêu cầu và trả kết quả.'], ['Dữ liệu', 'Chứa các bản ghi mà DBMS quản lý.']),
  5: {
    kind: 'order-storage',
    title: 'Hình dung hai cách lưu đơn O101',
    orderId: 'O101',
    products: [{id: 'P01', name: 'Đèn'}, {id: 'P02', name: 'Bóng đèn'}],
  },
  6: tables('Hình dung một dòng và một cột trong bảng',
    {...table('orders · cột trạng thái được tô màu', ['Mã đơn', 'Trạng thái', 'Số tiền'], ['O101', 'Đã thanh toán', '320.000 ₫'], ['O102', 'Chờ thanh toán', '180.000 ₫']), emphasis: [1]}),
  7: relationships('Hình dung cách chọn kiểu dữ liệu cho mã và số lượng',
    ['Mã sản phẩm 0012', '→', 'TEXT · giữ hai số 0 đầu'], ['Số lượng 12', '→', 'INTEGER · dùng để tính tổng']),
  8: compare('Hình dung sự khác nhau giữa NULL, 0 và chuỗi rỗng',
    ['NULL', 'Chưa biết có giảm giá hay không.'], ['0', 'Đã xác nhận giảm 0 đồng.'], ["''", 'Ghi chú là đoạn chữ không có ký tự nào.']),
  9: tables('Hình dung khóa chính phân biệt hai khách trùng tên',
    {...table('customers', ['Mã khách · PK', 'Tên'], ['C01', 'An'], ['C03', 'An']), emphasis: [0]}),
  10: relationships('Hình dung cách dùng mã khách trên đơn để tìm hồ sơ',
    ['Đơn O101 · mã khách C01', 'tham chiếu →', 'Hồ sơ C01 · tên An']),
  11: relationships('Hình dung ràng buộc kiểm tra dữ liệu trước khi ghi',
    ['Số lượng 2', '→', 'Được ghi'], ['Số lượng −1', '→', 'Bị chặn bởi CHECK'], ['Số lượng chưa nhập', '→', 'Bị chặn bởi NOT NULL']),
  12: compare('Hình dung vì sao một đơn có thể chiếm hai dòng',
    ['Mức đơn hàng', 'O101 chiếm một dòng, tổng 320.000 ₫.'],
    ['Mức dòng hàng', 'O101 có hai dòng: đèn 250.000 ₫ và bóng đèn 70.000 ₫.']),
  13: tables('Hình dung địa chỉ khách được lưu một lần',
    {...table('Địa chỉ nằm trong từng đơn', ['Mã đơn', 'Địa chỉ hiện tại'],
      ['O101', 'Địa chỉ A'], ['O102', 'Địa chỉ A']), emphasis: [1], note: 'Địa chỉ A lặp ở hai dòng đơn.'},
    {...table('Địa chỉ nằm trong hồ sơ khách', ['Mã đơn', 'Mã khách'],
      ['O101', 'C01'], ['O102', 'C01']), emphasis: [1], note: 'Địa chỉ A lưu một lần ở hồ sơ C01.'}),
  14: relationships('Hình dung số bản ghi có thể nối với nhau',
    ['Đơn hàng', '1 ↔ 0…1', 'Hóa đơn'], ['Khách hàng', '1 ↔ 0…N', 'Đơn hàng'], ['Đơn hàng', 'N ↔ N', 'Sản phẩm']),
  15: tables('Hình dung một đơn có tối đa một hóa đơn',
    {...table('invoices · mỗi mã đơn chỉ xuất hiện một lần', ['Mã đơn · PK + FK', 'Số hóa đơn'], ['O101', 'HD-01']), emphasis: [0]}),
  16: relationships('Hình dung một khách có thể đặt nhiều đơn',
    ['Khách C01 · An', '→', 'Đơn O101'], ['Khách C01 · An', '→', 'Đơn O102']),
  17: relationships('Hình dung bảng trung gian nối đơn với sản phẩm',
    ['Đơn O101', 'qua L1 →', 'Sản phẩm P01'], ['Đơn O101', 'qua L2 →', 'Sản phẩm P02'],
    ['Đơn O102', 'qua L3 →', 'Sản phẩm P01']),
  18: relationships('Hình dung cách đọc một nét nối trong ERD',
    ['customers · PK customer_id', '1 ↔ 0…N', 'orders · FK customer_id']),
  19: relationships('Hình dung mỗi thuộc tính đi cùng đúng khóa',
    ['product_id = P01', 'xác định →', 'Tên sản phẩm hiện tại: Đèn'], ['line_id = L1', 'xác định →', 'Số lượng mua trên dòng: 1']),
  20: steps('Hình dung cách bảng tổng giúp báo cáo đọc số đã tính sẵn',
    ['Dòng hàng', 'Giữ từng lần bán.'], ['Bảng tổng hợp', 'Cộng sẵn doanh thu theo ngày và nhóm.'], ['Báo cáo', 'Đọc số đã tính ở lần cập nhật gần nhất.']),
  21: relationships('Hình dung ba phần của một truy vấn SQL',
    ['FROM', '→', 'Lấy dữ liệu ở orders'], ['WHERE', '→', 'Giữ đơn đã thanh toán'], ['SELECT', '→', 'Trả về mã và số tiền của đơn']),
  22: relationships('Hình dung mỗi đơn tạo một dòng khi nối với khách',
    ['C01 · An', '→', 'Khớp O101'], ['C01 · An', '→', 'Khớp O102'], ['C02 · Bình', '→', 'Không có đơn khớp']),
  23: compare('Hình dung bảng lưu đơn và view chỉ hiện đơn đã thanh toán',
    ['Table · orders', 'Lưu O101 đã trả và O102 chờ trả.'],
    ['View thường · paid_orders', 'Dùng truy vấn đã lưu để chỉ hiện O101 khi được đọc.']),
  24: steps('Hình dung đường tìm đơn qua chỉ mục',
    ['Giá trị cần tìm', 'customer_id = C01'], ['Chỉ mục', 'Tra vị trí các dòng mang mã C01.'], ['Bảng orders', 'Đọc các dòng ở vị trí tìm được.']),
  25: compare('Hình dung kết quả khi giao dịch hoàn tất hoặc bị hủy',
    ['COMMIT', 'Đã tạo đơn. Tồn kho giảm từ 1 xuống 0.'],
    ['ROLLBACK', 'Đơn vừa thêm bị hủy. Tồn kho vẫn còn 1.']),
  26: tables('Hình dung một bản ghi hợp lệ vẫn có thể lệch thực tế',
    {...table('Đối soát đơn O101', ['Tiền trong đơn', 'Tiền thực thu', 'Chênh lệch'], ['320.000 ₫', '300.000 ₫', '20.000 ₫']), emphasis: [2]}),
  27: compare('Hình dung quy mô của một giao dịch và một truy vấn phân tích',
    ['OLTP · Một lần thanh toán', 'Cập nhật trạng thái của O101.'],
    ['OLAP · Nhiều kỳ bán hàng', 'Đọc giao dịch của 20 cửa hàng để so tổng doanh thu theo quý.']),
  28: relationships('Hình dung nơi tìm ba loại dữ liệu bán hàng',
    ['Trạng thái vừa ghi của O101', '→', 'Cơ sở dữ liệu vận hành'], ['Doanh thu theo kênh đã thống nhất cách tính', '→', 'Data Warehouse'],
    ['Nhật ký thanh toán gốc', '→', 'Hồ dữ liệu nếu có lưu nhật ký']),
  29: compare('Hình dung bước biến đổi nằm ở đâu trong ETL và ELT',
    ['ETL', 'Lấy đơn → Đổi múi giờ → Nạp vào kho.'],
    ['ELT', 'Lấy đơn → Nạp vào kho → Đổi múi giờ trong kho.']),
  30: relationships('Hình dung lấy số tiền và tên nhóm từ hai bảng',
    ['fact_sales · dòng L1, doanh thu 250.000 ₫', 'khóa 501 →', 'dim_product · Đèn, nhóm Chiếu sáng']),
  31: compare('Hình dung tìm nhóm sản phẩm trong mô hình sao và bông tuyết',
    ['Star', 'fact_sales → dim_product (chứa tên nhóm).'],
    ['Snowflake', 'fact_sales → dim_product → dim_category (chứa tên nhóm).']),
  32: steps('Hình dung con số 320.000 ₫ đi từ đơn hàng lên báo cáo',
    ['Giao dịch O101', 'Thanh toán 320.000 ₫.'], ['Bảng phân tích', 'L1: 250.000 ₫ và L2: 70.000 ₫.'], ['Bảng theo dõi', 'Cộng tiền của hai dòng vào báo cáo ngày 03/12, ngày khách thanh toán.']),
}

function lesson(
  number: number, chapter: number, title: string, goal: string,
  visual: DatabaseVisual, takeaway: string, question: string, response: string,
): DatabaseLesson {
  const options = [...databaseCheckOptions[number]]
  const correctIndex = (number - 1) % options.length
  const [correctOption] = options.splice(0, 1)
  options.splice(correctIndex, 0, correctOption)
  return {
    id: `database-${String(number).padStart(2, '0')}`, title, category: chapters[chapter - 1], intro: goal,
    illustration: illustrations[number],
    goals: [goal], reading: databaseFoundationsReading[number], guide: databaseVisualGuide[number], dialogue: databaseFoundationsDialogues[number], visual,
    sections: [{title: 'Ghi nhớ nhanh', text: takeaway}], recap: databaseRecapPoints[number],
    check: {question, response, options, correctIndex},
  }
}

const customers = table('customers', ['customer_id · PK', 'Tên'], ['C01', 'An'], ['C02', 'Bình'])
const orders = table('orders', ['order_id · PK', 'customer_id · FK'], ['O101', 'C01'], ['O102', 'C01'])

export const joinExample = { customers, orders }

export const databaseFoundationsLessons = [
  lesson(1, 1, 'Dữ liệu và cơ sở dữ liệu là gì?',
    'Phân biệt dữ liệu riêng lẻ với một bộ dữ liệu được tổ chức.',
    steps('Một đơn hàng được ghi lại', ['Dữ liệu', 'O101 · 03/12 · 320.000 ₫'], ['Bản ghi', 'Các giá trị nằm trong cùng một dòng đơn hàng.'], ['Cơ sở dữ liệu', 'Đơn hàng, khách hàng và sản phẩm được lưu theo cấu trúc.']),
    'Cơ sở dữ liệu là tập dữ liệu được tổ chức để có thể lưu, tìm và cập nhật.',
    '320.000 ₫ đứng riêng giúp ta biết điều gì?', 'Đó là một giá trị. Mã đơn và tên cột cho biết giá trị này là số tiền của đơn nào.'),

  lesson(2, 1, 'Tại sao doanh nghiệp cần cơ sở dữ liệu?',
    'Giải thích cách dữ liệu chung giúp các bộ phận phối hợp.',
    steps('Một mã đơn, nhiều bộ phận', ['Bán hàng', 'Tạo O101 khi khách đặt.'], ['Kho', 'Cập nhật O101 khi đóng gói xong.'], ['Chăm sóc khách', 'Tra trạng thái O101 khi khách hỏi.']),
    'Một nguồn dữ liệu chung giúp các bộ phận theo dõi cùng một đơn và phân quyền theo công việc.',
    'Kho vừa cập nhật “Đã đóng gói”. Chăm sóc khách tra theo gì?', 'Tra mã O101 để xem cập nhật của đúng đơn.'),

  lesson(3, 1, 'Excel và cơ sở dữ liệu khác nhau như thế nào?',
    'Chọn công cụ theo cách dữ liệu được nhập, chia sẻ và kiểm soát.',
    tables('Chọn theo công việc', table('Hai tình huống ở Dưa Home', ['Nhu cầu', 'Excel', 'Cơ sở dữ liệu có hệ quản trị'],
      ['Tính thử khi đổi giá', 'Sửa ô và công thức', 'Truy vấn hoặc xuất dữ liệu'],
      ['Web ghi nhiều đơn cùng lúc', 'Dùng để xem dữ liệu đã tải xuống', 'Lưu các đơn và kiểm tra quy tắc nhập'])),
    'Excel thuận tiện để tính thử hoặc phân tích. Hệ quản trị cơ sở dữ liệu giúp ứng dụng lưu và tìm dữ liệu, đồng thời kiểm tra quyền và các quy tắc khi ghi đơn.',
    'Bạn cần xem điều gì xảy ra nếu giá bán giảm 5%. Bắt đầu ở đâu?', 'Excel là lựa chọn nhanh nếu bạn đã có dữ liệu cần tính.'),

  lesson(4, 1, 'Hệ quản trị cơ sở dữ liệu (DBMS)',
    'Xác định vai trò của ứng dụng, DBMS và dữ liệu.',
    steps('Đường đi của một yêu cầu đọc', ['Ứng dụng', 'Gửi yêu cầu tìm đơn O101.'], ['DBMS', 'Kiểm tra quyền, tìm dữ liệu và thực thi truy vấn.'], ['Kết quả', 'Ứng dụng nhận trạng thái “Đã giao”.']),
    'PostgreSQL và SQLite là ví dụ về DBMS. Dữ liệu đơn hàng là nội dung được các hệ này quản lý.',
    'Khi khách tra O101, thành phần nào đọc bảng đơn và trả trạng thái cho ứng dụng?', 'Hệ quản trị cơ sở dữ liệu (DBMS) tìm đúng dòng O101 trong bảng đơn và trả trạng thái cho ứng dụng.'),

  lesson(5, 1, 'Cơ sở dữ liệu quan hệ và NoSQL',
    'Nhận ra hai cách tổ chức cùng một đơn hàng.',
    code('Cùng một đơn O101', ['Quan hệ · hai bảng', 'orders(order_id)\nO101\n\norder_items(order_id, product_id)\nO101, P01\nO101, P02'],
      ['NoSQL · ví dụ dạng tài liệu', '{\n  "order_id": "O101",\n  "items": ["P01", "P02"]\n}']),
    'SQL là ngôn ngữ phổ biến để làm việc với bảng quan hệ. NoSQL là nhóm mô hình gồm tài liệu, khóa-giá trị và những dạng khác.',
    'Trong ví dụ quan hệ, dùng giá trị nào để tìm các món của O101?', 'Trong bảng các món của đơn (order_items), tìm các dòng có mã đơn (order_id) là O101.'),

  lesson(6, 2, 'Bảng, dòng và cột (Table, Row, Column)',
    'Chỉ ra bảng, dòng, cột và một giá trị cụ thể.',
    tables('Bảng orders', table('Mỗi dòng là một đơn', ['order_id', 'status', 'amount_vnd'],
      ['O101', 'Đã thanh toán', '320.000'], ['O102', 'Chờ thanh toán', '180.000'])),
    'Trong bảng đơn hàng, mỗi dòng là một đơn. Mỗi cột ghi cùng một loại thông tin cho mọi đơn, chẳng hạn mã đơn hoặc số tiền.',
    '180.000 nằm ở dòng và cột nào?', 'Dòng đơn O102, cột amount_vnd.'),

  lesson(7, 2, 'Các kiểu dữ liệu (Data Types)',
    'Chọn kiểu phù hợp với ý nghĩa và phép tính của một cột.',
    tables('Kiểu dữ liệu minh họa', table('Các cột trong hệ thống bán hàng', ['Cột', 'Kiểu', 'Giá trị'],
      ['product_code', 'TEXT', '0012'], ['quantity', 'INTEGER', '2'], ['unit_price', 'NUMERIC(12,2)', '159000.00'],
      ['order_date', 'DATE', '2026-12-03'], ['is_paid', 'BOOLEAN', 'TRUE'])),
    'Chọn kiểu theo việc cần làm với dữ liệu. Mã có số 0 đầu thường nên lưu dạng chữ.',
    'Lưu mã “0012” dưới dạng số nguyên có rủi ro gì?', 'Nếu lưu dưới dạng số, 0012 thành 12 và mất hai số 0 ở đầu mã.'),

  lesson(8, 2, 'Giá trị NULL và những điều cần lưu ý',
    'Phân biệt NULL, 0 và chuỗi rỗng.',
    tables('Ô thiếu dữ liệu nói gì?', table('Ba giá trị dễ nhầm', ['Giá trị', 'Ý nghĩa trong ví dụ', 'Cách kiểm tra bằng SQL'],
      ['NULL', 'Chưa biết mức giảm', 'discount IS NULL'], ['0', 'Xác nhận không giảm', 'discount = 0'],
      ["''", 'Ghi chú là chuỗi rỗng', "note = ''"])),
    'Dùng IS NULL để tìm giá trị thiếu. Khi tính trung bình, AVG bỏ qua NULL và vẫn tính số 0.',
    'Trung bình của NULL, 0 và 20.000 là bao nhiêu?', '10.000. AVG lấy (0 + 20.000) chia cho hai giá trị đã biết.'),

  lesson(9, 2, 'Khóa chính (Primary Key)',
    'Xác định cột nhận diện duy nhất mỗi dòng.',
    tables('Mỗi bảng dùng một mã để phân biệt các dòng',
      {...table('Khách hàng', ['customer_id · PK', 'Tên', 'Khu vực'],
        ['C01', 'An', 'Hà Nội'], ['C03', 'An', 'Đà Nẵng']), emphasis: [0]},
      {...table('Đơn hàng', ['order_id · PK', 'customer_id · FK', 'order_date'],
        ['O101', 'C01', '03/12'], ['O102', 'C01', '03/12'], ['O103', 'C03', '04/12']), emphasis: [0]}),
    'Khóa chính có thể gồm một hoặc nhiều cột. Giá trị khóa của mỗi dòng phải khác các dòng khác. Nếu khóa gồm nhiều cột, mỗi cột phải có giá trị.',
    'Trong bảng Đơn hàng, cột nào phù hợp làm khóa chính?', 'order_id nhận diện từng đơn. customer_id và order_date đều có thể lặp, như ở O101 và O102.'),

  lesson(10, 2, 'Khóa ngoại (Foreign Key)',
    'Theo khóa ngoại từ một đơn sang đúng khách hàng.',
    tables('Dùng mã khách trong bảng đơn để tìm hồ sơ khách', customers, orders),
    'Khi một đơn có mã khách, khóa ngoại giúp bảo đảm mã đó đã có trong bảng khách hàng. Nhiều đơn có thể dùng chung một mã khách.',
    'Nếu chưa có hồ sơ khách C99, hệ thống có chấp nhận đơn ghi mã khách C99 không?', 'DBMS sẽ từ chối nếu ràng buộc khóa ngoại đang được áp dụng.'),

  lesson(11, 2, 'Các ràng buộc dữ liệu (Constraints)',
    'Ghép được một lỗi nhập với ràng buộc phù hợp.',
    tables('Bốn lỗi nhập, bốn cách chặn', table('Các quy tắc ví dụ', ['Lỗi nhập', 'Ràng buộc'],
      ['Bỏ trống trạng thái', 'NOT NULL'], ['Dùng lại mã vận đơn đã có', 'UNIQUE'],
      ['Số lượng âm', 'CHECK (quantity > 0)'], ['Mã khách không tồn tại', 'FOREIGN KEY'])),
    'Ràng buộc chặn các lỗi đã được mô tả. Nếu số lượng bắt buộc có giá trị, dùng cả NOT NULL và CHECK.',
    'Cần quy tắc nào để số lượng vừa phải được nhập, vừa lớn hơn 0?', 'NOT NULL để bắt buộc nhập và CHECK (quantity > 0) để kiểm tra giá trị.'),

  lesson(12, 2, 'Mức độ chi tiết của dữ liệu (Granularity)',
    'Nói được “một dòng là gì” trước khi đếm hoặc cộng.',
    tables('Hai mức chi tiết của cùng một đơn',
      table('orders · một dòng mỗi đơn', ['order_id', 'Tổng tiền'], ['O101', '320.000']),
      table('order_items · một dòng mỗi dòng hàng', ['line_id', 'order_id', 'Sản phẩm', 'Thành tiền'],
        ['L1', 'O101', 'Đèn', '250.000'], ['L2', 'O101', 'Bóng đèn', '70.000'])),
    'Trong bảng dòng hàng, một đơn có thể chiếm nhiều dòng. Muốn đếm đơn, chỉ tính mỗi mã đơn một lần.',
    'Nếu JOIN rồi cộng tổng tiền đơn trên hai dòng hàng, kết quả sai thế nào?', '320.000 bị cộng hai lần thành 640.000.'),

  lesson(13, 3, 'Tại sao dữ liệu được chia thành nhiều bảng?',
    'Giải thích vì sao mỗi bảng nên đại diện cho một loại thông tin.',
    compare('Sửa địa chỉ hiện tại của An', ['Gộp đơn và khách', 'Địa chỉ hiện tại của An lặp ở O101 và O102. Sửa sót một dòng sẽ tạo hai giá trị.'],
      ['Tách khách và đơn', 'Sửa địa chỉ hiện tại ở khách C01. Các đơn liên kết đến khách qua mã C01.']),
    'Tách thông tin dùng chung giúp cập nhật đúng chỗ. Địa chỉ đã dùng để giao đơn cũ có thể lưu riêng trên đơn để tra lại khi cần.',
    'Đổi địa chỉ hiện tại của An có nên sửa địa chỉ của đơn đã giao?', 'Giữ nguyên địa chỉ đã dùng để giao đơn cũ. Chỉ đổi địa chỉ hiện tại trong hồ sơ khách.'),

  lesson(14, 3, 'Mối quan hệ giữa các bảng và số dòng có thể nối (Cardinality)',
    'Đọc một mối quan hệ để biết mỗi dòng có thể nối với bao nhiêu dòng ở bảng kia.',
    compare('Ba kiểu liên kết', ['1 ↔ 1', 'Một đơn có tối đa một hóa đơn trong ví dụ.'], ['1 → N', 'Một khách có thể có nhiều đơn.'],
      ['N ↔ N', 'Một đơn có nhiều sản phẩm và một sản phẩm có thể nằm trong nhiều đơn.']),
    'Hỏi cả hai chiều. Một khách có thể chưa đặt đơn, nhưng mỗi đơn trong mô hình này phải thuộc một khách.',
    'Hôm nay mỗi khách mới có đúng một đơn. Nếu ngày mai khách có thể mua thêm, quan hệ có bắt buộc là một-một không?', 'Vẫn là 1-N nếu quy tắc cho phép một khách đặt thêm đơn.'),

  lesson(15, 3, 'Quan hệ một-một (One-to-One)',
    'Dùng mã đơn duy nhất trong bảng hóa đơn để mỗi đơn có tối đa một hóa đơn.',
    tables('Một đơn ↔ tối đa một hóa đơn',
      table('orders', ['order_id · PK'], ['O101'], ['O102']),
      table('invoices', ['order_id · PK + FK', 'invoice_no'], ['O101', 'HD-01'])),
    'Dùng order_id làm khóa chính và khóa ngoại trong invoices để một đơn chỉ xuất hiện tối đa một lần ở đó.',
    'Đơn O102 chưa có hóa đơn có hợp lệ không?', 'Có. Mô hình này cho phép mỗi đơn có 0 hoặc 1 hóa đơn.'),

  lesson(16, 3, 'Quan hệ một-nhiều (One-to-Many)',
    'Xem vì sao một khách có nhiều đơn, và mã khách được lưu trong bảng nào.',
    tables('1 khách → N đơn', customers, orders),
    'Bảng khách chỉ có một hồ sơ C01. Bảng đơn có thể có nhiều đơn cùng mang mã khách C01.',
    'Muốn liên kết O103 với An, cần thêm dòng ở bảng nào?', 'Thêm O103 vào orders với customer_id là C01.'),

  lesson(17, 3, 'Quan hệ nhiều-nhiều (Many-to-Many)',
    'Dùng bảng dòng hàng để biết mỗi đơn có sản phẩm nào và mua bao nhiêu.',
    tables('orders → order_items ← products',
      table('order_items · bảng trung gian', ['line_id · PK', 'order_id · FK', 'product_id · FK', 'Số lượng'],
        ['L1', 'O101', 'P01', '1'], ['L2', 'O101', 'P02', '2'], ['L3', 'O102', 'P01', '1'])),
    'Bảng trung gian ghi một dòng hàng, kèm mã đơn, mã sản phẩm và số lượng của riêng dòng đó.',
    'P01 xuất hiện trong bao nhiêu đơn khác nhau?', 'Hai đơn, O101 và O102.'),

  lesson(18, 3, 'Sơ đồ thực thể liên kết (ERD)',
    'Đọc tên bảng, mã dùng để nối và số dòng có thể nối ở mỗi phía.',
    relationships('Sơ đồ bán hàng · N nghĩa là nhiều dòng',
      ['customers (PK customer_id)', '1 → 0…N', 'orders (FK customer_id)'],
      ['orders (PK order_id)', '1 → 1…N', 'order_items (FK order_id)'],
      ['products (PK product_id)', '1 → 0…N', 'order_items (FK product_id)']),
    'Đọc từng đường nối riêng. Mỗi dòng trong order_items thuộc đúng một đơn và ghi đúng một sản phẩm.',
    'Muốn biết khách An từng mua sản phẩm nào, đi qua các bảng nào?', 'customers → orders → order_items → products.'),

  lesson(19, 3, 'Chuẩn hóa cơ sở dữ liệu (Normalization)',
    'Tách tên sản phẩm dùng chung khỏi số lượng mua của từng dòng hàng.',
    steps('Từ dòng hàng có cột lặp đến các bảng có khóa',
      ['Dòng ban đầu', 'L1 · O101 · P01 · Đèn · 1'], ['products', 'P01 → tên sản phẩm Đèn'], ['order_items', 'L1 → O101, P01 và số lượng 1']),
    'Chuẩn hóa giúp sửa thông tin ở đúng chỗ. Ví dụ, khi đổi tên sản phẩm, chỉ sửa một lần trong danh mục.',
    'Tên “Đèn” thuộc bảng nào nếu đó là tên hiện tại của P01?', 'Bảng products, vì tên sản phẩm phụ thuộc vào product_id.'),

  lesson(20, 3, 'Phi chuẩn hóa dữ liệu (Denormalization)',
    'Hiểu vì sao bảng tổng giúp xem báo cáo nhanh hơn và cần được cập nhật đều.',
    tables('Bảng tổng hợp bỏ mã đơn, giữ ngày và nhóm hàng',
      table('Một dòng cho mỗi ngày và nhóm', ['Ngày bán', 'Nhóm hàng', 'Doanh thu'],
        ['03/12', 'Chiếu sáng', '320.000 ₫'], ['03/12', 'Đồ bếp', '180.000 ₫'])),
    'Phi chuẩn hóa là chủ động thêm dữ liệu lặp hoặc kết quả đã tính để phục vụ cách đọc cụ thể. Cần biết nguồn nào là dữ liệu gốc.',
    'Khách vừa hoàn hàng sau lần làm mới gần nhất. Bảng báo cáo có tự đổi không?', 'Số trên báo cáo chỉ đổi sau lần cập nhật đã ghi nhận việc hoàn hàng.'),

  lesson(21, 4, 'SQL là gì và hoạt động như thế nào?',
    'Đọc một truy vấn SELECT, FROM và WHERE.',
    code('Lấy mã và số tiền của đơn đã trả', ['Truy vấn SQL', "SELECT order_id, amount_vnd\nFROM orders\nWHERE status = 'paid';"],
      ['Ví dụ kết quả', 'order_id | amount_vnd\nO101     | 320000']),
    'SELECT chọn cột, FROM chỉ nguồn và WHERE giữ những dòng thỏa điều kiện.',
    'Muốn chỉ xem mã đơn, bỏ cột nào?', 'Bỏ amount_vnd khỏi SELECT.'),

  lesson(22, 4, 'JOIN ghép các dòng giữa hai bảng như thế nào?',
    'Dự đoán số dòng tạo ra khi nối khách hàng với đơn.',
    {kind: 'join', title: 'Nối khách hàng với đơn theo customer_id'},
    'JOIN ghép từng cặp dòng thỏa điều kiện. Một khách có hai đơn sẽ tạo hai cặp khớp.',
    'Dùng kiểu nối nào để danh sách vẫn có Bình dù Bình chưa đặt đơn?', 'Dùng LEFT JOIN và đặt bảng khách hàng (customers) trước chữ JOIN.'),

  lesson(23, 4, 'Bảng (Table) và View khác nhau như thế nào?',
    'Phân biệt bảng lưu dữ liệu với view lưu câu truy vấn dưới một tên riêng.',
    code('Dùng view cho đơn đã thanh toán', ['Định nghĩa view thường', "CREATE VIEW paid_orders AS\nSELECT order_id, amount_vnd\nFROM orders\nWHERE status = 'paid';"],
      ['Khi cần xem', 'SELECT * FROM paid_orders;']),
    'Table lưu dòng dữ liệu. View thường lưu định nghĩa truy vấn và đọc dữ liệu nguồn khi được truy vấn.',
    'Khi O102 đã thanh toán và bảng đơn đã cập nhật, view paid_orders có thêm đơn nào?', 'View có thêm O102 khi câu truy vấn đọc được trạng thái mới trong bảng đơn.'),

  lesson(24, 4, 'Chỉ mục (Index) giúp tìm dữ liệu nhanh hơn thế nào?',
    'Hiểu khi nào chỉ mục giúp tra nhanh hơn và vì sao nó tốn chỗ lưu cũng như công cập nhật.',
    compare('Tìm đơn có customer_id = C01', ['Quét bảng', 'DBMS có thể kiểm tra nhiều dòng để tìm các đơn khớp.'],
      ['Tra chỉ mục customer_id', 'DBMS có thể tìm đơn nhanh hơn. Chỉ mục chiếm thêm chỗ lưu và cần cập nhật khi dữ liệu thay đổi.']),
    'Khi cần gần hết bảng, hệ quản trị có thể đọc lần lượt các dòng vì cách đó có thể ít tốn công hơn tra chỉ mục.',
    'Tạo chỉ mục trên mọi cột có lợi cho bảng nhận nhiều đơn mới không?', 'Không nhất thiết. Mỗi chỉ mục làm tăng chi phí ghi và cần thêm dung lượng.'),

  lesson(25, 4, 'Giao dịch (Transaction) và nguyên tắc ACID',
    'Xem đơn và số hàng trong kho thay đổi ra sao khi xác nhận hoặc hủy giao dịch.',
    code('Hai lệnh ghi nằm trong cùng một giao dịch',
      ['Khi mọi bước thành công', 'BEGIN;\n-- Ghi đơn mới\n-- Trừ tồn kho\nCOMMIT;'],
      ['Khi lỗi ở bước trừ tồn', 'BEGIN;\n-- Ghi đơn mới\n-- Bước trừ tồn gặp lỗi\nROLLBACK;']),
    'ACID gồm tính nguyên tử, nhất quán, cô lập giữa các giao dịch và độ bền của thay đổi đã commit.',
    'Hệ thống đã thêm đơn nhưng chưa trừ được hàng trong kho. Lệnh ROLLBACK sẽ làm gì?', 'Đơn vừa thêm bị hủy cùng những cập nhật khác trong giao dịch đó.'),

  lesson(26, 4, 'Tính toàn vẹn và chất lượng dữ liệu',
    'Phân biệt quy tắc lưu dữ liệu với việc so số đã lưu với số thực tế.',
    tables('Những lỗi cần hai lớp kiểm tra', table('Ba dấu hiệu ở hệ thống đơn hàng', ['Dấu hiệu', 'Cách kiểm tra'],
      ['Đơn tham chiếu tới khách không tồn tại', 'Khóa ngoại'], ['Số tiền hợp lệ nhưng lệch thanh toán', 'Đối soát với cổng thanh toán'],
      ['Thiếu đơn ở nguồn báo cáo', 'So số lượng đơn theo ngày với nguồn vận hành'])),
    'Ràng buộc giữ cấu trúc và liên kết hợp lệ. Đối soát giúp phát hiện sai lệch so với thực tế nghiệp vụ.',
    'Đơn ghi 320.000 nhưng thanh toán chỉ thu 300.000. Bước nào phát hiện?', 'Đối soát với giao dịch thanh toán theo mã đơn.'),

  lesson(27, 5, 'OLTP và OLAP khác nhau như thế nào?',
    'Phân biệt khối lượng công việc giao dịch với khối lượng phân tích.',
    tables('Cùng dữ liệu bán hàng, khác phạm vi xử lý',
      table('Ví dụ về một giao dịch và một báo cáo', ['Yêu cầu', 'Phạm vi', 'Đầu ra'],
        ['Xác nhận thanh toán O101', 'Một đơn', 'Trạng thái đã trả'],
        ['So doanh thu theo quý', '20 cửa hàng, dữ liệu nhiều tháng', 'Tổng theo quý và cửa hàng'])),
    'OLTP xử lý từng giao dịch, còn OLAP tổng hợp nhiều giao dịch. Có thể tách hai công việc để việc chạy báo cáo ít ảnh hưởng đến tốc độ đặt hàng.',
    'So doanh thu theo quý của 20 cửa hàng là công việc OLTP hay OLAP?', 'OLAP, vì truy vấn tổng hợp nhiều dữ liệu theo thời gian và cửa hàng.'),

  lesson(28, 5, 'Cơ sở dữ liệu vận hành, kho dữ liệu và hồ dữ liệu',
    'Biết nơi tìm trạng thái đơn, số liệu báo cáo hoặc nhật ký lỗi.',
    compare('Dữ liệu bán hàng có thể nằm ở đâu?', ['Cơ sở dữ liệu vận hành', 'Lưu đơn hàng và số hàng còn trong kho mà website đang dùng.'],
      ['Data Warehouse', 'Dữ liệu đã tích hợp và có cấu trúc cho báo cáo.'], ['Data Lake', 'Lưu nhiều dạng dữ liệu như tệp gốc, log và dữ liệu đã xử lý.']),
    'Ba khái niệm mô tả vai trò lưu trữ. Một hệ thống có thể kết hợp các vai trò tùy kiến trúc.',
    'Muốn xem nhật ký gốc để tìm lỗi ở bước thanh toán, nên tìm ở đâu?', 'Tìm trong hồ dữ liệu (Data Lake) nếu hệ thống có lưu nhật ký gốc ở đó.'),

  lesson(29, 5, 'ETL và ELT đưa dữ liệu vào kho như thế nào?',
    'Xác định thứ tự lấy, nạp và biến đổi dữ liệu.',
    tables('Cùng một lần thanh toán có thể rơi vào hai ngày tùy múi giờ',
      table('Giao dịch O101 đổi từ UTC sang giờ Việt Nam', ['Lúc ghi nguồn · UTC', 'Lúc báo cáo · UTC+7', 'Ngày báo cáo'],
        ['02/12 · 18:30', '03/12 · 01:30', '03/12'])),
    'Cả hai cách đều có bước biến đổi dữ liệu. Vị trí của bước đó thay đổi.',
    'Dữ liệu đơn được đưa vào kho trước, sau đó mới dùng SQL để chỉnh dữ liệu. Đây là ETL hay ELT?', 'ELT. Bước đưa dữ liệu vào kho (Load) diễn ra trước bước chỉnh dữ liệu (Transform).'),

  lesson(30, 5, 'Bảng sự kiện (Fact Table) và bảng chiều (Dimension Table)',
    'Biết bảng nào lưu số tiền và bảng nào cho biết sản phẩm thuộc nhóm nào.',
    tables('Fact bán hàng nối với dimension sản phẩm',
      table('fact_sales · một dòng mỗi dòng hàng', ['line_id', 'product_key', 'quantity', 'revenue_vnd'], ['L1', '501', '1', '250.000'], ['L2', '502', '2', '70.000']),
      table('dim_product · mô tả sản phẩm', ['product_key', 'Tên', 'Nhóm'], ['501', 'Đèn', 'Chiếu sáng'], ['502', 'Bóng đèn', 'Chiếu sáng'])),
    'Fact ghi sự kiện hoặc phép đo ở một mức chi tiết. Dimension cung cấp thông tin mô tả để lọc và nhóm.',
    'Muốn tính doanh thu nhóm Chiếu sáng, tìm nhóm ở bảng nào và cộng số tiền ở bảng nào?', 'Lọc nhóm bằng dim_product, cộng fact_sales.revenue_vnd. Hai dòng mẫu cộng được 320.000 ₫.'),

  lesson(31, 5, 'Mô hình sao (Star Schema) và mô hình bông tuyết (Snowflake Schema)',
    'Tìm xem tên nhóm hàng nằm ngay trong bảng sản phẩm hay ở một bảng nối thêm.',
    relationships('So đường nối riêng của nhánh sản phẩm',
      ['Star · fact_sales', '→', 'dim_product chứa tên và nhóm'],
      ['Snowflake · fact_sales', '→', 'dim_product chứa tên và mã nhóm'],
      ['Snowflake · dim_product', '→', 'dim_category chứa tên nhóm']),
    'Star thường có đường lọc ngắn hơn. Snowflake tách thuộc tính thành các bảng liên quan và có thể cần thêm phép nối.',
    'Nếu tên nhóm hàng ở bảng riêng và phải nối qua bảng sản phẩm (dim_product) mới lấy được, đây là mô hình nào?', 'Snowflake.'),

  lesson(32, 5, 'Từ giao dịch đến bảng theo dõi doanh thu (Dashboard)',
    'Tìm các đơn hàng đứng sau một số liệu trên báo cáo và kiểm tra cách tính.',
    {kind:'dashboard', title:'Doanh thu từ đơn đã thanh toán · 03/12 · O101', metric:'Doanh thu từ đơn',
      items:[{label:'L1 · Đèn', amount:250000},{label:'L2 · Bóng đèn', amount:70000}]},
    'Khi số liệu lệch, kiểm tra giao dịch gốc, thời điểm đưa dữ liệu vào kho, các dòng được cộng và bộ lọc đang dùng trên báo cáo.',
    'Website báo O101 đã thanh toán, nhưng doanh thu trên bảng theo dõi chưa có tiền của đơn này. Bạn kiểm tra gì trước?', 'Kiểm tra xem O101 đã có trong dữ liệu nguồn chưa và lần chuyển dữ liệu vào kho gần nhất đã lấy đơn này chưa.'),
]
