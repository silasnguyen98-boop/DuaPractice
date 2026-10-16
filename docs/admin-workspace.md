# Không gian quản trị DataLab

Admin có 5 mục, dùng chung đăng nhập và kiểm tra quyền admin ở mỗi API:

- **Tổng quan**: tổng tài khoản, lớp học, yêu cầu chờ duyệt, người học có tiến độ cập nhật trong 7 ngày, lớp nhiều người được học và thao tác quản trị gần đây.
- **Lớp học**: cả Học tập và Thực hành; sửa tên, mô tả, nhãn, cấp độ, thứ tự, nhóm Học tập, graphic theo bộ có sẵn, ẩn/hiện. Học phí và chế độ ghi danh lưu riêng, để mỗi thao tác có kết quả rõ ràng.
- **Ghi danh**: lọc lớp/trạng thái, tìm người học, duyệt, từ chối và thu hồi quyền. Liên kết sang cài đặt đúng lớp.
- **Người dùng**: tìm theo tên/email, phân quyền Khách/Học viên/Quản trị viên, xem các lớp và tiến độ, khóa/mở tài khoản. Khóa tài khoản xóa phiên hiện tại và chặn đăng nhập lại; giữ nguyên tài khoản, ghi danh và tiến độ. Không tự khóa tài khoản đang dùng; không để mất quản trị viên hoạt động cuối cùng.
- **Quản trị & nhật ký**: phiên quản trị và lịch sử sửa lớp, chính sách, ghi danh, quyền, khóa/mở tài khoản. Có phân trang; chỉ admin đọc được.

Không có trình chỉnh sửa bài học hoặc bài tập trong admin.

## Metadata và tương thích

`scripts/build-ranking-catalog.mjs` tạo `server/theory-catalog.json` và `server/practice-catalog.json` từ catalog frontend. Database giữ metadata của cả hai trong bảng `theory_courses` hiện có để bảo toàn tùy chỉnh cũ. Giá trị mặc định chưa được chỉnh dùng mô tả hiện hành từ catalog; sửa qua admin đặt `updated_at` và giữ mô tả tùy chỉnh.

Các cột `group_id`, `graphic`, `users.disabled` và bảng `admin_events` được thêm bằng migration không xóa dữ liệu. Nhật ký chỉ ghi các thao tác thành công qua API quản trị từ lúc tính năng được triển khai; không tạo lịch sử giả cho thay đổi trước đó hoặc thay đổi qua CLI.

API quản lý lớp: `GET/PATCH /api/admin/courses`. Endpoint cũ `/api/admin/theory-courses` vẫn tương thích. URL cũ `tab=theory-courses` và `tab=account` mở mục mới tương ứng.

Public catalog bổ sung `practiceCards`; bộ lọc ẩn/hiện, thứ tự, minh họa và metadata được áp dụng cho cả hai thư viện. Ẩn lớp chỉ thay đổi việc khám phá trong thư viện, không thu hồi quyền học.

## Kiểm chứng

- `server/admin-workspace.test.mjs`: lưu qua restart, phiên khóa, bảo vệ admin cuối cùng, metadata Thực hành, nguồn dữ liệu tiến độ và nhật ký, kiểm tra quyền/origin.
- Các bài kiểm thử auth, course-access và course-enrollments: hồi quy đăng nhập, quyền và ghi danh.
- `tests/admin-workspace.spec.ts`: luồng chỉnh lớp, học phí, audit, hồ sơ và khóa người dùng trên desktop/mobile.
- `tests/admin.spec.ts`: quyền vào trang, đăng xuất, tìm/đổi quyền và điều hướng.

Trước triển khai migration, tạo snapshot SQLite nhất quán trong volume `/data/admin-backups/` bằng `VACUUM INTO`, rồi đối chiếu số tài khoản, ghi danh và bản ghi tiến độ sau khi dịch vụ healthy.
