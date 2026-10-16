import type { SqlLesson } from './sqlLessons'
import lessons from './sqlAdvancedLessons.json' with { type: 'json' }
export const sqlAdvancedTracks = [
  {
    "id": "join",
    "title": "Advanced JOIN",
    "description": "Self Join, Cross Join, CROSS APPLY và OUTER APPLY trên SQL Server. APPLY có thể dùng truy vấn tương quan và TOP theo từng dòng trái."
  },
  {
    "id": "subquery",
    "title": "Advanced Subquery",
    "description": "Correlated subquery, EXISTS, NOT EXISTS và phép chia quan hệ. Chú ý NULL khi dùng NOT IN."
  },
  {
    "id": "cte",
    "title": "Common Table Expressions",
    "description": "CTE, nhiều CTE và Recursive CTE; tách bước tổng hợp khỏi bước phân tích. Đệ quy phải có điều kiện dừng."
  },
  {
    "id": "window",
    "title": "Window Functions",
    "description": "ROW_NUMBER, RANK, DENSE_RANK và NTILE; quy tắc hòa và khóa phụ. Window không làm mất các dòng đầu vào."
  },
  {
    "id": "window-plus",
    "title": "Advanced Window Functions",
    "description": "LAG, LEAD, FIRST_VALUE, LAST_VALUE và Running Total. Chỉ rõ ROWS frame; LAG là dòng trước, không tự lấp tháng thiếu."
  },
  {
    "id": "aggregation",
    "title": "Advanced Aggregation",
    "description": "Conditional aggregation, ROLLUP, CUBE, GROUPING SETS và GROUPING. Phân biệt NULL dữ liệu với NULL của dòng tổng."
  },
  {
    "id": "pivot",
    "title": "PIVOT & UNPIVOT",
    "description": "Chuyển hàng/cột bằng PIVOT và UNPIVOT native SQL Server; xác định rõ mức nhóm, cột tổng hợp và xử lý NULL."
  },
  {
    "id": "temporary",
    "title": "Temporary Tables & Variables",
    "description": "#temp, table variable, DECLARE, SET, SELECT INTO và thay đổi dữ liệu tạm trong từng lượt chạy độc lập."
  },
  {
    "id": "procedures",
    "title": "Stored Procedure & Functions",
    "description": "Stored Procedure, tham số, output parameter, scalar UDF và table-valued function. GO tách batch khi định nghĩa đối tượng."
  },
  {
    "id": "control",
    "title": "Control Flow & Transactions",
    "description": "IF ELSE, WHILE, TRY CATCH, BEGIN/COMMIT/ROLLBACK TRANSACTION. Chạy trong database tạm riêng; các kiểm tra xác nhận trạng thái dữ liệu và transaction sau script."
  },
  {
    "id": "dynamic",
    "title": "Dynamic SQL & Performance",
    "description": "sp_executesql, tham số, QUOTENAME, index và execution plan thực tế. Bộ chấm không kết luận nhanh/chậm từ thời gian chạy trên dataset nhỏ."
  },
  {
    "id": "mixed",
    "title": "Advanced SQL Practice",
    "description": "Kết hợp window, CTE, subquery, APPLY, PIVOT và thủ tục vào bài toán phân tích. Phải làm rõ mức dữ liệu và tháng bị thiếu."
  }
]
export const sqlAdvancedLessons: SqlLesson[] = lessons
