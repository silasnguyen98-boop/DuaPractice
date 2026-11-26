type Exercise = { task: string; starter: string; expected: string }

export const sqlTheoryPractice: Record<string, Exercise> = {
  'sql-intro': {
    task: 'Một cửa hàng khác có ba đơn. Chỉ cộng tiền các đơn đã thanh toán. Sửa câu SELECT rồi bấm Chạy thử.',
    starter: "WITH orders(id, amount, status) AS (\n  VALUES (1, 120, 'đã thanh toán'),\n         (2, 90, 'chờ thanh toán'),\n         (3, 80, 'đã thanh toán')\n)\nSELECT id, amount, status\nFROM orders;",
    expected: 'Một dòng, tổng tiền đã thanh toán là 200.',
  },
  select: {
    task: 'Trên bảng này, trả đúng hai cột theo thứ tự status, id. Giữ đủ các dòng.',
    starter: 'SELECT id, amount, status\nFROM orders;',
    expected: 'Hai cột status và id, gồm đủ bốn đơn có mã 1 đến 4.',
  },
  'sql-filter': {
    task: 'Tìm các đơn đang chờ thanh toán, rồi giữ cả ba cột id, amount, status.',
    starter: 'SELECT id, amount, status\nFROM orders;',
    expected: 'Chỉ đơn số 4, số tiền 800, trạng thái chờ thanh toán.',
  },
  'sql-filter-and': {
    task: 'Lấy các đơn đã thanh toán và có số tiền từ 200 đến dưới 300, gồm cả ngưỡng 200.',
    starter: 'SELECT id, amount, status\nFROM orders;',
    expected: 'Đơn 2 (250) và đơn 3 (200).',
  },
  'sql-cast': {
    task: "Cột amount chứa dạng chữ. Đổi mã 'N/A' thành NULL, chuyển hai chuỗi còn lại thành số rồi cộng 50 cho mỗi số.",
    starter: "WITH data(id, amount) AS (\n  VALUES (1, '120.5'), (2, 'N/A'), (3, '80')\n)\nSELECT id, amount\nFROM data;",
    expected: 'Theo mã 1, 2, 3: lần lượt 170,5; NULL; 130. Gợi ý: dùng NULLIF với mã N/A trước khi CAST.',
  },
  'sql-like': {
    task: 'Tìm tên bắt đầu bằng An và có thêm đúng một ký tự phía sau. Dùng LIKE với một dấu gạch dưới.',
    starter: "WITH customers(name) AS (\n  VALUES ('An'), ('Anh'), ('Anny'), ('Li An')\n)\nSELECT name\nFROM customers;",
    expected: 'Chỉ trả tên Anh.',
  },
}
