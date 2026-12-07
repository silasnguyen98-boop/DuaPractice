type Item = { label: string; note: string }
type Route = { label: string; stops: string[] }
type Scenario = { label: string; result: string; explanation: string }

export type LessonMap =
  | { kind: 'flow'; title: string; items: Item[] }
  | { kind: 'routes'; title: string; routes: Route[] }
  | { kind: 'scenario'; title: string; scenarios: Scenario[] }
  | { kind: 'bars'; title: string; unit: string; bars: { label: string; value: number; note: string }[] }
  | { kind: 'model'; title: string; center: Item; branches: Item[] }

type Guide = {
  deeper: string
  map?: LessonMap
  mapAfterVisual?: true
}

const flow = (title: string, ...items: [string, string][]): LessonMap => ({
  kind: 'flow', title, items: items.map(([label, note]) => ({label, note})),
})
const routes = (title: string, ...items: [string, ...string[]][]): LessonMap => ({
  kind: 'routes', title, routes: items.map(([label, ...stops]) => ({label, stops})),
})
const scenario = (title: string, ...items: [string, string, string][]): LessonMap => ({
  kind: 'scenario', title, scenarios: items.map(([label, result, explanation]) => ({label, result, explanation})),
})
const bars = (title: string, unit: string, ...items: [string, number, string][]): LessonMap => ({
  kind: 'bars', title, unit, bars: items.map(([label, value, note]) => ({label, value, note})),
})
const model = (title: string, [label,note]: [string,string], ...branches: [string,string][]): LessonMap => ({
  kind: 'model', title, center: {label,note}, branches: branches.map(([name, detail]) => ({label:name,note:detail})),
})

