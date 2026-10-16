import type { Lesson } from './lessons'
import data from './pythonVisualizationLessons.json' with { type: 'json' }

export const pythonVisualizationTracks = [
  {
    "id": "fundamentals",
    "title": "Matplotlib Fundamentals",
    "short": "Matplotlib Fundamentals",
    "description": "Figure, Axes, tiêu đề, nhãn trục, chú thích và lưới."
  },
  {
    "id": "line",
    "title": "Line Chart",
    "short": "Line Chart",
    "description": "Đường đơn, nhiều đường, xu hướng thời gian và làm nổi bật điểm quan trọng."
  },
  {
    "id": "bar",
    "title": "Bar & Column Chart",
    "short": "Bar & Column Chart",
    "description": "Cột đứng, cột ngang, cột nhóm và cột chồng."
  },
  {
    "id": "pie",
    "title": "Pie & Donut Chart",
    "short": "Pie & Donut Chart",
    "description": "Biểu đồ tròn, Donut và tỷ trọng trong tổng thể."
  },
  {
    "id": "distribution",
    "title": "Histogram & Distribution",
    "short": "Histogram & Distribution",
    "description": "Histogram, KDE, Box Plot và Violin Plot; đọc phân phối và ngoại lệ."
  },
  {
    "id": "scatter",
    "title": "Scatter & Relationship",
    "short": "Scatter & Relationship",
    "description": "Scatter Plot, Bubble Chart và heatmap tương quan; tương quan không phải nhân quả."
  },
  {
    "id": "custom",
    "title": "Chart Customization",
    "short": "Chart Customization",
    "description": "Màu sắc, annotation, tick, định dạng và style dễ đọc."
  },
  {
    "id": "layout",
    "title": "Advanced Chart Layout",
    "short": "Advanced Chart Layout",
    "description": "Subplots, biểu đồ kết hợp và secondary axis có đơn vị rõ ràng."
  },
  {
    "id": "seaborn",
    "title": "Seaborn Visualization",
    "short": "Seaborn Visualization",
    "description": "Countplot, Barplot, Boxplot, Heatmap, Pairplot và dữ liệu dạng bảng."
  },
  {
    "id": "business",
    "title": "Business Chart Practice",
    "short": "Business Chart Practice",
    "description": "Phân tích doanh thu, cơ cấu sản phẩm, hành vi khách hàng và hiệu quả marketing với dữ liệu mô phỏng kinh doanh."
  }
]

export const pythonVisualizationLessons: Lesson[] = data
