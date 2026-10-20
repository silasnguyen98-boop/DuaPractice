# Luyện thi chứng chỉ trong Học tập

Nhóm `certification` trong `/theory` có 8 thẻ: HackerRank SQL Cơ bản, HackerRank SQL Nâng cao, PL-300 và 5 chứng chỉ khác. Navbar bỏ mục chứng chỉ riêng và tô sáng Học tập khi mở hướng dẫn chứng chỉ.

HackerRank Basic dùng hướng dẫn hiện có với `?level=basic`, chỉ hiện 11 bài Basic, giữ tham số khi chuyển bài. Nội dung Intermediate nằm trong khóa HackerRank SQL Nâng cao, gồm 5 bài và ghi danh riêng. 5 chứng chỉ khác chưa có nội dung mở popup Đang cập nhật. PL-300 mở hướng dẫn cũ. Quyền truy cập hướng dẫn hiện có được giữ nguyên.

URL danh sách `/certification/python` và các ngôn ngữ cũ mở thư viện với nhóm chứng chỉ được chọn sẵn. Nhóm dùng chung bộ lọc tìm kiếm và môn học; link quay lại từ các hướng dẫn dẫn về `/theory?group=certification`.

Các lớp có nội dung dùng ghi danh chung: certification/hackerrank-sql (11 bài Basic) và certification/power-bi. Thẻ có học phí, số người tham gia/avatar, nhãn Phổ biến nếu đủ điều kiện, Ghi danh / Chờ admin duyệt / Bắt đầu học / Tiếp tục học. Khóa chưa có nội dung tiếp tục Đang cập nhật; HackerRank Nâng cao đã có 5 bài Intermediate. HackerRank và PL-300 đều yêu cầu được duyệt riêng, bao gồm quyền tải JS hướng dẫn ở nginx. HackerRank Basic có đánh dấu đã học và tiến độ lưu theo tài khoản; cơ chế danh sách email HackerRank cũ được thay bằng duyệt ghi danh. Các ghi danh đã được duyệt vẫn giữ nguyên.

HackerRank SQL Nâng cao đã nối với 5 bài Intermediate có sẵn, mã certification/hackerrank-sql-advanced, URL /certification/sql/guide/hackerrank-sql-advanced. Đây là lớp ghi danh riêng, chế độ approval; nội dung giữ nhãn Intermediate. Nginx kiểm tra quyền riêng từng URL; module JS dùng chung được tải khi có quyền một trong hai lớp. Tiến độ được lưu riêng theo khóa.