export const databaseVisualGuide: Record<number, Guide> = {
  1: {
    deeper: 'Một hệ thống có thể có ngày đặt, ngày thanh toán và ngày giao. Trước khi phân tích, tra định nghĩa của cột ngày để tránh chọn nhầm mốc.',
    map: flow('Từ một giá trị đến một bản ghi dùng được', ['320.000 ₫', 'Giá trị'], ['amount_vnd', 'Cột và đơn vị'], ['Đơn O101', 'Bản ghi chứa giá trị']),
  },
  2: {
    deeper: 'Muốn đo thời gian xử lý, hãy dùng bảng lịch sử hoặc các mốc thời gian được lưu riêng. Trạng thái mới nhất chỉ mô tả hiện tại.',
    map: model('Ba bộ phận dùng chung một mã', ['O101', 'Mã đơn'], ['Bán hàng', 'Tạo đơn'], ['Kho', 'Đóng gói'], ['Chăm sóc khách', 'Tra trạng thái']),
  },
  3: {
    deeper: 'Khi phân tích bản xuất Excel, lưu lại thời điểm xuất và bộ lọc gốc. Số liệu có thể thay đổi ngay sau đó nếu hệ thống vẫn đang nhận đơn.',
    map: routes('Dữ liệu bán hàng được dùng theo hai cách', ['Thử giá', 'Xuất dữ liệu', 'Chỉnh giả định', 'Xem kết quả'], ['Bán thật', 'Khách đặt hàng', 'Kiểm tra quy tắc', 'Ghi đơn']),
  },
  4: {
    deeper: 'Nếu web báo sai trạng thái, kiểm tra giá trị trong cơ sở dữ liệu và trường mà giao diện đang đọc. Hai chỗ có thể sai độc lập.',
    map: routes('Hai chiều của một lần tra đơn', ['Yêu cầu', 'Ứng dụng', 'DBMS', 'Bảng đơn'], ['Kết quả', 'Bảng đơn', 'DBMS', 'Ứng dụng']),
  },
  5: {
    deeper: 'Cân nhắc chiều truy vấn thường gặp. Đọc cả đơn và tìm mọi đơn có cùng một sản phẩm là hai nhu cầu truy cập khác nhau.',
    map: model('Hai cách tổ chức đơn O101', ['O101', 'Đơn có P01 và P02'], ['Quan hệ', 'Nối 2 dòng hàng bằng order_id'], ['Tài liệu', 'Đọc mảng items của O101']),
  },
  6: {
    deeper: 'Nếu một mã đơn lặp, đừng vội xóa. Bảng có thể đang ghi một dòng cho mỗi lần đổi trạng thái.',
    map: scenario('Chọn phần cần đọc trong bảng orders', ['Bảng', 'orders', 'Tập hợp các đơn đang theo dõi.'], ['Dòng', 'O102 · Chờ trả · 180.000', 'Một bản ghi mô tả đơn O102.'], ['Cột', 'status', 'Cho biết trạng thái của mỗi đơn.']),
  },
  7: {
    deeper: 'Cùng là số tiền, có thể lưu số nguyên theo đơn vị nhỏ nhất hoặc NUMERIC có phần thập phân. Điều quan trọng là mọi nguồn dùng một quy ước đã ghi rõ.',
    map: scenario('Kiểu phù hợp cho ba cột thường gặp', ['Mã sản phẩm', 'TEXT giữ được 0012', 'Dãy ký tự nhận diện sản phẩm, không dùng để tính toán.'], ['Số lượng', 'INTEGER biểu diễn số đếm', 'Muốn số lượng luôn dương, đặt thêm ràng buộc.'], ['Ngày đặt', 'DATE lưu ngày lịch', 'Muốn biết trước hay sau 17 giờ, cần lưu thêm thời điểm.']),
  },
  8: {
    deeper: 'Hãy báo kèm số dòng thiếu. Hai nhóm có cùng mức giảm trung bình vẫn có thể khác nhau rất nhiều về tỷ lệ dữ liệu đã ghi nhận.',
    map: scenario('Cùng ba dòng, đổi phép đếm để thấy mẫu số', ['COUNT(*)', '3 dòng', 'Đếm cả đơn có mức giảm NULL.'], ['COUNT(discount)', '2 giá trị', 'Đếm 0 và 20.000, bỏ qua NULL.'], ['AVG(discount)', '10.000 ₫', 'Lấy 20.000 chia cho hai giá trị đã biết.']),
  },
  9: {
    deeper: 'Trong bảng dòng hàng, nếu mỗi đơn đánh số 1, 2, 3 thì line_number sẽ lặp giữa các đơn. Cặp order_id và line_number mới nhận diện được một dòng.',
  },
  10: {
    deeper: 'Khóa ngoại có thể nhận NULL nếu thiết kế cho phép thiếu tham chiếu. Muốn đơn luôn thuộc một khách, kết hợp khóa ngoại với NOT NULL.',
    mapAfterVisual: true,
    map: scenario('Thử ghi mã khách cho một đơn mới', ['C01', 'Ghi được', 'Đã tìm thấy C01 trong bảng khách hàng.'], ['C99', 'Bị từ chối', 'Khóa ngoại được áp dụng và bảng khách chưa có C99.']),
  },
  11: {
    deeper: 'Một cột có thể cần nhiều ràng buộc. CHECK kiểm tra điều kiện giá trị, còn NOT NULL yêu cầu phải nhập giá trị.',
    map: scenario('Chọn một lỗi nhập để xem quy tắc chặn', ['Bỏ trống', 'NOT NULL', 'Dùng khi trạng thái hoặc số lượng bắt buộc phải có.'], ['Trùng mã', 'UNIQUE', 'Giữ mỗi mã vận đơn cần duy nhất chỉ xuất hiện một lần.'], ['Số lượng âm', 'CHECK', 'Kiểm tra điều kiện quantity > 0.'], ['Sai mã khách', 'FOREIGN KEY', 'Tìm mã khách trong bảng được tham chiếu.']),
  },
  12: {
    deeper: 'Nếu cần kết hợp tổng tiền đơn với số lượng món, có thể tổng hợp số món về một dòng mỗi đơn trước khi nối.',
    mapAfterVisual: true,
    map: bars('Một đơn, hai dòng hàng · vì sao tổng có thể sai?', '₫',
      ['Cộng tiền từng dòng hàng', 320000, '250.000 + 70.000'],
      ['Cộng tiền đơn trên kết quả JOIN', 640000, '320.000 × 2 · sai mức chi tiết']),
  },
  13: {
    deeper: 'Khi nhìn thấy hai cột giống tên, hỏi chúng đại diện cho cùng thời điểm hay hai việc khác nhau trước khi quyết định gộp.',
    map: model('An chuyển nhà sau khi nhận O101', ['Khách C01', 'Đổi địa chỉ hôm nay'], ['Hồ sơ khách', 'Cập nhật địa chỉ hiện tại'], ['Đơn O101', 'Giữ địa chỉ đã giao']),
  },
  14: {
    deeper: 'Đọc cả mức tối thiểu lẫn tối đa. “Một khách có nhiều đơn” có thể bao gồm khách có 0 đơn.',
    map: scenario('Xem số lượng cho phép trong ba quan hệ', ['Một-một', '1 đơn ↔ 0…1 hóa đơn', 'Trong ví dụ, mỗi hóa đơn thuộc đúng một đơn.'], ['Một-nhiều', '1 khách → 0…N đơn', 'Trong ví dụ, mỗi đơn thuộc một khách.'], ['Nhiều-nhiều', 'N đơn ↔ N sản phẩm', 'Dòng hàng ghi nhận từng lần một sản phẩm xuất hiện trong một đơn.']),
  },
  15: {
    deeper: 'Khóa ngoại bảo đảm hóa đơn chỉ tới một đơn có thật. Tính duy nhất bảo đảm đơn đó không có hai dòng hóa đơn.',
    map: scenario('Mỗi đơn có thể có bao nhiêu hóa đơn?', ['O101', 'Đã có một hóa đơn', 'Ghi thêm hóa đơn mang O101 sẽ trùng khóa.'], ['O102', 'Chưa có hóa đơn', 'Đơn tồn tại hợp lệ và có thể lập hóa đơn sau.']),
  },
  16: {
    deeper: 'Nếu cần số khách sau JOIN, đếm mã khách duy nhất. Số dòng kết quả thường phản ánh số cặp khách-đơn.',
    map: model('Một khách, hai đơn', ['C01 · An', 'Một dòng ở customers'], ['O101', 'orders.customer_id = C01'], ['O102', 'orders.customer_id = C01']),
  },
  17: {
    deeper: 'Đếm số dòng, cộng số lượng và đếm số đơn duy nhất là ba phép đo khác nhau trên cùng bảng.',
    map: routes('Cùng một sản phẩm xuất hiện theo nhiều đường', ['Đơn O101', 'Dòng L1', 'P01 · Đèn'], ['Đơn O101', 'Dòng L2', 'P02 · Bóng'], ['Đơn O102', 'Dòng L3', 'P01 · Đèn']),
  },
  18: {
    deeper: 'Để xem nhóm hàng An từng mua, đi tới products. Để tính doanh thu từ An, dừng ở bảng có giá đã bán theo dòng hàng.',
  },
  19: {
    deeper: 'Giá tại lúc bán là thuộc tính của giao dịch. Nó có thể khác giá niêm yết hiện tại và nên được giữ để đối soát.',
    map: model('Tách hai nhóm thuộc tính từ dòng L1', ['Dòng L1', 'P01 · Đèn · 1 chiếc'], ['products', 'P01 → tên hiện tại: Đèn'], ['order_items', 'L1 → P01 và số lượng 1']),
  },
  20: {
    deeper: 'Bảng tổng hợp theo ngày và nhóm hàng đã bỏ mã đơn. Câu hỏi cần truy ngược một đơn phải trở về nguồn ở mức chi tiết.',
    map: routes('Hai cách tạo số liệu doanh thu', ['Tính khi mở', '3 bảng nguồn', 'Nối và cộng', 'Dashboard'], ['Chuẩn bị trước', '3 bảng nguồn', 'Bảng tổng theo ngày', 'Dashboard']),
  },
  21: {
    deeper: 'Thứ tự này giúp đọc ý nghĩa truy vấn. DBMS có thể chọn kế hoạch vật lý khác nếu vẫn trả cùng kết quả.',
    map: flow('Xem ba phần của truy vấn theo thứ tự đọc', ['FROM', 'Bắt đầu ở bảng orders'], ['WHERE', 'Giữ dòng status = paid'], ['SELECT', 'Trả mã đơn và số tiền']),
  },
  22: {
    deeper: 'Sau LEFT JOIN, điều kiện WHERE trên bảng đơn có thể loại các dòng bên phải chứa NULL. Khi báo cáo cần giữ khách chưa khớp, xem lại vị trí đặt bộ lọc.',
  },
  23: {
    deeper: 'Nếu màn hình dùng view vật hóa hoặc một bản xuất, hỏi thời điểm làm mới trước khi giải thích vì sao một đơn chưa xuất hiện.',
    map: flow('Đường đi khi đọc paid_orders', ['Đọc view', 'Ứng dụng gọi paid_orders'], ['Dùng truy vấn đã lưu', 'Giữ đơn có status = paid'], ['Kết quả', 'Mã đơn và số tiền phù hợp']),
  },
  24: {
    deeper: 'Khi đo hiệu quả, thử truy vấn đại diện có dữ liệu thực tế và kiểm tra kế hoạch bằng EXPLAIN. Chỉ mục cũng tốn chi phí khi ghi.',
    map: scenario('Chọn nhu cầu để so đường tìm dữ liệu', ['Tra vài đơn của C01', 'Chỉ mục có thể có lợi', 'Tìm nhóm giá trị khớp thay vì xem rất nhiều dòng.'], ['Đọc hầu hết các đơn', 'Quét bảng có thể rẻ hơn', 'Tra nhiều vị trí qua chỉ mục có thể tốn hơn đọc tuần tự.']),
  },
  25: {
    deeper: 'Transaction cho phép hủy các bước liên quan. Để tránh hai người cùng mua chiếc cuối, còn cần điều kiện kiểm tra tồn khi cập nhật và cách xử lý tranh chấp.',
    map: scenario('Mô phỏng đặt đơn khi kho còn một chiếc', ['Hai bước thành công', 'COMMIT · có đơn, tồn 0', 'Cả hai thay đổi được xác nhận.'], ['Bước trừ tồn lỗi', 'ROLLBACK · chưa có đơn, tồn 1', 'Đơn đã thêm trong giao dịch cũng bị hủy.']),
  },
  26: {
    deeper: 'Đối chiếu cùng mã đơn, đơn vị tiền và mốc chốt. Trước khi sửa, tìm hiểu chênh lệch có phải do khuyến mãi, hoàn tiền hoặc dữ liệu đến muộn không.',
    map: bars('Đối chiếu cùng một đơn theo hai nguồn', '₫',
      ['Bảng đơn hàng', 320000, 'Số đã lưu'],
      ['Cổng thanh toán', 300000, 'Số thực thu trong ví dụ']),
  },
  27: {
    deeper: 'Tách tải phân tích có thể bảo vệ tốc độ đặt hàng, đổi lại báo cáo có độ trễ phụ thuộc lần nạp dữ liệu.',
    map: routes('Hai tải công việc trên dữ liệu bán hàng', ['OLTP', 'Đơn O101', 'Ghi đơn và trừ tồn', 'Phản hồi cho khách'], ['OLAP', 'Đơn nhiều tháng', 'Gom theo cửa hàng và quý', 'Báo cáo xu hướng']),
  },
  28: {
    deeper: 'Tên hệ thống tự nó không bảo đảm dữ liệu phù hợp. Hỏi thêm nguồn gốc, mức xử lý và lịch cập nhật trước khi dùng.',
    map: scenario('Chọn việc cần làm rồi chọn nguồn', ['Xem trạng thái O101', 'Database vận hành', 'Trạng thái đơn mà ứng dụng đang dùng.'], ['So doanh thu hai kênh', 'Data Warehouse', 'Dữ liệu đã thống nhất tên kênh và cách tính tiền.'], ['Điều tra lỗi checkout', 'Data Lake', 'Dùng log gốc nếu hệ thống có lưu.']),
  },
  29: {
    deeper: 'Cùng một hệ thống có thể lọc thông tin nhạy cảm trước khi nạp, rồi tiếp tục biến đổi bằng SQL sau khi nạp.',
    map: routes('Cùng đổi múi giờ, khác vị trí xử lý', ['ETL', 'Lấy đơn', 'Đổi múi giờ', 'Nạp vào kho'], ['ELT', 'Lấy đơn', 'Nạp vào kho', 'Đổi múi giờ trong kho']),
  },
  30: {
    deeper: 'Điều kiện quan trọng là một khóa trong dimension khớp đúng số dòng mà mô hình thiết kế cho phép. Trùng khóa có thể làm tiền bị cộng lại.',
    mapAfterVisual: true,
    map: flow('Tính doanh thu nhóm Chiếu sáng', ['Lọc nhóm', 'dim_product chọn 501 và 502'], ['Theo khóa', 'Tìm hai dòng fact_sales'], ['Cộng tiền', '250.000 + 70.000 = 320.000 ₫']),
  },
  31: {
    deeper: 'Khi đổi mô hình, đối chiếu kết quả cùng bộ lọc trước và sau. Tổng doanh thu chỉ khớp nếu khóa nối và mức chi tiết được giữ đúng.',
    map: model('Mô hình star bán hàng nhìn từ bảng fact', ['fact_sales', 'Một dòng mỗi dòng hàng'], ['dim_product', 'Lọc theo sản phẩm và nhóm'], ['dim_date', 'Lọc theo ngày'], ['dim_store', 'Lọc theo cửa hàng']),
  },
  32: {
    deeper: 'Đối soát có thể dừng ở điểm đầu tiên bị lệch. Nếu nguồn có O101 nhưng bảng phân tích thiếu, kiểm tra thời điểm nạp trước khi thay công thức dashboard.',
    map: scenario('Theo dõi 320.000 ₫ từ giao dịch đến báo cáo', ['Nguồn', 'O101 đã trả 320.000 ₫', 'Dùng thời điểm thanh toán làm mốc.'], ['Nạp', 'Ngày 03/12 theo giờ Việt Nam', 'Đổi giờ và kiểm tra khóa để tránh nạp trùng.'], ['Mô hình', '250.000 ₫ + 70.000 ₫', 'Hai dòng hàng giải thích cấu phần doanh thu.'], ['Dashboard', '320.000 ₫', 'Cộng các dòng đúng ngày và trạng thái.']),
  },
}
