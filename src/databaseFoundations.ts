import {databaseFoundationsDialogues} from './databaseFoundationsDialogues'
import {databaseVisualGuide} from './databaseFoundationsVisualGuide'
import {databaseCheckOptions,databaseRecapPoints} from './databaseFoundationsChecks'
import {databaseFoundationsReading} from './databaseFoundationsReading'

export const databaseFoundationsCourse = 'theory/database-foundations'
export const databaseFoundationsTitle = 'Nền tảng cơ sở dữ liệu'
export const databaseFoundationsDescription = 'Đọc bảng, nối dữ liệu và hiểu cách đơn hàng trở thành số liệu trên dashboard.'
export const databaseFoundationsIntroduction = {
  title: 'Từ một đơn hàng đến một dashboard',
  paragraphs: [
    'Theo dõi một vài đơn ở cửa hàng Dưa Home để thấy dữ liệu được lưu, nối và đưa vào báo cáo như thế nào.',
    'Lớp có 5 chương và 32 bài. Mỗi bài giải thích khái niệm rồi dùng bảng hoặc sơ đồ để minh họa. Bạn có thể bắt đầu ngay cả khi chưa học SQL.',
  ],
}

type ExampleTable = { title: string; columns: string[]; rows: string[][]; emphasis?: number[] }
type Step = { title: string; text: string }
type ExampleCode = { title: string; text: string }
type Illustration = { title: string; src: string; alt: string }
export type DatabaseVisual =
  | { kind: 'tables'; title: string; tables: ExampleTable[] }
  | { kind: 'steps'; title: string; steps: Step[] }
  | { kind: 'compare'; title: string; options: Step[] }
  | { kind: 'code'; title: string; examples: ExampleCode[] }
  | { kind: 'relationships'; title: string; links: { left: string; label: string; right: string }[] }
  | { kind: 'join'; title: string }
  | { kind: 'dashboard'; title: string; metric: string; items: {label: string; amount: number}[] }

export type DatabaseLesson = {
  id: string; title: string; category: string; intro: string; goals: string[]
  reading: (typeof databaseFoundationsReading)[number]
  illustration: Illustration
  guide: (typeof databaseVisualGuide)[number]
  dialogue: (typeof databaseFoundationsDialogues)[number]
  sections: Step[]; recap?: string[]; visual: DatabaseVisual
  check: { question: string; response: string; options: string[]; correctIndex: number }
}

