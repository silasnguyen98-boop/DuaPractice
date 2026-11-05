# Quyền học Marketing Analytics

Khóa `theory/domain-knowledge` (Marketing Analytics - Phân tích dữ liệu Marketing cho Data Analyst) mở cho Plus và Pro (`plus`, `student`). Hai gói ghi danh được duyệt ngay theo cơ chế khóa tự học hội viên. Admin giữ quyền vào học trực tiếp.

Tài khoản miễn phí/khách chưa ghi danh, hoặc đã có ghi danh cũ nhưng không còn gói phù hợp, không được đọc nội dung, lưu tiến độ hay lấy bản chỉnh sửa bài học. Khóa được bỏ khỏi danh sách admin-only/upcoming và thêm vào chính sách khóa hội viên; policy hiện hữu được cập nhật sang `approval`/`members` lúc khởi động.

Giao diện khóa học, nút ghi danh, nhãn thư viện và API cùng áp dụng chính sách này. GET `/api/admin/domain-knowledge` được phép đọc cho Plus/Pro đã ghi danh, nhưng không cấp quyền sửa nội dung admin. Các khóa domain khác giữ nguyên giới hạn riêng.

Kiểm thử: `server/marketing-members-access.test.mjs`, `server/domain-knowledge.test.mjs`, `server/plus-membership.test.mjs`, `tests/marketing-members.spec.ts`.
