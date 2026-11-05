# Admin không tham gia BXH

Các bảng chăm học (mọi môn và kỳ), Tài Phiệt, chuyên cần, thực hành từng lớp và BXH tổng Đố vui đều bỏ tài khoản có role admin trước khi tính hạng, giới hạn danh sách và tổng số người. Xem bằng admin trả currentUser null. Các học viên phía sau tự lên hạng; tiến độ, XP, DUA và streak của admin vẫn được giữ.

Quán quân tuần của bảng chăm học và Tài Phiệt cũng bỏ admin. Các quà đã chốt không bị sửa lại. Admin vẫn xem bảng và dùng nút xuất ảnh social; ảnh lấy dữ liệu BXH đã lọc. Giao diện không hiển thị vị trí cá nhân của admin trong các bảng này. Điểm trận Đố vui trong phòng tiếp tục phản ánh kết quả trận; BXH tổng ngoài phòng không có admin.

Kiểm tra: server/leaderboard-admin.test.mjs, bộ kiểm thử leaderboard/practice/streak/garden-coin/ranking-rewards/arena và tests/leaderboard-share.spec.ts. Thay đổi cần triển khai cả auth và web.
