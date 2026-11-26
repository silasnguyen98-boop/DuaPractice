# Chọn đội trong khi trận đang diễn ra — production

Cho phép tham gia trước giờ bắt đầu và xuyên suốt trận, đến ngay trước ends_at. Backend join, canJoin, popup engagement và acknowledge cùng dùng hạn kết thúc; không còn khóa ở starts_at. Số lượng tối đa và cân bằng đội, tài khoản admin/khóa không được tham gia, chỉ chọn một đội mỗi trận vẫn giữ nguyên.

XP dùng điều kiện completed_at >= MAX(starts_at,joined_at) và < ends_at, nên bài hoàn thành trước khi tham gia không được tính lại. Không đổi điểm hoặc thành viên đã đăng ký, không truy lĩnh XP, không chỉnh lịch trận hay quy tắc chia thưởng.

Trang Đấu đội cho phép mở picker khi live; picker không tự đóng khi chuyển từ chờ sang đang đấu và đóng khi hết giờ. Popup chào người vào muộn vẫn chọn đội được. Nội dung quy tắc và nhãn lịch admin đã sửa theo hạn kết thúc.

20 kiểm thử backend về đăng ký, XP, popup và thanh toán đạt, có kiểm tra vào trước giờ kết thúc 1ms được và đúng ends_at thì từ chối. TypeScript/Vite build đạt. Đã triển khai production ngày 07/11/2026.

2 kiểm thử UI/API thực tế trên build đạt: người chưa tham gia vào đội lúc live, tải lại vẫn đúng đội và đổi đội bị từ chối; popup chọn đội hiển thị cho người vào muộn. Demo local đã cập nhật, production đã cập nhật ngày 07/11/2026.
