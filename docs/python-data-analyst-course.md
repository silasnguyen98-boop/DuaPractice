# Python cho Data Analyst

Khóa thực hành riêng tại `/practice/python-data-analyst`, học sau Python cơ bản.
Tiến độ, bản nháp và điểm hoàn thành dùng course ID `practice/python-data-analyst`.

## Số lượng

Các số bài trong bảng yêu cầu cộng lại là **156**, dù dòng tổng ghi 160. Khóa triển khai có **160 bài, 16 nhóm**: thêm 4 bài list/dict/KPI vào Python for Data Analysis (6 → 10). Các nhóm khác giữ số bài trong bảng.

| Nhóm | Bài |
| --- | ---: |
| Python for Data Analysis | 10 |
| NumPy Fundamentals | 8 |
| Pandas Fundamentals | 12 |
| Data Selection & Filtering | 12 |
| Data Transformation | 10 |
| String Processing | 8 |
| Date & Time Analysis | 10 |
| Data Cleaning | 12 |
| Data Validation | 8 |
| Sorting & Ranking | 8 |
| GroupBy & Aggregation | 12 |
| Merge & Reshape | 12 |
| Categorical & Statistical Analysis | 10 |
| Business Metrics | 10 |
| Data Visualization | 6 |
| EDA & Business Practice | 12 |
| **Tổng** | **160** |

Bốn năng lực hiển thị trong trang khóa: Data Manipulation; Data Cleaning; Data Analysis; Data Visualization & Business Practice.

## Dữ liệu và KPI

Dữ liệu mô phỏng, cố định, không cần mạng để đọc dataset. Một hàng là một đơn; `order_id` duy nhất. `revenue` và `cost` là tổng doanh thu/giá vốn của cả đơn, không nhân thêm `quantity`. Bài CSV dùng StringIO; Excel dùng BytesIO và openpyxl để người học chạy được ngay trong trình duyệt. Hai pure-Python wheels openpyxl 3.1.5 và et_xmlfile 2.0.0 nằm trong public/python-wheels (kèm giấy phép); runtime cài chúng bằng micropip từ cùng origin ứng dụng.

Kỳ mặc định: 01/01/2026–31/03/2026. KPI chỉ dùng `status=completed`, ngoại trừ bài tỷ lệ hủy/audit yêu cầu dữ liệu gốc. Revenue=3880, gross profit=1255, 10 đơn hoàn tất, 5 khách; AOV=388, gross margin=32.35%.

- Repeat purchase rate: khách có ít nhất 2 đơn completed khác biệt / khách có ít nhất 1 đơn completed trong kỳ. Kết quả 60%.
- Retention tháng 02: khách mua completed trong cả tháng 01 và 02 / khách mua completed tháng 01. Cohort tháng 01 gồm C1,C2; tháng 02 giữ 2/2=100%, tháng 03 giữ 1/2=50%. Không lấy số khách tháng hiện tại làm mẫu số.
- MoM: (revenue tháng hiện tại / revenue tháng trước − 1) × 100. Tháng đầu và mẫu số 0 trả None.
- Tỷ trọng: tổng doanh thu nhóm / tổng doanh thu completed cùng kỳ.
- Sales attainment: doanh thu completed / mục tiêu cùng vùng, cùng kỳ × 100.
- Mọi quy tắc làm tròn, xử lý hòa thứ hạng và thiếu dữ liệu nằm trong đề bài.

Cleaning có missing, chuẩn hóa tên/điện thoại/ngày, trùng khóa, ngoại lệ IQR, quantity âm và xử lý nhiều cột. Bài merge dùng validate để phát hiện nhân bản. Bài biểu đồ chấm cả kết quả phân tích, nhãn và dữ liệu thực trên Matplotlib axes.

## Kiểm tra

Cài pandas, numpy, matplotlib, openpyxl vào môi trường Python dùng kiểm tra rồi chạy:

```sh
python3 scripts/check-python-da.py
npx playwright test tests/python-data-analyst.spec.ts tests/python-basic.spec.ts tests/practice-library.spec.ts
npm run build
npm run lint
```

Script Python chạy toàn bộ đáp án/kiểm thử, kiểm tra code khởi đầu chưa được chấp nhận và đối chiếu độc lập KPI, cleaning, merge. Playwright kiểm tra route, danh mục, tiến độ tách biệt, giao diện 1440px/390px, và chạy bài Excel/cleaning/retention/scatter qua Pyodide thực.

Nguồn tham chiếu cú pháp: [pandas — 10 minutes](https://pandas.pydata.org/docs/user_guide/10min.html), [Missing data](https://pandas.pydata.org/docs/user_guide/missing_data.html), [Merge, join, concatenate](https://pandas.pydata.org/docs/user_guide/merging.html). [Pyodide — Loading packages](https://pyodide.org/en/stable/usage/loading-packages.html). KPI là định nghĩa cụ thể của các bài tập này.

## Quyền học Python cho Data Analyst (Nâng cao)

`theory/python-data-analyst-advanced` dành riêng cho Pro (`student`) và Admin, không phải lớp miễn phí. Chính sách mặc định: `mode=approval`, `pricing=members`; tài khoản Pro/Admin ghi danh được học ngay như các lớp tự học Pro khác. API ghi danh, kiểm tra quyền và lưu tiến độ đều kiểm tra loại tài khoản. Danh sách lớp và trang học chặn tài khoản Free kể cả khi còn ghi danh approved cũ. Danh mục hạn chế nằm trong `server/pro-only-courses.json`.

Kiểm thử: `node --test server/python-advanced-pro.test.mjs` (Node 24) và `npx playwright test tests/pro-enrollment.spec.ts --workers=1`. Build cả web/auth. Khi chuyển chính sách production, sao lưu SQLite trước và chỉ xóa ghi danh Free của đúng lớp; giữ tiến độ và ghi danh Pro/Admin.
