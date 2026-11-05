# Bố cục thực hành Python

Mặc định thu gọn danh sách bài của các lớp thực hành Python để dành chiều ngang cho đề và code. Nút Danh sách bài / Ẩn danh sách bài ở phần đầu giúp mở lại; lựa chọn được nhớ riêng qua `datalab-python-outline-collapsed`, không đổi lựa chọn của SQL hoặc các lớp khác. Nút thu gọn ở mép trang tiếp tục hoạt động đồng bộ.

Bố cục theo chiều rộng thực tế của vùng học: từ 960px có hai cột đề/code; vùng hẹp hơn xếp một cột. Đề được tăng cỡ chữ; ô viết code dùng phần chiều ngang được giải phóng từ danh sách bài.

Python cơ bản ưu tiên đề và bảng dữ liệu/ví dụ. Kiến thức, ví dụ hướng dẫn và ghi chú chấm bài nằm trong mục Kiến thức và ví dụ · mở khi cần, mặc định đóng và trở về đóng khi đổi bài. Gợi ý từng bước vẫn chỉ mở theo yêu cầu. Dữ liệu cho input() nằm ngoài mục thu gọn, ngay cùng dữ liệu mẫu; không giấu dữ liệu cần làm bài. Không thay đổi nội dung bài, cách chạy/chấm hoặc dữ liệu tiến độ.

Kiểm thử: `tests/python-practice-layout.spec.ts` kiểm tra 1440/1024/390px, cột rộng, không tràn màn hình, thu/mở kiến thức, giữ code khi mở danh sách, nhớ lựa chọn và nhìn thấy dữ liệu input(). Các kiểm tra đề/gợi ý/đổi bài hiện có trong `tests/python-basic.spec.ts` cũng được chạy lại. API được giả lập, không thay đổi tài khoản production.

Đã triển khai tại `https://duaedu.net`, image `dua-datalab:python-focus-20261104`; quay lui `dua-datalab:before-python-focus-20261104`. Build thành công; 6 kiểm tra bố cục/đề/gợi ý và 2 kiểm tra nút thu gọn đại diện Python/SQL đã qua. Trên bundle production, 4 kiểm tra ở 1440/1024/390px và giữ code/nhớ lựa chọn đều qua với API giả lập. Web healthy, `/health` công khai trả ok. Không triển khai backend hoặc sửa database.
