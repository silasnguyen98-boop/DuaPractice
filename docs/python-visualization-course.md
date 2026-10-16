# Trực quan hóa dữ liệu bằng Python

Khóa `/practice/python-visualization` gồm 100 bài thực hành độc lập với ba khóa Python hiện có, sử dụng quyền học viên và tiến độ riêng theo tài khoản. Mỗi bài có dữ liệu mô phỏng, mã khởi tạo, hướng dẫn, gợi ý, lời giải chạy được, PNG tham chiếu và kiểm thử đối tượng biểu đồ. Các bài kinh doanh dùng tình huống thực tế với dữ liệu mô phỏng, không trình bày như dữ liệu doanh nghiệp thật.

| Nhóm | Số bài |
| --- | ---: |
| Matplotlib Fundamentals | 10 |
| Line Chart | 10 |
| Bar & Column Chart | 12 |
| Pie & Donut Chart | 8 |
| Histogram & Distribution | 10 |
| Scatter & Relationship | 10 |
| Chart Customization | 12 |
| Advanced Chart Layout | 10 |
| Seaborn Visualization | 10 |
| Business Chart Practice | 8 |

Giao diện có đề và dữ liệu, trình soạn thảo Python, hình tham chiếu và vùng biểu đồ kết quả. Có tải dữ liệu JSON, mở hình tham chiếu lớn và tải PNG kết quả. Hình kết quả được xóa khi đổi bài, sửa code hoặc khôi phục mã mẫu. Mọi Figure dùng Agg và được xuất PNG; mỗi lần chạy reset style và đóng Figure cũ để tránh lẫn hình giữa các bài.

## Quy ước chấm

Học viên giữ Figure trong `fig`, trục chính trong `ax`. Với nhiều trục, `ax` là trục đầu; với Pairplot, `ax = g.axes[0, 0]`. Kiểm thử đọc đối tượng Matplotlib, bao gồm dữ liệu đường/cột/scatter, góc pie, số trục, tiêu đề, nhãn, legend, tỷ lệ và các thành phần riêng trong đề. Không so khớp pixel và không chấm toàn bộ thẩm mỹ. Một số kiểm tra đối tượng nội bộ như vị trí legend và phép biến đổi secondary axis gắn với phiên bản runtime đã kiểm chứng.

Pairplot có bốn trục chính và hai trục histogram đường chéo phụ. Colorbar tính là một trục riêng trong `fig.axes`; secondary_yaxis là trục con trong `ax.child_axes`. Kiểm thử chấp nhận khác biệt số học bằng `np.allclose`; các biểu thức trả bool Python trước khi serialize JSON.

PNG tham chiếu tạo bằng Matplotlib 3.10.1 trên CPython; runtime web Pyodide 0.27.7 dùng Matplotlib 3.8.4 và Seaborn 0.13.2. Hình có thể khác nhẹ về font, tick và bố cục. Đã chạy toàn bộ 100 lời giải và 488 kiểm thử trong đúng Pyodide 0.27.7, gồm xuất PNG của cả 100 bài.

## Dữ liệu và thư viện

Dữ liệu được nhúng vào mã khởi tạo và có JSON tại `public/datasets/python-visualization/`. JSON dùng null cho các ô chưa quan sát; mã Python dùng np.nan. Không gọi sns.load_dataset hoặc API dữ liệu ngoài. Seaborn 0.13.2 được phân phối bằng wheel thuần Python tại `public/python-wheels/`, có kèm license; NumPy/Pandas/SciPy/Matplotlib do Pyodide tải. Lần chạy đầu vẫn cần mạng để lấy runtime và các thư viện Pyodide.

## Tái tạo và kiểm tra

```bash
python3 -m venv /tmp/visualization-venv
/tmp/visualization-venv/bin/pip install -r scripts/requirements-visualization.txt
/tmp/visualization-venv/bin/python scripts/generate-python-visualization.py
MPLCONFIGDIR=/tmp/viz-mpl /tmp/visualization-venv/bin/python scripts/check-python-visualization.py --render
MPLCONFIGDIR=/tmp/viz-mpl /tmp/visualization-venv/bin/python scripts/check-python-visualization.py
npx playwright test tests/python-visualization.spec.ts
```

Chạy kiểm chứng mặc định xác nhận 100 lời giải, 488 kiểm tra, đủ PNG và từ chối Figure rỗng dù đã có đúng tiêu đề. Test trình duyệt chạy thật Matplotlib, Pairplot Seaborn và biểu đồ hai trục, kiểm tra lưu hoàn thành theo khóa và xóa biểu đồ khi đổi bài. Có thể dùng biến `PYODIDE_ASSET_PATH` trỏ đến bộ asset Pyodide 0.27.7 đã tải để tránh phụ thuộc CDN trong kiểm thử.

Build cả web và auth sau khi thêm khóa để đồng bộ `server/ranking-catalog.json`. API tiến độ chấp nhận khóa mới theo quyền student/admin; các bài được tính XP ở bộ lọc Python, không tính lặp và không tính ID ngoài danh mục.

## Nguồn API đối chiếu

- [Matplotlib plot types](https://matplotlib.org/stable/plot_types/index.html)
- [Matplotlib secondary_yaxis](https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.secondary_yaxis.html)
- [Seaborn Pairplot](https://seaborn.pydata.org/generated/seaborn.pairplot.html)
- [Seaborn Heatmap](https://seaborn.pydata.org/generated/seaborn.heatmap.html)
- [Gói tích hợp Pyodide 0.27.7](https://pyodide.org/en/0.27.7/usage/packages-in-pyodide.html)
- [Micropip: cài pure Python wheel](https://micropip.pyodide.org/en/latest/project/usage.html)

Nội dung, dữ liệu và ảnh tham chiếu được soạn riêng cho DUA DataLab. Nguồn trên phục vụ đối chiếu API, không sao chép bài tập hoặc hình minh họa.
