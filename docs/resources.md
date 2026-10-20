# Thư viện tài nguyên

Navbar có mục **Tài nguyên** tại `/resources`, đọc công khai cả khi chưa đăng nhập. Người học lọc Dataset, Cheatsheet, Sách, Hướng dẫn, Tài liệu khác; tìm theo tên, mô tả hoặc nguồn/tác giả và mở link xem/tải trong tab mới. Không tự tải tệp từ nguồn ngoài lên server.

Admin vào `/admin?tab=resources`, bấm **Thêm tài nguyên**, nhập tên, loại, mô tả, nguồn/tác giả và ít nhất một link xem hoặc tải. Bật **Hiển thị công khai** rồi lưu; bỏ chọn để ẩn. Thứ tự nhỏ hiển thị trước. Xóa cần xác nhận trong form; không xóa tệp gốc bên ngoài.

Dữ liệu lưu trong bảng SQLite `resources`, được tạo bằng migration không xóa dữ liệu hiện có. Không có dữ liệu mẫu giả trên production. Các link giới hạn HTTP/HTTPS, không nhận JavaScript, data, file hoặc URL chứa thông tin đăng nhập. Nội dung văn bản hiển thị bằng React, không chèn HTML tùy ý.

API public: `GET /api/resources?search=&category=&page=1`; chỉ trả tài nguyên công khai. API admin: `GET/POST /api/admin/resources`, `PATCH/DELETE /api/admin/resources/:id`. Mọi API admin kiểm tra quyền hiện tại; thao tác ghi kiểm tra origin, giới hạn dữ liệu và ghi nhật ký. Danh sách phân trang 24 tài nguyên.

Kiểm thử: `server/resources.test.mjs` kiểm tra CRUD, quyền, URL, ẩn/hiện, tìm kiếm, phân trang, lưu qua restart và bảo toàn tài khoản/ghi danh; `tests/resources.spec.ts` kiểm tra luồng admin và public trên desktop/mobile, link xem/tải, lỗi lưu và thử tải lại.