const chapters = [
  {title:'1. Làm quen với cơ sở dữ liệu', illustration:{
    title:'Hình dung cách lưu bản ghi', src:'/images/database-foundations/records.jpg',
    alt:'Các phiếu đơn riêng lẻ được xếp vào một hộp có từng ngăn để tìm lại.',
  }},
  {title:'2. Cấu trúc của cơ sở dữ liệu', illustration:{
    title:'Hình dung cấu trúc bảng', src:'/images/database-foundations/table.jpg',
    alt:'Sổ dạng bảng có một dòng được tô xanh và chiếc chìa khóa nằm bên cạnh.',
  }},
  {title:'3. Mối quan hệ giữa các bảng', illustration:{
    title:'Hình dung mối liên hệ giữa các bản ghi', src:'/images/database-foundations/relationship.jpg',
    alt:'Hai sợi dây nối một thẻ bản ghi bên trái với hai thẻ bản ghi bên phải.',
  }},
  {title:'4. Cách dữ liệu được truy xuất và quản lý', illustration:{
    title:'Hình dung quá trình tìm bản ghi', src:'/images/database-foundations/query.jpg',
    alt:'Hai phiếu cùng dấu xanh được chọn từ một chồng phiếu rồi đặt vào khay riêng.',
  }},
  {title:'5. Cơ sở dữ liệu trong phân tích dữ liệu', illustration:{
    title:'Hình dung đường đi đến báo cáo', src:'/images/database-foundations/dashboard.jpg',
    alt:'Phiếu thanh toán, bảng số liệu và bảng báo cáo đặt lần lượt từ trái sang phải.',
  }},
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

function lesson(
  number: number, chapter: number, title: string, goal: string,
  visual: DatabaseVisual, takeaway: string, question: string, response: string,
): DatabaseLesson {
  const options = [...databaseCheckOptions[number]]
  const correctIndex = (number - 1) % options.length
  const [correctOption] = options.splice(0, 1)
  options.splice(correctIndex, 0, correctOption)
  const chapterInfo = chapters[chapter - 1]
  return {
    id: `database-${String(number).padStart(2, '0')}`, title, category: chapterInfo.title, intro: goal,
    illustration: chapterInfo.illustration,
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

  lesson(3, 1, 'Excel và Database khác nhau như thế nào?',
    'Chọn công cụ theo cách dữ liệu được nhập, chia sẻ và kiểm soát.',
    tables('Chọn theo công việc', table('Hai tình huống ở Dưa Home', ['Nhu cầu', 'Excel', 'Cơ sở dữ liệu có DBMS'],
      ['Tính nhanh một kịch bản', 'Sửa ô và công thức', 'Truy vấn hoặc xuất dữ liệu'],
      ['Web ghi nhiều đơn cùng lúc', 'Thường dùng để xem bản xuất', 'Quản lý giao dịch và ràng buộc'])),
    'Excel thuận tiện để phân tích linh hoạt. DBMS phù hợp khi ứng dụng cần ghi nhất quán, truy vấn và kiểm soát quyền.',
    'Bạn cần xem điều gì xảy ra nếu giá bán giảm 5%. Bắt đầu ở đâu?', 'Excel là lựa chọn nhanh nếu bạn đã có dữ liệu cần tính.'),

  lesson(4, 1, 'Hệ quản trị cơ sở dữ liệu (DBMS)',
    'Xác định vai trò của ứng dụng, DBMS và dữ liệu.',
    steps('Đường đi của một yêu cầu đọc', ['Ứng dụng', 'Gửi yêu cầu tìm đơn O101.'], ['DBMS', 'Kiểm tra quyền, tìm dữ liệu và thực thi truy vấn.'], ['Kết quả', 'Ứng dụng nhận trạng thái “Đã giao”.']),
    'PostgreSQL và SQLite là ví dụ về DBMS. Dữ liệu đơn hàng là nội dung được các hệ này quản lý.',
    'Thành phần nào kiểm tra quyền truy cập khi nhận truy vấn?', 'DBMS kiểm tra quyền với những hệ hỗ trợ phân quyền ở tầng cơ sở dữ liệu.'),

  lesson(5, 1, 'Cơ sở dữ liệu quan hệ và phi quan hệ (SQL & NoSQL)',
    'Nhận ra hai cách tổ chức cùng một đơn hàng.',
    code('Cùng một đơn O101', ['Quan hệ · hai bảng', 'orders(order_id)\nO101\n\norder_items(order_id, product_id)\nO101, P01\nO101, P02'],
      ['NoSQL · ví dụ dạng tài liệu', '{\n  "order_id": "O101",\n  "items": ["P01", "P02"]\n}']),
    'SQL là ngôn ngữ phổ biến để làm việc với bảng quan hệ. NoSQL là nhóm mô hình gồm tài liệu, khóa-giá trị và những dạng khác.',
    'Trong ví dụ quan hệ, dùng giá trị nào để tìm các món của O101?', 'Dùng order_id = O101 để tìm các dòng tương ứng trong order_items.'),

  lesson(6, 2, 'Table, Row và Column',
    'Chỉ ra bảng, dòng, cột và một giá trị cụ thể.',
    tables('Bảng orders', table('Mỗi dòng là một đơn', ['order_id', 'status', 'amount_vnd'],
      ['O101', 'Đã trả', '320.000'], ['O102', 'Chờ trả', '180.000'])),
    'Table là cả bảng. Row là một dòng. Column là một thuộc tính dùng chung cho các dòng.',
    '180.000 nằm ở dòng và cột nào?', 'Dòng đơn O102, cột amount_vnd.'),

  lesson(7, 2, 'Các kiểu dữ liệu (Data Types)',
    'Chọn kiểu phù hợp với ý nghĩa và phép tính của một cột.',
    tables('Kiểu dữ liệu minh họa', table('Các cột trong hệ thống bán hàng', ['Cột', 'Kiểu', 'Giá trị'],
      ['product_code', 'TEXT', '0012'], ['quantity', 'INTEGER', '2'], ['unit_price', 'NUMERIC(12,2)', '159000.00'],
      ['order_date', 'DATE', '2026-12-03'], ['is_paid', 'BOOLEAN', 'TRUE'])),
    'Chọn kiểu theo việc cần làm với dữ liệu. Mã có số 0 đầu thường nên lưu dạng chữ.',
    'Lưu mã “0012” dưới dạng số nguyên có rủi ro gì?', 'Giá trị hiển thị hoặc lưu có thể thành 12, làm mất phần 00 của mã.'),

  lesson(8, 2, 'Giá trị NULL và những điều cần lưu ý',
    'Phân biệt NULL, 0 và chuỗi rỗng.',
    tables('Ô thiếu dữ liệu nói gì?', table('Ba giá trị dễ nhầm', ['Giá trị', 'Ý nghĩa trong ví dụ', 'Cách kiểm tra bằng SQL'],
      ['NULL', 'Chưa biết mức giảm', 'discount IS NULL'], ['0', 'Xác nhận không giảm', 'discount = 0'],
      ["''", 'Ghi chú là chuỗi rỗng', "note = ''"])),
    'Dùng IS NULL để tìm giá trị thiếu. Khi tính trung bình, AVG bỏ qua NULL và vẫn tính số 0.',
    'Trung bình của NULL, 0 và 20.000 là bao nhiêu?', '10.000. AVG lấy (0 + 20.000) chia cho hai giá trị đã biết.'),

  lesson(9, 2, 'Khóa chính (Primary Key)',
    'Xác định cột nhận diện duy nhất mỗi dòng.',
    tables('Mỗi bảng định danh một đối tượng khác nhau',
      {...table('Khách hàng', ['customer_id · PK', 'Tên', 'Khu vực'],
        ['C01', 'An', 'Hà Nội'], ['C03', 'An', 'Đà Nẵng']), emphasis: [0]},
      {...table('Đơn hàng', ['order_id · PK', 'customer_id · FK', 'order_date'],
        ['O101', 'C01', '03/12'], ['O102', 'C01', '03/12'], ['O103', 'C03', '04/12']), emphasis: [0]}),
    'Khóa chính có thể gồm một hoặc nhiều cột. Mỗi giá trị khóa phải duy nhất và có đủ thành phần.',
    'Trong bảng Đơn hàng, cột nào phù hợp làm khóa chính?', 'order_id nhận diện từng đơn. customer_id và order_date đều có thể lặp, như ở O101 và O102.'),

  lesson(10, 2, 'Khóa ngoại (Foreign Key)',
    'Theo khóa ngoại từ một đơn sang đúng khách hàng.',
    tables('customers.customer_id ← orders.customer_id', customers, orders),
    'Khóa ngoại buộc giá trị tham chiếu phải khớp một khóa hợp lệ ở bảng đích. Nhiều đơn có thể dùng chung một mã khách.',
    'Nếu C99 chưa tồn tại, có thể ghi đơn tham chiếu C99 không?', 'DBMS sẽ từ chối nếu ràng buộc khóa ngoại đang được áp dụng.'),

  lesson(11, 2, 'Các ràng buộc dữ liệu (Constraints)',
    'Ghép được một lỗi nhập với ràng buộc phù hợp.',
    tables('Bốn lỗi nhập, bốn cách chặn', table('Các quy tắc ví dụ', ['Lỗi nhập', 'Ràng buộc'],
      ['Bỏ trống trạng thái', 'NOT NULL'], ['Trùng mã vận đơn cần duy nhất', 'UNIQUE'],
      ['Số lượng âm', 'CHECK (quantity > 0)'], ['Mã khách không tồn tại', 'FOREIGN KEY'])),
    'Ràng buộc chặn các lỗi đã được mô tả. Nếu số lượng bắt buộc có giá trị, dùng cả NOT NULL và CHECK.',
    'Muốn mỗi đơn luôn có số lượng dương, cần những gì?', 'NOT NULL để bắt buộc nhập và CHECK (quantity > 0) để kiểm tra giá trị.'),

  lesson(12, 2, 'Granularity - Mức độ chi tiết của dữ liệu',
    'Nói được “một dòng là gì” trước khi đếm hoặc cộng.',
    tables('Hai mức chi tiết của cùng một đơn',
      table('orders · một dòng mỗi đơn', ['order_id', 'Tổng tiền'], ['O101', '320.000']),
      table('order_items · một dòng mỗi dòng hàng', ['line_id', 'order_id', 'Sản phẩm', 'Thành tiền'],
        ['L1', 'O101', 'Đèn', '250.000'], ['L2', 'O101', 'Bóng', '70.000'])),
    'Ở mức dòng hàng, đếm dòng cho ra số dòng hàng. Muốn đếm đơn, đếm mã đơn duy nhất.',
    'Nếu JOIN rồi cộng tổng tiền đơn trên hai dòng hàng, kết quả sai thế nào?', '320.000 bị cộng hai lần thành 640.000.'),

  lesson(13, 3, 'Tại sao dữ liệu được chia thành nhiều bảng?',
    'Giải thích vì sao mỗi bảng nên đại diện cho một loại thông tin.',
    compare('Sửa địa chỉ hiện tại của An', ['Gộp đơn và khách', 'Địa chỉ hiện tại của An lặp ở O101 và O102. Sửa sót một dòng sẽ tạo hai giá trị.'],
      ['Tách khách và đơn', 'Sửa địa chỉ hiện tại ở khách C01. Các đơn liên kết đến khách qua mã C01.']),
    'Tách thông tin dùng chung giúp cập nhật đúng chỗ. Địa chỉ giao của một đơn lịch sử có thể cần lưu riêng như ảnh chụp lúc đặt.',
    'Đổi địa chỉ hiện tại của An có nên sửa địa chỉ của đơn đã giao?', 'Giữ nguyên địa chỉ giao lịch sử của đơn. Chỉ đổi địa chỉ hiện tại trong hồ sơ khách.'),

  lesson(14, 3, 'Relationship và Cardinality',
    'Phân biệt liên kết và số lượng bản ghi được phép liên kết.',
    compare('Ba kiểu liên kết', ['1 ↔ 1', 'Một đơn có tối đa một hóa đơn trong ví dụ.'], ['1 → N', 'Một khách có thể có nhiều đơn.'],
      ['N ↔ N', 'Một đơn có nhiều sản phẩm và một sản phẩm có thể nằm trong nhiều đơn.']),
    'Hỏi cả hai chiều. Một khách có thể chưa đặt đơn, nhưng mỗi đơn trong mô hình này phải thuộc một khách.',
    'Ảnh chụp hôm nay khách nào cũng có đúng một đơn. Quan hệ có bắt buộc là 1-1 không?', 'Vẫn là 1-N nếu quy tắc cho phép một khách đặt thêm đơn.'),

  lesson(15, 3, 'Mối quan hệ One-to-One',
    'Dùng khóa duy nhất để giới hạn tối đa một bản ghi ở bảng thứ hai.',
    tables('Một đơn ↔ tối đa một hóa đơn',
      table('orders', ['order_id · PK'], ['O101'], ['O102']),
      table('invoices', ['order_id · PK + FK', 'invoice_no'], ['O101', 'HD-01'])),
    'Dùng order_id làm khóa chính và khóa ngoại trong invoices để một đơn chỉ xuất hiện tối đa một lần ở đó.',
    'Đơn O102 chưa có hóa đơn có hợp lệ không?', 'Có. Mô hình này cho phép mỗi đơn có 0 hoặc 1 hóa đơn.'),

  lesson(16, 3, 'Mối quan hệ One-to-Many',
    'Nhận ra khóa ngoại nằm ở phía nhiều.',
    tables('1 khách → N đơn', customers, orders),
    'Phía khách có một dòng cho C01. Phía đơn có thể có nhiều dòng tham chiếu tới C01.',
    'Muốn liên kết O103 với An, cần thêm dòng ở bảng nào?', 'Thêm O103 vào orders với customer_id là C01.'),

  lesson(17, 3, 'Mối quan hệ Many-to-Many',
    'Dùng bảng trung gian để mô tả liên kết và lưu thuộc tính của mối quan hệ.',
    tables('orders → order_items ← products',
      table('order_items · bảng trung gian', ['line_id · PK', 'order_id · FK', 'product_id · FK', 'Số lượng'],
        ['L1', 'O101', 'P01', '1'], ['L2', 'O101', 'P02', '2'], ['L3', 'O102', 'P01', '1'])),
    'Bảng trung gian ghi một dòng hàng, kèm mã đơn, mã sản phẩm và số lượng của riêng dòng đó.',
    'P01 xuất hiện trong bao nhiêu đơn khác nhau?', 'Hai đơn, O101 và O102.'),

  lesson(18, 3, 'Sơ đồ thực thể liên kết (ERD)',
    'Đọc tên bảng, khóa và phía một/nhiều trên sơ đồ.',
    relationships('ERD bán hàng · số lượng ghi theo từng đầu nối',
      ['customers (PK customer_id)', '1 → 0…N', 'orders (FK customer_id)'],
      ['orders (PK order_id)', '1 → 1…N', 'order_items (FK order_id)'],
      ['products (PK product_id)', '1 → 0…N', 'order_items (FK product_id)']),
    'Đọc mỗi nối một cách riêng. order_items thuộc đúng một đơn và tham chiếu đúng một sản phẩm trong mô hình này.',
    'Muốn biết khách An từng mua sản phẩm nào, đi qua các bảng nào?', 'customers → orders → order_items → products.'),

  lesson(19, 3, 'Chuẩn hóa cơ sở dữ liệu (Normalization)',
    'Tách dữ liệu lặp dựa theo khóa quyết định thuộc tính.',
    steps('Từ dòng hàng có cột lặp đến các bảng có khóa',
      ['Dòng ban đầu', 'L1 · O101 · P01 · Đèn · 1'], ['products', 'P01 → tên sản phẩm Đèn'], ['order_items', 'L1 → O101, P01 và số lượng 1']),
    'Chuẩn hóa giảm lỗi thêm, sửa và xóa dữ liệu bằng cách lưu thuộc tính cạnh đúng khóa của nó.',
    'Tên “Đèn” thuộc bảng nào nếu đó là tên hiện tại của P01?', 'Bảng products, vì tên sản phẩm phụ thuộc vào product_id.'),

  lesson(20, 3, 'Phi chuẩn hóa dữ liệu (Denormalization)',
    'Nhận ra lợi ích truy vấn và chi phí làm mới của dữ liệu lặp hoặc tổng hợp.',
    tables('Bảng tổng hợp bỏ mã đơn, giữ ngày và nhóm hàng',
      table('Một dòng cho mỗi ngày và nhóm', ['Ngày bán', 'Nhóm hàng', 'Doanh thu'],
        ['03/12', 'Chiếu sáng', '320.000 ₫'], ['03/12', 'Đồ bếp', '180.000 ₫'])),
    'Phi chuẩn hóa là chủ động thêm dữ liệu lặp hoặc kết quả đã tính để phục vụ cách đọc cụ thể. Cần biết nguồn nào là dữ liệu gốc.',
    'Khách vừa hoàn hàng sau lần làm mới gần nhất. Bảng báo cáo có tự đổi không?', 'Chỉ đổi khi quy trình cập nhật phản ánh giao dịch hoàn đó.'),

  lesson(21, 4, 'SQL là gì và hoạt động như thế nào?',
    'Đọc một truy vấn SELECT, FROM và WHERE.',
    code('Lấy mã và số tiền của đơn đã trả', ['Truy vấn SQL', "SELECT order_id, amount_vnd\nFROM orders\nWHERE status = 'paid';"],
      ['Ví dụ kết quả', 'order_id | amount_vnd\nO101     | 320000']),
    'SELECT chọn cột, FROM chỉ nguồn và WHERE giữ những dòng thỏa điều kiện.',
    'Muốn chỉ xem mã đơn, bỏ cột nào?', 'Bỏ amount_vnd khỏi SELECT.'),

  lesson(22, 4, 'Bản chất của JOIN trong cơ sở dữ liệu',
    'Dự đoán số dòng tạo ra khi nối khách hàng với đơn.',
    {kind: 'join', title: 'Nối khách hàng với đơn theo customer_id'},
    'JOIN ghép từng cặp dòng thỏa điều kiện. Một khách có hai đơn sẽ tạo hai cặp khớp.',
    'Kiểu nối nào giữ được Bình dù chưa có đơn?', 'LEFT JOIN với customers ở bên trái.'),

  lesson(23, 4, 'View và Table khác nhau như thế nào?',
    'Phân biệt dữ liệu thực lưu với truy vấn được đặt tên.',
    code('Dùng view cho đơn đã thanh toán', ['Định nghĩa view thường', "CREATE VIEW paid_orders AS\nSELECT order_id, amount_vnd\nFROM orders\nWHERE status = 'paid';"],
      ['Khi cần xem', 'SELECT * FROM paid_orders;']),
    'Table lưu dòng dữ liệu. View thường lưu định nghĩa truy vấn và đọc dữ liệu nguồn khi được truy vấn.',
    'Nếu O102 vừa chuyển sang paid, lần đọc tiếp theo của view thường thấy gì?', 'Thấy O102 khi thay đổi đã được ghi và có thể đọc trong phiên hiện tại.'),

  lesson(24, 4, 'Index - Tại sao truy vấn có thể nhanh hơn?',
    'Nhìn ra đánh đổi giữa đọc, ghi và dung lượng.',
    compare('Tìm đơn có customer_id = C01', ['Quét bảng', 'DBMS có thể kiểm tra nhiều dòng để tìm các đơn khớp.'],
      ['Tra chỉ mục customer_id', 'DBMS có thể tìm vị trí khớp nhanh hơn, đổi lại phải lưu và cập nhật chỉ mục khi ghi.']),
    'Có chỉ mục vẫn có thể quét bảng nếu bộ lập kế hoạch thấy cách đó rẻ hơn, chẳng hạn khi cần đọc phần lớn bảng.',
    'Tạo chỉ mục trên mọi cột có lợi cho bảng nhận nhiều đơn mới không?', 'Không nhất thiết. Mỗi chỉ mục làm tăng chi phí ghi và cần thêm dung lượng.'),

  lesson(25, 4, 'Transaction và nguyên tắc ACID',
    'Đọc hậu quả của commit và rollback, rồi liên hệ với ACID.',
    code('Hai lệnh ghi nằm trong cùng một giao dịch',
      ['Khi mọi bước thành công', 'BEGIN;\n-- Ghi đơn mới\n-- Trừ tồn kho\nCOMMIT;'],
      ['Khi lỗi ở bước trừ tồn', 'BEGIN;\n-- Ghi đơn mới\n-- Bước trừ tồn gặp lỗi\nROLLBACK;']),
    'ACID gồm tính nguyên tử, nhất quán, cô lập giữa các giao dịch và độ bền của thay đổi đã commit.',
    'Đã thêm đơn nhưng bước trừ kho lỗi. Điều gì xảy ra nếu rollback?', 'Đơn vừa thêm bị hủy cùng những cập nhật khác trong giao dịch đó.'),

  lesson(26, 4, 'Tính toàn vẹn và chất lượng dữ liệu',
    'Phân biệt quy tắc trong DBMS với kiểm tra chất lượng theo nghiệp vụ.',
    tables('Những lỗi cần hai lớp kiểm tra', table('Ba dấu hiệu ở hệ thống đơn hàng', ['Dấu hiệu', 'Cách kiểm tra'],
      ['Đơn tham chiếu tới khách không tồn tại', 'Khóa ngoại'], ['Số tiền hợp lệ nhưng lệch thanh toán', 'Đối soát với cổng thanh toán'],
      ['Thiếu đơn ở nguồn báo cáo', 'So số lượng đơn theo ngày với nguồn vận hành'])),
    'Ràng buộc giữ cấu trúc và liên kết hợp lệ. Đối soát giúp phát hiện sai lệch so với thực tế nghiệp vụ.',
    'Đơn ghi 320.000 nhưng thanh toán chỉ thu 300.000. Bước nào phát hiện?', 'Đối soát với giao dịch thanh toán theo mã đơn.'),

  lesson(27, 5, 'OLTP và OLAP khác nhau như thế nào?',
    'Phân biệt khối lượng công việc giao dịch với khối lượng phân tích.',
    tables('Cùng dữ liệu bán hàng, khác phạm vi xử lý',
      table('Hai yêu cầu trong một ngày', ['Yêu cầu', 'Phạm vi', 'Đầu ra'],
        ['Xác nhận thanh toán O101', 'Một đơn', 'Trạng thái đã trả'],
        ['So doanh thu theo quý', '20 cửa hàng, dữ liệu nhiều tháng', 'Tổng theo quý và cửa hàng'])),
    'OLTP và OLAP mô tả cách hệ thống được dùng. Một kiến trúc có thể tách hai tải để báo cáo ít ảnh hưởng đến giao dịch.',
    'So doanh thu theo quý cho 20 cửa hàng thuộc kiểu tải nào?', 'OLAP, vì truy vấn tổng hợp nhiều dữ liệu theo thời gian và cửa hàng.'),

  lesson(28, 5, 'Database, Data Warehouse và Data Lake',
    'Chọn nơi tìm dữ liệu theo mức chuẩn bị và mục đích sử dụng.',
    compare('Dữ liệu bán hàng có thể nằm ở đâu?', ['Database vận hành', 'Đơn và tồn đang được website ghi, đọc.'],
      ['Data Warehouse', 'Dữ liệu đã tích hợp và có cấu trúc cho báo cáo.'], ['Data Lake', 'Lưu nhiều dạng dữ liệu như tệp gốc, log và dữ liệu đã xử lý.']),
    'Ba khái niệm mô tả vai trò lưu trữ. Một hệ thống có thể kết hợp các vai trò tùy kiến trúc.',
    'Cần log thô để điều tra lần đầu một lỗi checkout. Tìm ở đâu?', 'Data Lake nếu hệ thống chuyển log gốc vào đó.'),

  lesson(29, 5, 'ETL và ELT - Dữ liệu được luân chuyển như thế nào?',
    'Xác định thứ tự lấy, nạp và biến đổi dữ liệu.',
    tables('Một giao dịch gần giờ chốt có thể đổi ngày báo cáo',
      table('Giao dịch O101 đổi từ UTC sang giờ Việt Nam', ['Lúc ghi nguồn · UTC', 'Lúc báo cáo · UTC+7', 'Ngày báo cáo'],
        ['02/12 · 18:30', '03/12 · 01:30', '03/12'])),
    'Cả hai cách đều có bước biến đổi dữ liệu. Vị trí của bước đó thay đổi.',
    'Đơn được nạp nguyên dạng, sau đó mới chạy SQL trong kho. Đây là gì?', 'ELT, vì bước Load diễn ra trước Transform.'),

  lesson(30, 5, 'Fact Table và Dimension Table',
    'Phân biệt sự kiện phân tích và thuộc tính dùng để lọc, nhóm.',
    tables('Fact bán hàng nối với dimension sản phẩm',
      table('fact_sales · một dòng mỗi dòng hàng', ['line_id', 'product_key', 'quantity', 'revenue_vnd'], ['L1', '501', '1', '250.000'], ['L2', '502', '2', '70.000']),
      table('dim_product · mô tả sản phẩm', ['product_key', 'Tên', 'Nhóm'], ['501', 'Đèn', 'Chiếu sáng'], ['502', 'Bóng', 'Chiếu sáng'])),
    'Fact ghi sự kiện hoặc phép đo ở một mức chi tiết. Dimension cung cấp thông tin mô tả để lọc và nhóm.',
    'Muốn cộng doanh thu nhóm Chiếu sáng, lấy cột nào từ bảng nào?', 'Lọc nhóm bằng dim_product, cộng fact_sales.revenue_vnd. Hai dòng mẫu cộng được 320.000 ₫.'),

  lesson(31, 5, 'Star Schema và Snowflake Schema',
    'Nhìn một nhánh nối và nhận biết dimension có được tách tiếp hay không.',
    relationships('So đường nối riêng của nhánh sản phẩm',
      ['Star · fact_sales', '→', 'dim_product chứa tên và nhóm'],
      ['Snowflake · fact_sales', '→', 'dim_product chứa tên và mã nhóm'],
      ['Snowflake · dim_product', '→', 'dim_category chứa tên nhóm']),
    'Star thường có đường lọc ngắn hơn. Snowflake tách thuộc tính thành các bảng liên quan và có thể cần thêm phép nối.',
    'Nếu category nằm trong bảng riêng và nối qua dim_product, đây là nhánh kiểu gì?', 'Snowflake.'),

  lesson(32, 5, 'Hành trình của dữ liệu từ giao dịch đến Dashboard',
    'Lần ngược một số liệu dashboard về bản ghi nguồn và quy tắc tính.',
    {kind:'dashboard', title:'Doanh thu đã thanh toán · 03/12 · Đơn O101', metric:'Doanh thu từ đơn',
      items:[{label:'L1 · Đèn', amount:250000},{label:'L2 · Bóng đèn', amount:70000}]},
    'Khi số liệu lệch, kiểm tra lần lượt nguồn, giờ chốt, mức chi tiết, điều kiện lọc và lần làm mới gần nhất.',
    'Dashboard thiếu O101 dù web đã báo thanh toán. Bạn kiểm tra gì trước?', 'Kiểm tra O101 có trong dữ liệu nguồn dành cho báo cáo và lần nạp gần nhất đã chạy đến giao dịch này chưa.'),
]
