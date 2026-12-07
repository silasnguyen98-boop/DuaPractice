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
  map?: LessonMap
  mapAfterVisual?: true
  optionalCodeExample?: true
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
    map: flow('Đọc số tiền qua tên cột và mã đơn', ['320.000 ₫', 'Giá trị'], ['amount_vnd', 'Cột số tiền tính bằng đồng'], ['Đơn O101', 'Bản ghi chứa giá trị']),
  },
  2: {
    map: model('Ba bộ phận dùng chung một mã', ['O101', 'Mã đơn'], ['Bán hàng', 'Tạo đơn'], ['Kho', 'Đóng gói'], ['Chăm sóc khách', 'Tra trạng thái']),
  },
  3: {
    map: routes('Dữ liệu bán hàng được dùng theo hai cách', ['Thử giá', 'Tải số liệu về Excel', 'Thử giảm giá 5%', 'Xem doanh thu dự kiến'], ['Bán thật', 'Khách đặt hàng', 'Kiểm tra quy tắc', 'Ghi đơn']),
  },
  4: {
    map: flow('Từ lúc nhập mã đến lúc thấy trạng thái',
      ['Gửi yêu cầu', 'Ứng dụng yêu cầu tra mã O101.'],
      ['Tìm trong bảng đơn', 'DBMS tìm dòng O101 và trả trạng thái.'],
      ['Hiện kết quả', 'Ứng dụng hiển thị “Đã giao” cho khách.']),
  },
  5: {
    map: scenario('Bạn cần tìm gì?', ['Các món trong O101', 'Đèn P01 và bóng đèn P02', 'Với hai bảng, tra mã O101 trong bảng dòng hàng. Với tài liệu, mở đơn O101 và xem danh sách bên trong.'],
      ['Mọi đơn có đèn P01', 'Tìm theo mã P01', 'Với hai bảng, tìm P01 trong bảng dòng hàng và lấy mã đơn. Với tài liệu, tìm P01 trong danh sách món của các đơn.']),
    optionalCodeExample: true,
  },
  6: {
    map: scenario('Chọn phần cần đọc trong bảng orders', ['Bảng', 'orders', 'Tập hợp các đơn đang theo dõi.'], ['Dòng', 'O102 · Chờ thanh toán · 180.000 ₫', 'Một bản ghi mô tả đơn O102.'], ['Cột', 'status', 'Cho biết trạng thái của mỗi đơn.']),
  },
  7: {
    map: scenario('Kiểu phù hợp cho ba cột thường gặp', ['Mã sản phẩm', 'TEXT giữ được 0012', 'Dãy ký tự nhận diện sản phẩm, không dùng để tính toán.'], ['Số lượng', 'INTEGER lưu số nguyên', 'Có thể dùng để cộng số lượng. Muốn cấm số 0 hoặc số âm thì cần thêm quy tắc.'], ['Ngày đặt', 'DATE chỉ lưu ngày', 'Muốn biết trước hay sau 17 giờ, cần lưu thêm thời điểm.']),
  },
  8: {
    map: scenario('Đếm đơn hay tính mức giảm trung bình?', ['COUNT(*)', '3 dòng', 'Đếm cả đơn có mức giảm NULL.'], ['COUNT(discount)', '2 giá trị', 'Đếm 0 và 20.000, bỏ qua NULL.'], ['AVG(discount)', '10.000 ₫', 'Lấy 20.000 chia cho hai giá trị đã biết.']),
  },
  9: {},
  10: {
    mapAfterVisual: true,
    map: scenario('Thử ghi mã khách cho một đơn mới', ['C01', 'Ghi được', 'Đã tìm thấy C01 trong bảng khách hàng.'], ['C99', 'Bị từ chối', 'Khóa ngoại được áp dụng và bảng khách chưa có C99.']),
  },
  11: {
    map: scenario('Chọn một lỗi nhập để xem quy tắc chặn', ['Bỏ trống', 'NOT NULL', 'Dùng khi trạng thái hoặc số lượng bắt buộc phải có.'], ['Trùng mã', 'UNIQUE', 'Chặn một mã vận đơn xuất hiện ở hai dòng.'], ['Số lượng âm', 'CHECK', 'Kiểm tra điều kiện quantity > 0.'], ['Sai mã khách', 'FOREIGN KEY', 'Chỉ chấp nhận mã đã có trong bảng khách.']),
  },
  12: {
    mapAfterVisual: true,
    map: bars('Một đơn, hai dòng hàng · vì sao tổng có thể sai?', '₫',
      ['Cộng tiền từng dòng hàng', 320000, '250.000 + 70.000'],
      ['Cộng tiền đơn trên kết quả JOIN', 640000, '320.000 × 2 vì tổng của đơn bị lặp trên hai dòng']),
  },
  13: {
    map: model('An chuyển nhà sau khi nhận O101', ['Khách C01', 'Đổi địa chỉ hôm nay'], ['Hồ sơ khách', 'Cập nhật địa chỉ hiện tại'], ['Đơn O101', 'Giữ địa chỉ đã giao']),
  },
  14: {
    map: scenario('Một dòng có thể nối với bao nhiêu dòng?', ['Một-một', '1 đơn ↔ 0…1 hóa đơn', 'Trong ví dụ, mỗi hóa đơn thuộc đúng một đơn.'], ['Một-nhiều', '1 khách → 0…N đơn', 'Trong ví dụ, mỗi đơn thuộc một khách.'], ['Nhiều-nhiều', 'N đơn ↔ N sản phẩm', 'Dòng hàng ghi nhận từng lần một sản phẩm xuất hiện trong một đơn.']),
  },
  15: {
    map: scenario('Mỗi đơn có thể có bao nhiêu hóa đơn?', ['O101', 'Đã có một hóa đơn', 'Ghi thêm hóa đơn mang O101 sẽ trùng khóa.'], ['O102', 'Chưa có hóa đơn', 'O102 vẫn có thể được lưu trong bảng đơn, rồi lập hóa đơn sau.']),
  },
  16: {
    map: model('Một khách, hai đơn', ['C01 · An', 'Một dòng ở customers'], ['O101', 'orders.customer_id = C01'], ['O102', 'orders.customer_id = C01']),
  },
  17: {
    map: routes('Cùng một sản phẩm xuất hiện theo nhiều đường', ['Đơn O101', 'Dòng L1', 'P01 · Đèn'], ['Đơn O101', 'Dòng L2', 'P02 · Bóng'], ['Đơn O102', 'Dòng L3', 'P01 · Đèn']),
  },
  18: {},
  19: {
    map: model('Lưu tên sản phẩm và số lượng mua ở đâu?', ['Dòng L1', 'P01 · Đèn · 1 chiếc'], ['products', 'P01 → tên hiện tại: Đèn'], ['order_items', 'L1 → P01 và số lượng 1']),
  },
  20: {
    map: routes('Hai cách tạo số liệu doanh thu', ['Tính khi mở', '3 bảng nguồn', 'Nối và cộng', 'Dashboard'], ['Chuẩn bị trước', '3 bảng nguồn', 'Bảng tổng theo ngày', 'Dashboard']),
  },
  21: {
    map: flow('Xem ba phần của truy vấn theo thứ tự đọc', ['FROM', 'Bắt đầu ở bảng orders'], ['WHERE', 'Giữ dòng status = paid'], ['SELECT', 'Trả mã đơn và số tiền']),
  },
  22: {},
  23: {
    map: flow('Đường đi khi đọc paid_orders', ['Mở paid_orders', 'Ứng dụng yêu cầu xem danh sách đơn đã thanh toán'], ['Dùng truy vấn đã lưu', 'Giữ đơn có status = paid'], ['Kết quả', 'Mã đơn và số tiền phù hợp']),
  },
  24: {
    map: scenario('Chọn nhu cầu để so đường tìm dữ liệu', ['Tra vài đơn của C01', 'Chỉ mục có thể có lợi', 'Tra mã C01 qua chỉ mục để tìm các đơn cần đọc.'], ['Đọc hầu hết các đơn', 'Đọc lần lượt có thể ít tốn công hơn', 'Nếu cần gần hết bảng, đọc từng dòng theo thứ tự có thể nhanh hơn tra qua chỉ mục.']),
  },
  25: {
    map: scenario('Mô phỏng đặt đơn khi kho còn một chiếc', ['Hai bước thành công', 'COMMIT · có đơn, kho còn 0 chiếc', 'Cả hai thay đổi được xác nhận.'], ['Không trừ được hàng trong kho', 'ROLLBACK · hủy đơn, kho vẫn còn 1 chiếc', 'Đơn đã thêm trong giao dịch cũng bị hủy.']),
  },
  26: {
    map: bars('Đối chiếu cùng một đơn theo hai nguồn', '₫',
      ['Bảng đơn hàng', 320000, 'Số đã lưu'],
      ['Cổng thanh toán', 300000, 'Số thực thu trong ví dụ']),
  },
  27: {
    map: routes('Xử lý một đơn và phân tích nhiều đơn', ['OLTP', 'Đơn O101', 'Ghi đơn và trừ tồn', 'Phản hồi cho khách'], ['OLAP', 'Đơn của nhiều tháng', 'Cộng doanh thu theo cửa hàng và quý', 'Báo cáo xu hướng']),
  },
  28: {
    map: scenario('Chọn việc cần làm rồi chọn nguồn', ['Xem trạng thái O101', 'Cơ sở dữ liệu vận hành', 'Trạng thái đơn mà ứng dụng đang dùng.'], ['So doanh thu hai kênh', 'Kho dữ liệu (Data Warehouse)', 'Dữ liệu đã thống nhất tên kênh và cách tính tiền.'], ['Tìm lỗi ở bước thanh toán', 'Hồ dữ liệu (Data Lake)', 'Xem nhật ký gốc nếu hệ thống có lưu.']),
  },
  29: {
    map: routes('Đổi múi giờ trước hay sau khi đưa dữ liệu vào kho?', ['ETL', 'Lấy đơn', 'Đổi múi giờ', 'Nạp vào kho'], ['ELT', 'Lấy đơn', 'Nạp vào kho', 'Đổi múi giờ trong kho']),
  },
  30: {
    mapAfterVisual: true,
    map: flow('Tính doanh thu nhóm Chiếu sáng', ['Lọc nhóm', 'dim_product chọn 501 và 502'], ['Theo khóa', 'Tìm hai dòng bán hàng theo mã sản phẩm'], ['Cộng tiền', '250.000 + 70.000 = 320.000 ₫']),
  },
  31: {
    map: model('Mô hình sao nối bảng bán hàng với các bảng mô tả', ['fact_sales', 'Một dòng mỗi dòng hàng'], ['dim_product', 'Lọc theo sản phẩm và nhóm'], ['dim_date', 'Lọc theo ngày'], ['dim_store', 'Lọc theo cửa hàng']),
  },
  32: {
    map: scenario('Theo dõi 320.000 ₫ từ giao dịch đến báo cáo', ['Nguồn', 'O101 đã trả 320.000 ₫', 'Dùng thời điểm thanh toán làm mốc.'], ['Nạp', 'Ngày 03/12 theo giờ Việt Nam', 'Đổi sang giờ Việt Nam và kiểm tra mã để tránh đưa một giao dịch vào kho hai lần.'], ['Mô hình', '250.000 ₫ + 70.000 ₫', 'Hai dòng hàng giải thích cấu phần doanh thu.'], ['Bảng theo dõi', '320.000 ₫', 'Cộng các dòng đúng ngày và trạng thái.']),
  },
}
