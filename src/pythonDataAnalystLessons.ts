import type { Lesson } from './lessons'
import data from './pythonDataAnalystLessons.json' with { type: 'json' }

export const pythonDataAnalystCompetencies = [
  {
    "title": "Data Manipulation",
    "description": "Đọc, lọc, biến đổi và kết hợp dữ liệu."
  },
  {
    "title": "Data Cleaning",
    "description": "Làm sạch, chuẩn hóa và kiểm tra chất lượng dữ liệu."
  },
  {
    "title": "Data Analysis",
    "description": "Tổng hợp, thống kê, phân tích KPI và khám phá dữ liệu."
  },
  {
    "title": "Data Visualization & Business Practice",
    "description": "Trực quan hóa và trả lời câu hỏi kinh doanh."
  }
]

export const pythonDataAnalystTracks = [
  {
    "id": "python-analysis",
    "title": "Python for Data Analysis",
    "short": "Python for Data Analysis",
    "description": "List, Dictionary, tính KPI, xử lý dữ liệu cơ bản. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "numpy",
    "title": "NumPy Fundamentals",
    "short": "NumPy Fundamentals",
    "description": "Array, indexing, filtering, aggregation. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "pandas",
    "title": "Pandas Fundamentals",
    "short": "Pandas Fundamentals",
    "description": "Series, DataFrame, CSV, Excel, khám phá dữ liệu. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "selection",
    "title": "Data Selection & Filtering",
    "short": "Data Selection & Filtering",
    "description": "loc, iloc, Boolean Mask, query, isin. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "transformation",
    "title": "Data Transformation",
    "short": "Data Transformation",
    "description": "Tạo cột, map, apply, assign, thay đổi kiểu dữ liệu. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "strings",
    "title": "String Processing",
    "short": "String Processing",
    "description": "strip, lower, split, extract, contains. Năng lực: Data Cleaning.",
    "competency": "Data Cleaning"
  },
  {
    "id": "dates",
    "title": "Date & Time Analysis",
    "short": "Date & Time Analysis",
    "description": "datetime, dt accessor, resample, period. Năng lực: Data Analysis.",
    "competency": "Data Analysis"
  },
  {
    "id": "cleaning",
    "title": "Data Cleaning",
    "short": "Data Cleaning",
    "description": "Missing Values, Duplicate, Outliers, Type Conversion, chuẩn hóa nhiều cột. Năng lực: Data Cleaning.",
    "competency": "Data Cleaning"
  },
  {
    "id": "validation",
    "title": "Data Validation",
    "short": "Data Validation",
    "description": "Kiểm tra tính hợp lệ, logic và chất lượng dữ liệu. Năng lực: Data Cleaning.",
    "competency": "Data Cleaning"
  },
  {
    "id": "sorting",
    "title": "Sorting & Ranking",
    "short": "Sorting & Ranking",
    "description": "sort_values, rank, nlargest, nsmallest. Năng lực: Data Analysis.",
    "competency": "Data Analysis"
  },
  {
    "id": "groupby",
    "title": "GroupBy & Aggregation",
    "short": "GroupBy & Aggregation",
    "description": "groupby, agg, transform, value_counts, phân tích theo nhóm. Năng lực: Data Analysis.",
    "competency": "Data Analysis"
  },
  {
    "id": "merge",
    "title": "Merge & Reshape",
    "short": "Merge & Reshape",
    "description": "merge, join, concat, pivot, melt. Năng lực: Data Manipulation.",
    "competency": "Data Manipulation"
  },
  {
    "id": "statistics",
    "title": "Categorical & Statistical Analysis",
    "short": "Categorical & Statistical Analysis",
    "description": "cut, qcut, mean, median, quantile, correlation. Năng lực: Data Analysis.",
    "competency": "Data Analysis"
  },
  {
    "id": "metrics",
    "title": "Business Metrics",
    "short": "Business Metrics",
    "description": "Revenue, Profit, AOV, Growth, Retention, KPI kinh doanh. Năng lực: Data Analysis.",
    "competency": "Data Analysis"
  },
  {
    "id": "visualization",
    "title": "Data Visualization",
    "short": "Data Visualization",
    "description": "Line, Bar, Histogram, Scatter và câu hỏi kinh doanh. Năng lực: Data Visualization & Business Practice.",
    "competency": "Data Visualization & Business Practice"
  },
  {
    "id": "business",
    "title": "EDA & Business Practice",
    "short": "EDA & Business Practice",
    "description": "Phân tích tổng hợp dataset và trả lời câu hỏi kinh doanh. Năng lực: Data Visualization & Business Practice.",
    "competency": "Data Visualization & Business Practice"
  }
]

export const pythonDataAnalystLessons: Lesson[] = data
