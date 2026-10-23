# Thực hành SQL trên bộ dữ liệu Marketing

Đường dẫn: `/practice/sql-marketing`. 40 tình huống trong đề người dùng, chia 4 cấp độ × 10 bài. Dùng SQL Server thật và cùng mô hình ghi danh, quyền học và lưu tiến độ của các lớp thực hành nâng cao hiện có. Từng bài có tình huống gốc, đầu ra cần trả, quy ước tính, gợi ý tùy chọn và lời giải. Starter không cung cấp sẵn SELECT hoặc bảng cần nối; người học tự xác định bảng và khóa.

11 bảng: `customers`, `marketing_leads`, `campaigns`, `channels`, `campaign_channels`, `content`, `interactions`, `orders`, `order_items`, `products`, `product_categories`. Có kiểu dữ liệu, khóa chính/ngoại, ràng buộc email và khóa ghép chiến dịch–kênh trong sandbox; sơ đồ/từ điển mở trực tiếp trong bài. Tên bảng và cột theo schema gửi kèm. Dùng NVARCHAR cho nội dung Unicode và thay TEXT bằng NVARCHAR(500). Không tạo quan hệ trực tiếp orders–content vì schema không có khóa đó; attribution dùng customer_id và thời điểm tương tác.

Dữ liệu mô phỏng có ba biến thể, gồm khách chưa mua, nội dung chưa có tương tác, kênh/chiến dịch không có lead, lead chưa có customer_id, đơn hủy/chờ, sản phẩm chưa bán, chi phí 0, tên kênh trùng và dòng sản phẩm lặp trong giỏ. Giá trị đầu đơn bằng tổng quantity × unit_price − discount; discount là số tiền giảm của cả dòng. Không trừ giảm giá lần nữa khi dùng total_amount.

Các bài nâng cao nêu rõ cách xử lý hòa, mẫu số 0, khách chưa mua, mốc 22/10/2026 và cận trên loại trừ 23/10. Retention chỉ tính tháng quan sát hoàn chỉnh; attribution giữ doanh thu không xác định kênh; Pareto gồm khách vượt ngưỡng 80%; bài 35 đưa ngưỡng tham chiếu công khai cho chấm tự động. Báo cáo Director ghi chi phí theo campaign_channels.created_at và chuyển đổi lead theo created_at vì schema chưa có converted_at hoặc bảng chi phí ngày. Phát hiện bất thường dùng 30 ngày lịch trước, không lấy ngày đang xét hoặc dữ liệu tương lai.

Nguồn:

- `docs/sql-marketing-brief.txt`: yêu cầu bài gốc.
- `scripts/generate-sql-marketing.py`: tái tạo fixture, schema và 40 bài.
- `src/sqlMarketingLessons.ts`, `src/sqlMarketingLessons.json`: nội dung hiển thị.
- `server/sql-marketing-catalog.json`: bộ dữ liệu và lời giải phía server.
- `server/sql-marketing-expected.json`: kết quả tham chiếu chạy trên SQL Server thật.

API riêng `POST /api/practice/sql-marketing/execute`, dùng quyền `practice/sql-marketing`; quyền lớp SQL nâng cao không thay thế được quyền lớp này. Dùng sandbox và giới hạn sẵn có: database tạm riêng mỗi lượt, khôi phục dữ liệu mỗi lần, giới hạn dòng/thời gian và tách learner khỏi tài khoản quản trị. Các lớp SQL cũ vẫn dùng fixture và kết quả chấm riêng.

Kiểm chứng:

```
python3 scripts/generate-sql-marketing.py
node scripts/check-sql-marketing.mjs --write
node scripts/audit-sql-marketing.mjs
node --test server/sql-marketing.test.mjs server/sql-advanced.test.mjs
npx playwright test tests/sql-marketing.spec.ts tests/sql-advanced.spec.ts tests/practice-library.spec.ts
npm run build
```

Kiểm tra native đọc `.env.sql.local` hoặc biến môi trường hiện có; không ghi mật khẩu vào source. Checkpoint trong `/tmp` gắn với mã nguồn runner, fixture và lời giải để chỉ dùng lại kết quả đã được kiểm chứng đúng phiên bản.

Kiểm thử trình duyệt với SQL Server thật: đặt `SQL_SANDBOX_TEST_HOST` vào địa chỉ sandbox rồi chạy `npx playwright test tests/sql-marketing.spec.ts -g 'real SQL Server'`. Kiểm thử đưa lời giải vào editor, chấm qua runner native và xác nhận lưu hoàn thành đúng lớp ở cấp độ 1, 3 và 4.

Kiểm thử quyền lớp cũ `server/course-access.test.mjs` vẫn có một kịch bản kỳ vọng tài khoản Free được gửi ghi danh chờ duyệt vào SQL nâng cao. Chính sách thành viên đang có đã từ chối Free ở lớp này, nên kịch bản đó thất bại trước phần Marketing. Bộ kiểm thử riêng Marketing, API SQL nâng cao và kiểm thử quyền các lớp thành viên đều đạt.
