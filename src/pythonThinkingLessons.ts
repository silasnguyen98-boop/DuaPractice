import type { Lesson } from './lessons'
import data from './pythonThinkingLessons.json' with { type: 'json' }

export const pythonThinkingTracks = [
  {
    "id": "logic",
    "title": "Basic Logic & Conditions",
    "short": "Basic Logic & Conditions",
    "description": "Điều kiện, so sánh, phân nhánh và xử lý nhiều trường hợp."
  },
  {
    "id": "numbers",
    "title": "Number Problems",
    "short": "Number Problems",
    "description": "Chẵn lẻ, số nguyên tố, ước số, chữ số và số đối xứng."
  },
  {
    "id": "loops",
    "title": "Loop & Accumulation",
    "short": "Loop & Accumulation",
    "description": "Cộng dồn, đếm, tích lũy và vòng lặp lồng nhau."
  },
  {
    "id": "patterns",
    "title": "Pattern & Sequence",
    "short": "Pattern & Sequence",
    "description": "Quy luật dãy số, hình ký tự và phát hiện quy luật."
  },
  {
    "id": "strings",
    "title": "String Algorithms",
    "short": "String Algorithms",
    "description": "Đảo chuỗi, đếm ký tự, palindrome và xử lý từ."
  },
  {
    "id": "arrays",
    "title": "Array Fundamentals",
    "short": "Array Fundamentals",
    "description": "Min, max, tìm phần tử, duyệt mảng và tổng dãy."
  },
  {
    "id": "search",
    "title": "Searching Algorithms",
    "short": "Searching Algorithms",
    "description": "Linear Search và Binary Search; xử lý vị trí và giá trị vắng mặt."
  },
  {
    "id": "sorting",
    "title": "Sorting Algorithms",
    "short": "Sorting Algorithms",
    "description": "Bubble Sort, Selection Sort và sắp xếp theo điều kiện."
  },
  {
    "id": "frequency",
    "title": "Frequency Counting & Hash Map",
    "short": "Frequency Counting & Hash Map",
    "description": "Đếm tần suất, Dictionary, phát hiện trùng và gom nhóm dữ liệu."
  },
  {
    "id": "two-pointers",
    "title": "Two Pointers",
    "short": "Two Pointers",
    "description": "Tìm cặp số, loại trùng và duyệt hai đầu."
  },
  {
    "id": "sliding",
    "title": "Sliding Window",
    "short": "Sliding Window",
    "description": "Cửa sổ liên tiếp, chuỗi thời gian và Moving Average."
  },
  {
    "id": "prefix",
    "title": "Prefix Sum",
    "short": "Prefix Sum",
    "description": "Tổng tiền tố, tổng đoạn, tích lũy và so sánh giai đoạn."
  },
  {
    "id": "greedy",
    "title": "Greedy Thinking",
    "short": "Greedy Thinking",
    "description": "Lựa chọn cục bộ trong bài toán đơn giản và hiểu điều kiện áp dụng."
  },
  {
    "id": "edge",
    "title": "Edge Cases & Testing",
    "short": "Edge Cases & Testing",
    "description": "Sửa thuật toán sai và kiểm thử rỗng, một phần tử, toàn bằng nhau hoặc toàn âm."
  },
  {
    "id": "efficiency",
    "title": "Algorithm Efficiency",
    "short": "Algorithm Efficiency",
    "description": "So sánh số thao tác, nhận biết O(n), O(n²), Dictionary và cách xử lý hiệu quả hơn."
  },
  {
    "id": "mixed",
    "title": "Mixed Problem Solving",
    "short": "Mixed Problem Solving",
    "description": "Kết hợp nhiều kỹ thuật để giải bài toán dữ liệu và thuật toán."
  }
]

export const pythonThinkingLessons: Lesson[] = data
