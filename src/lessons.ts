export type TestCase = {
  expression: string
  expected: unknown
  label: string
}

export type Lesson = {
  id: string
  track: string
  number: string
  title: string
  unit: string
  duration: string
  concept: string
  prompt: string
  instruction: string
  hint: string
  answer: string
  starter: string
  tests: TestCase[]
  columns: string[]
  rows: string[][]
  goal: string
  packages?: string[]
  expectedChart?: string
  datasetUrl?: string
  plotting?: boolean
  difficulty?: string
  constraints?: string[]
  explanation?: string
  complexity?: string
}

export const tracks = [
  {
    "id": "print-variables",
    "title": "Print & Variables",
    "short": "Print & Variables",
    "description": "Print, biến, gán giá trị, đặt tên biến."
  },
  {
    "id": "types",
    "title": "Data Types & Type Conversion",
    "short": "Data Types & Type Conversion",
    "description": "Int, Float, String, Boolean, ép kiểu."
  },
  {
    "id": "operators",
    "title": "Operators",
    "short": "Operators",
    "description": "Toán tử số học, so sánh, logic, phép gán."
  },
  {
    "id": "input-output",
    "title": "Input & Output",
    "short": "Input & Output",
    "description": "Input, Output, f-string, format."
  },
  {
    "id": "strings",
    "title": "String Manipulation",
    "short": "String Manipulation",
    "description": "Index, Slicing, Split, Join, Replace, Strip, Find."
  },
  {
    "id": "conditions",
    "title": "Conditional Statements",
    "short": "Conditional Statements",
    "description": "If, Elif, Else, Nested If."
  },
  {
    "id": "lists",
    "title": "List",
    "short": "List",
    "description": "Index, Slicing, Append, Remove, Sort, Nested List."
  },
  {
    "id": "tuple-set",
    "title": "Tuple & Set",
    "short": "Tuple & Set",
    "description": "Tuple, Set, Union, Intersection, Difference."
  },
  {
    "id": "dicts",
    "title": "Dictionary",
    "short": "Dictionary",
    "description": "Keys, Values, Items, Get, Update, Nested Dict."
  },
  {
    "id": "loops",
    "title": "Loops",
    "short": "Loops",
    "description": "For, While, Range, Break, Continue, Enumerate, Zip."
  },
  {
    "id": "builtins",
    "title": "Built-in Functions",
    "short": "Built-in Functions",
    "description": "Len, Sum, Min, Max, Sorted, Any, All."
  },
  {
    "id": "functions",
    "title": "Functions",
    "short": "Functions",
    "description": "Def, Return, Parameters, Default Arguments."
  },
  {
    "id": "comprehensions",
    "title": "Comprehensions",
    "short": "Comprehensions",
    "description": "List, Dictionary, Set Comprehension cơ bản."
  },
  {
    "id": "errors",
    "title": "Error Handling & Debugging",
    "short": "Error Handling & Debugging",
    "description": "Try/Except, ValueError, TypeError, sửa code."
  },
  {
    "id": "modules-files",
    "title": "Modules, Date & File Handling",
    "short": "Modules, Date & File Handling",
    "description": "Import, Datetime, TXT, CSV, JSON."
  },
  {
    "id": "mixed",
    "title": "Mixed Python Practice",
    "short": "Mixed Python Practice",
    "description": "Bài tập kết hợp nhiều kỹ năng."
  }
]

export const lessons: Lesson[] = [
  {
    "id": "py-basic-print-variables-01",
    "track": "print-variables",
    "number": "001",
    "title": "In lời chào",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Gán chuỗi \"Xin chào, Python!\" vào result rồi in result.",
    "prompt": "In lời chào",
    "instruction": "Gán chuỗi \"Xin chào, Python!\" vào result rồi in result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán chuỗi \"Xin chào, Python!\" vào result rồi in result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = \"Xin chào, Python!\"\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Xin chào, Python!",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Xin chào, Python!\""
      ]
    ],
    "goal": "Thực hành in lời chào.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-02",
    "track": "print-variables",
    "number": "002",
    "title": "Biến tên người học",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Gán tên An vào biến student_name rồi gán nó vào result.",
    "prompt": "Biến tên người học",
    "instruction": "Gán tên An vào biến student_name rồi gán nó vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán tên An vào biến student_name rồi gán nó vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "student_name = \"An\"\n\nresult = student_name\nprint(result)",
    "starter": "student_name = \"An\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "An",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"An\""
      ]
    ],
    "goal": "Thực hành biến tên người học.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-03",
    "track": "print-variables",
    "number": "003",
    "title": "Gán số nguyên",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Gán số 18 vào biến age rồi gán age vào result.",
    "prompt": "Gán số nguyên",
    "instruction": "Gán số 18 vào biến age rồi gán age vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán số 18 vào biến age rồi gán age vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "age = 18\n\nresult = age\nprint(result)",
    "starter": "age = 18\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 18,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "18"
      ]
    ],
    "goal": "Thực hành gán số nguyên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-04",
    "track": "print-variables",
    "number": "004",
    "title": "Gán số thập phân",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Gán giá 19.5 vào biến price rồi gán price vào result.",
    "prompt": "Gán số thập phân",
    "instruction": "Gán giá 19.5 vào biến price rồi gán price vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán giá 19.5 vào biến price rồi gán price vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "price = 19.5\n\nresult = price\nprint(result)",
    "starter": "price = 19.5\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 19.5,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "19.5"
      ]
    ],
    "goal": "Thực hành gán số thập phân.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-05",
    "track": "print-variables",
    "number": "005",
    "title": "Đặt tên snake_case",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Tạo biến total_score bằng 85 và gán vào result.",
    "prompt": "Đặt tên snake_case",
    "instruction": "Tạo biến total_score bằng 85 và gán vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo biến total_score bằng 85 và gán vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "total_score = 85\n\nresult = total_score\nprint(result)",
    "starter": "total_score = 85\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 85,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "85"
      ]
    ],
    "goal": "Thực hành đặt tên snake_case.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-06",
    "track": "print-variables",
    "number": "006",
    "title": "Cập nhật biến",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Tăng score thêm 5 rồi lưu vào result.",
    "prompt": "Cập nhật biến",
    "instruction": "Tăng score thêm 5 rồi lưu vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tăng score thêm 5 rồi lưu vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "score = 10\n\nresult = score + 5\nprint(result)",
    "starter": "score = 10\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 15,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "15"
      ]
    ],
    "goal": "Thực hành cập nhật biến.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-07",
    "track": "print-variables",
    "number": "007",
    "title": "Hoán đổi hai biến",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Hoán đổi a, b rồi gán [a, b] vào result.",
    "prompt": "Hoán đổi hai biến",
    "instruction": "Hoán đổi a, b rồi gán [a, b] vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Hoán đổi a, b rồi gán [a, b] vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 3\nb = 8\n\na, b = b, a\nresult = [a, b]\nprint(result)",
    "starter": "a = 3\nb = 8\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          8,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[8, 3]"
      ]
    ],
    "goal": "Thực hành hoán đổi hai biến.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-print-variables-08",
    "track": "print-variables",
    "number": "008",
    "title": "Gán nhiều biến",
    "unit": "Print & Variables",
    "duration": "8 phút",
    "concept": "Print, biến, gán giá trị, đặt tên biến. Gán x, y, z lần lượt 1, 2, 3; lưu tổng vào result.",
    "prompt": "Gán nhiều biến",
    "instruction": "Gán x, y, z lần lượt 1, 2, 3; lưu tổng vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán x, y, z lần lượt 1, 2, 3; lưu tổng vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "x, y, z = 1, 2, 3\n\nresult = x + y + z\nprint(result)",
    "starter": "x, y, z = 1, 2, 3\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 6,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "6"
      ]
    ],
    "goal": "Thực hành gán nhiều biến.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-01",
    "track": "types",
    "number": "009",
    "title": "Chuỗi thành số nguyên",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Chuyển text thành int, lưu vào result.",
    "prompt": "Chuỗi thành số nguyên",
    "instruction": "Chuyển text thành int, lưu vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển text thành int, lưu vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"42\"\n\nresult = int(text)\nprint(result)",
    "starter": "text = \"42\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 42,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "42"
      ]
    ],
    "goal": "Thực hành chuỗi thành số nguyên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-02",
    "track": "types",
    "number": "010",
    "title": "Chuỗi thành số thực",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Chuyển text thành float.",
    "prompt": "Chuỗi thành số thực",
    "instruction": "Chuyển text thành float. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển text thành float. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"3.75\"\n\nresult = float(text)\nprint(result)",
    "starter": "text = \"3.75\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3.75,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3.75"
      ]
    ],
    "goal": "Thực hành chuỗi thành số thực.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-03",
    "track": "types",
    "number": "011",
    "title": "Số thành chuỗi",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Chuyển number thành str.",
    "prompt": "Số thành chuỗi",
    "instruction": "Chuyển number thành str. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển number thành str. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "number = 2026\n\nresult = str(number)\nprint(result)",
    "starter": "number = 2026\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "2026",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"2026\""
      ]
    ],
    "goal": "Thực hành số thành chuỗi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-04",
    "track": "types",
    "number": "012",
    "title": "Số thực thành số nguyên",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Dùng int bỏ phần thập phân của value.",
    "prompt": "Số thực thành số nguyên",
    "instruction": "Dùng int bỏ phần thập phân của value. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng int bỏ phần thập phân của value. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "value = 8.9\n\nresult = int(value)\nprint(result)",
    "starter": "value = 8.9\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 8,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "8"
      ]
    ],
    "goal": "Thực hành số thực thành số nguyên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-05",
    "track": "types",
    "number": "013",
    "title": "Boolean từ số",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Chuyển 0 thành boolean.",
    "prompt": "Boolean từ số",
    "instruction": "Chuyển 0 thành boolean. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển 0 thành boolean. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = bool(0)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": false,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "false"
      ]
    ],
    "goal": "Thực hành boolean từ số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-06",
    "track": "types",
    "number": "014",
    "title": "Boolean từ chuỗi",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Chuyển chuỗi không rỗng thành boolean.",
    "prompt": "Boolean từ chuỗi",
    "instruction": "Chuyển chuỗi không rỗng thành boolean. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển chuỗi không rỗng thành boolean. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = bool(\"Python\")\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành boolean từ chuỗi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-07",
    "track": "types",
    "number": "015",
    "title": "Tên kiểu dữ liệu",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Lưu tên kiểu dữ liệu của value vào result.",
    "prompt": "Tên kiểu dữ liệu",
    "instruction": "Lưu tên kiểu dữ liệu của value vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lưu tên kiểu dữ liệu của value vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "value = 2.5\n\nresult = type(value).__name__\nprint(result)",
    "starter": "value = 2.5\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "float",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"float\""
      ]
    ],
    "goal": "Thực hành tên kiểu dữ liệu.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-types-08",
    "track": "types",
    "number": "016",
    "title": "Cộng sau ép kiểu",
    "unit": "Data Types & Type Conversion",
    "duration": "8 phút",
    "concept": "Int, Float, String, Boolean, ép kiểu. Ép a, b thành số nguyên rồi cộng.",
    "prompt": "Cộng sau ép kiểu",
    "instruction": "Ép a, b thành số nguyên rồi cộng. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Ép a, b thành số nguyên rồi cộng. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = \"12\"\nb = \"8\"\n\nresult = int(a) + int(b)\nprint(result)",
    "starter": "a = \"12\"\nb = \"8\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 20,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "20"
      ]
    ],
    "goal": "Thực hành cộng sau ép kiểu.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-01",
    "track": "operators",
    "number": "017",
    "title": "Cộng hai số",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a + b.",
    "prompt": "Cộng hai số",
    "instruction": "Tính a + b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a + b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 7\nb = 3\n\nresult = a + b\nprint(result)",
    "starter": "a = 7\nb = 3\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 10,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "10"
      ]
    ],
    "goal": "Thực hành cộng hai số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-02",
    "track": "operators",
    "number": "018",
    "title": "Trừ hai số",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a - b.",
    "prompt": "Trừ hai số",
    "instruction": "Tính a - b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a - b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 7\nb = 3\n\nresult = a - b\nprint(result)",
    "starter": "a = 7\nb = 3\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4"
      ]
    ],
    "goal": "Thực hành trừ hai số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-03",
    "track": "operators",
    "number": "019",
    "title": "Nhân hai số",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a * b.",
    "prompt": "Nhân hai số",
    "instruction": "Tính a * b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a * b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 7\nb = 3\n\nresult = a * b\nprint(result)",
    "starter": "a = 7\nb = 3\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 21,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "21"
      ]
    ],
    "goal": "Thực hành nhân hai số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-04",
    "track": "operators",
    "number": "020",
    "title": "Chia số thực",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a / b.",
    "prompt": "Chia số thực",
    "instruction": "Tính a / b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a / b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 9\nb = 2\n\nresult = a / b\nprint(result)",
    "starter": "a = 9\nb = 2\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4.5,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4.5"
      ]
    ],
    "goal": "Thực hành chia số thực.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-05",
    "track": "operators",
    "number": "021",
    "title": "Chia lấy nguyên",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a // b.",
    "prompt": "Chia lấy nguyên",
    "instruction": "Tính a // b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a // b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 9\nb = 2\n\nresult = a // b\nprint(result)",
    "starter": "a = 9\nb = 2\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4"
      ]
    ],
    "goal": "Thực hành chia lấy nguyên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-06",
    "track": "operators",
    "number": "022",
    "title": "Chia lấy dư",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính a % b.",
    "prompt": "Chia lấy dư",
    "instruction": "Tính a % b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính a % b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 9\nb = 2\n\nresult = a % b\nprint(result)",
    "starter": "a = 9\nb = 2\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 1,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "1"
      ]
    ],
    "goal": "Thực hành chia lấy dư.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-07",
    "track": "operators",
    "number": "023",
    "title": "Lũy thừa",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Tính 2 mũ 5.",
    "prompt": "Lũy thừa",
    "instruction": "Tính 2 mũ 5. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính 2 mũ 5. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = 2 ** 5\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 32,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "32"
      ]
    ],
    "goal": "Thực hành lũy thừa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-08",
    "track": "operators",
    "number": "024",
    "title": "So sánh",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Kiểm tra a lớn hơn hoặc bằng b.",
    "prompt": "So sánh",
    "instruction": "Kiểm tra a lớn hơn hoặc bằng b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra a lớn hơn hoặc bằng b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 8\nb = 8\n\nresult = a >= b\nprint(result)",
    "starter": "a = 8\nb = 8\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành so sánh.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-09",
    "track": "operators",
    "number": "025",
    "title": "Logic and, or, not",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Kiểm tra age >= 18 và (có vé hoặc là VIP), đồng thời không bị khóa.",
    "prompt": "Logic and, or, not",
    "instruction": "Kiểm tra age >= 18 và (có vé hoặc là VIP), đồng thời không bị khóa. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra age >= 18 và (có vé hoặc là VIP), đồng thời không bị khóa. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "age = 20\nhas_ticket = False\nvip = True\nblocked = False\n\nresult = age >= 18 and (has_ticket or vip) and not blocked\nprint(result)",
    "starter": "age = 20\nhas_ticket = False\nvip = True\nblocked = False\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành logic and, or, not.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-operators-10",
    "track": "operators",
    "number": "026",
    "title": "Phép gán rút gọn",
    "unit": "Operators",
    "duration": "8 phút",
    "concept": "Toán tử số học, so sánh, logic, phép gán. Dùng += tăng total thêm 7 rồi lưu vào result.",
    "prompt": "Phép gán rút gọn",
    "instruction": "Dùng += tăng total thêm 7 rồi lưu vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng += tăng total thêm 7 rồi lưu vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "total = 10\n\ntotal += 7\nresult = total\nprint(result)",
    "starter": "total = 10\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 17,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "17"
      ]
    ],
    "goal": "Thực hành phép gán rút gọn.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-01",
    "track": "input-output",
    "number": "027",
    "title": "Ghép lời chào",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Dùng f-string tạo \"Xin chào, An!\". input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Ghép lời chào",
    "instruction": "Dùng f-string tạo \"Xin chào, An!\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng f-string tạo \"Xin chào, An!\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "name = \"An\"\n\nresult = f\"Xin chào, {name}!\"\nprint(result)",
    "starter": "name = \"An\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Xin chào, An!",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Xin chào, An!\""
      ]
    ],
    "goal": "Thực hành ghép lời chào.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-02",
    "track": "input-output",
    "number": "028",
    "title": "Hiển thị tuổi",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Tạo chuỗi \"An: 18 tuổi\" bằng f-string. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Hiển thị tuổi",
    "instruction": "Tạo chuỗi \"An: 18 tuổi\" bằng f-string. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo chuỗi \"An: 18 tuổi\" bằng f-string. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "name = \"An\"\nage = 18\n\nresult = f\"{name}: {age} tuổi\"\nprint(result)",
    "starter": "name = \"An\"\nage = 18\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "An: 18 tuổi",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"An: 18 tuổi\""
      ]
    ],
    "goal": "Thực hành hiển thị tuổi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-03",
    "track": "input-output",
    "number": "029",
    "title": "Hai chữ số thập phân",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Định dạng price có 2 chữ số thập phân. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Hai chữ số thập phân",
    "instruction": "Định dạng price có 2 chữ số thập phân. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Định dạng price có 2 chữ số thập phân. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "price = 3.5\n\nresult = f\"{price:.2f}\"\nprint(result)",
    "starter": "price = 3.5\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "3.50",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"3.50\""
      ]
    ],
    "goal": "Thực hành hai chữ số thập phân.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-04",
    "track": "input-output",
    "number": "030",
    "title": "Dùng format",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Dùng str.format tạo \"Tổng: 12\". input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Dùng format",
    "instruction": "Dùng str.format tạo \"Tổng: 12\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng str.format tạo \"Tổng: 12\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "total = 12\n\nresult = \"Tổng: {}\".format(total)\nprint(result)",
    "starter": "total = 12\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Tổng: 12",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Tổng: 12\""
      ]
    ],
    "goal": "Thực hành dùng format.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-05",
    "track": "input-output",
    "number": "031",
    "title": "Nhập tên",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Gọi input(\"Tên: \"), bỏ khoảng trắng hai đầu và lưu vào result. input được giả lập để chạy trong trình duyệt. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Nhập tên",
    "instruction": "Gọi input(\"Tên: \"), bỏ khoảng trắng hai đầu và lưu vào result. input được giả lập để chạy trong trình duyệt. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gọi input(\"Tên: \"), bỏ khoảng trắng hai đầu và lưu vào result. input được giả lập để chạy trong trình duyệt. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "input = lambda prompt=\"\": \"  An  \"\n\nresult = input(\"Tên: \").strip()\nprint(result)",
    "starter": "input = lambda prompt=\"\": \"  An  \"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "An",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"An\""
      ]
    ],
    "goal": "Thực hành nhập tên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-06",
    "track": "input-output",
    "number": "032",
    "title": "Nhập số",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Gọi input rồi chuyển kết quả thành int. input được giả lập. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Nhập số",
    "instruction": "Gọi input rồi chuyển kết quả thành int. input được giả lập. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gọi input rồi chuyển kết quả thành int. input được giả lập. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "input = lambda prompt=\"\": \"25\"\n\nresult = int(input(\"Số: \"))\nprint(result)",
    "starter": "input = lambda prompt=\"\": \"25\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 25,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "25"
      ]
    ],
    "goal": "Thực hành nhập số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-07",
    "track": "input-output",
    "number": "033",
    "title": "Nhập hai số",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Gọi input, tách hai số nguyên và lưu tổng. input được giả lập. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Nhập hai số",
    "instruction": "Gọi input, tách hai số nguyên và lưu tổng. input được giả lập. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gọi input, tách hai số nguyên và lưu tổng. input được giả lập. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "input = lambda prompt=\"\": \"4 6\"\n\nresult = sum(map(int, input(\"Hai số: \").split()))\nprint(result)",
    "starter": "input = lambda prompt=\"\": \"4 6\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 10,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "10"
      ]
    ],
    "goal": "Thực hành nhập hai số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-input-output-08",
    "track": "input-output",
    "number": "034",
    "title": "Căn số với số 0",
    "unit": "Input & Output",
    "duration": "8 phút",
    "concept": "Input, Output, f-string, format. Định dạng code thành chuỗi 4 chữ số, thêm 0 bên trái. input() thực tế đọc chuỗi người dùng nhập; các bài nhập liệu dùng dữ liệu giả lập cố định để không chặn trình chạy trong trình duyệt.",
    "prompt": "Căn số với số 0",
    "instruction": "Định dạng code thành chuỗi 4 chữ số, thêm 0 bên trái. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Định dạng code thành chuỗi 4 chữ số, thêm 0 bên trái. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "code = 7\n\nresult = f\"{code:04d}\"\nprint(result)",
    "starter": "code = 7\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "0007",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"0007\""
      ]
    ],
    "goal": "Thực hành căn số với số 0.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-01",
    "track": "strings",
    "number": "035",
    "title": "Ký tự đầu",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Lấy ký tự đầu của text.",
    "prompt": "Ký tự đầu",
    "instruction": "Lấy ký tự đầu của text. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy ký tự đầu của text. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Python\"\n\nresult = text[0]\nprint(result)",
    "starter": "text = \"Python\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "P",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"P\""
      ]
    ],
    "goal": "Thực hành ký tự đầu.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-02",
    "track": "strings",
    "number": "036",
    "title": "Ký tự cuối",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Lấy ký tự cuối của text.",
    "prompt": "Ký tự cuối",
    "instruction": "Lấy ký tự cuối của text. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy ký tự cuối của text. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Python\"\n\nresult = text[-1]\nprint(result)",
    "starter": "text = \"Python\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "n",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"n\""
      ]
    ],
    "goal": "Thực hành ký tự cuối.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-03",
    "track": "strings",
    "number": "037",
    "title": "Cắt chuỗi",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Lấy 3 ký tự đầu.",
    "prompt": "Cắt chuỗi",
    "instruction": "Lấy 3 ký tự đầu. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy 3 ký tự đầu. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Python\"\n\nresult = text[:3]\nprint(result)",
    "starter": "text = \"Python\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Pyt",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Pyt\""
      ]
    ],
    "goal": "Thực hành cắt chuỗi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-04",
    "track": "strings",
    "number": "038",
    "title": "Đảo chuỗi",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Đảo ngược text.",
    "prompt": "Đảo chuỗi",
    "instruction": "Đảo ngược text. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đảo ngược text. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Python\"\n\nresult = text[::-1]\nprint(result)",
    "starter": "text = \"Python\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "nohtyP",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"nohtyP\""
      ]
    ],
    "goal": "Thực hành đảo chuỗi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-05",
    "track": "strings",
    "number": "039",
    "title": "Tách từ",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Tách text theo khoảng trắng.",
    "prompt": "Tách từ",
    "instruction": "Tách text theo khoảng trắng. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tách text theo khoảng trắng. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"hoc Python co ban\"\n\nresult = text.split()\nprint(result)",
    "starter": "text = \"hoc Python co ban\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "hoc",
          "Python",
          "co",
          "ban"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"hoc\", \"Python\", \"co\", \"ban\"]"
      ]
    ],
    "goal": "Thực hành tách từ.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-06",
    "track": "strings",
    "number": "040",
    "title": "Tách theo dấu phẩy",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Tách text theo dấu phẩy.",
    "prompt": "Tách theo dấu phẩy",
    "instruction": "Tách text theo dấu phẩy. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tách text theo dấu phẩy. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"An,Binh,Chi\"\n\nresult = text.split(\",\")\nprint(result)",
    "starter": "text = \"An,Binh,Chi\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "An",
          "Binh",
          "Chi"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"An\", \"Binh\", \"Chi\"]"
      ]
    ],
    "goal": "Thực hành tách theo dấu phẩy.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-07",
    "track": "strings",
    "number": "041",
    "title": "Nối chuỗi",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Nối words bằng dấu gạch ngang.",
    "prompt": "Nối chuỗi",
    "instruction": "Nối words bằng dấu gạch ngang. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Nối words bằng dấu gạch ngang. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "words = [\"hoc\", \"Python\"]\n\nresult = \"-\".join(words)\nprint(result)",
    "starter": "words = [\"hoc\", \"Python\"]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "hoc-Python",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"hoc-Python\""
      ]
    ],
    "goal": "Thực hành nối chuỗi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-08",
    "track": "strings",
    "number": "042",
    "title": "Thay thế",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Thay Java bằng Python.",
    "prompt": "Thay thế",
    "instruction": "Thay Java bằng Python. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thay Java bằng Python. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Hoc Java\"\n\nresult = text.replace(\"Java\", \"Python\")\nprint(result)",
    "starter": "text = \"Hoc Java\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Hoc Python",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Hoc Python\""
      ]
    ],
    "goal": "Thực hành thay thế.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-09",
    "track": "strings",
    "number": "043",
    "title": "Xóa khoảng trắng",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Bỏ khoảng trắng hai đầu.",
    "prompt": "Xóa khoảng trắng",
    "instruction": "Bỏ khoảng trắng hai đầu. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Bỏ khoảng trắng hai đầu. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"  Python  \"\n\nresult = text.strip()\nprint(result)",
    "starter": "text = \"  Python  \"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Python",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Python\""
      ]
    ],
    "goal": "Thực hành xóa khoảng trắng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-10",
    "track": "strings",
    "number": "044",
    "title": "Tìm vị trí",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Tìm vị trí xuất hiện đầu tiên của \"on\".",
    "prompt": "Tìm vị trí",
    "instruction": "Tìm vị trí xuất hiện đầu tiên của \"on\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tìm vị trí xuất hiện đầu tiên của \"on\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"Python\"\n\nresult = text.find(\"on\")\nprint(result)",
    "starter": "text = \"Python\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4"
      ]
    ],
    "goal": "Thực hành tìm vị trí.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-11",
    "track": "strings",
    "number": "045",
    "title": "Chữ thường",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Chuyển text thành chữ thường.",
    "prompt": "Chữ thường",
    "instruction": "Chuyển text thành chữ thường. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển text thành chữ thường. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"PYTHON\"\n\nresult = text.lower()\nprint(result)",
    "starter": "text = \"PYTHON\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "python",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"python\""
      ]
    ],
    "goal": "Thực hành chữ thường.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-strings-12",
    "track": "strings",
    "number": "046",
    "title": "Đếm chuỗi con",
    "unit": "String Manipulation",
    "duration": "8 phút",
    "concept": "Index, Slicing, Split, Join, Replace, Strip, Find. Đếm số lần \"an\" xuất hiện.",
    "prompt": "Đếm chuỗi con",
    "instruction": "Đếm số lần \"an\" xuất hiện. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đếm số lần \"an\" xuất hiện. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"banana\"\n\nresult = text.count(\"an\")\nprint(result)",
    "starter": "text = \"banana\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 2,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "2"
      ]
    ],
    "goal": "Thực hành đếm chuỗi con.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-01",
    "track": "conditions",
    "number": "047",
    "title": "Chẵn hay lẻ",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Gán \"chẵn\" nếu n chẵn, ngược lại \"lẻ\".",
    "prompt": "Chẵn hay lẻ",
    "instruction": "Gán \"chẵn\" nếu n chẵn, ngược lại \"lẻ\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán \"chẵn\" nếu n chẵn, ngược lại \"lẻ\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "n = 7\n\nif n % 2 == 0:\n    result = \"chẵn\"\nelse:\n    result = \"lẻ\"\nprint(result)",
    "starter": "n = 7\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "lẻ",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"lẻ\""
      ]
    ],
    "goal": "Thực hành chẵn hay lẻ.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-02",
    "track": "conditions",
    "number": "048",
    "title": "Âm, dương hoặc không",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Phân loại n thành \"âm\", \"dương\" hoặc \"không\".",
    "prompt": "Âm, dương hoặc không",
    "instruction": "Phân loại n thành \"âm\", \"dương\" hoặc \"không\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Phân loại n thành \"âm\", \"dương\" hoặc \"không\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "n = 0\n\nif n > 0:\n    result = \"dương\"\nelif n < 0:\n    result = \"âm\"\nelse:\n    result = \"không\"\nprint(result)",
    "starter": "n = 0\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "không",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"không\""
      ]
    ],
    "goal": "Thực hành âm, dương hoặc không.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-03",
    "track": "conditions",
    "number": "049",
    "title": "Đủ tuổi",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Gán \"đủ tuổi\" nếu age >= 18, ngược lại \"chưa đủ\".",
    "prompt": "Đủ tuổi",
    "instruction": "Gán \"đủ tuổi\" nếu age >= 18, ngược lại \"chưa đủ\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán \"đủ tuổi\" nếu age >= 18, ngược lại \"chưa đủ\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "age = 17\n\nif age >= 18:\n    result = \"đủ tuổi\"\nelse:\n    result = \"chưa đủ\"\nprint(result)",
    "starter": "age = 17\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "chưa đủ",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"chưa đủ\""
      ]
    ],
    "goal": "Thực hành đủ tuổi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-04",
    "track": "conditions",
    "number": "050",
    "title": "Xếp loại điểm",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Điểm >= 8 là \"giỏi\", >= 5 là \"đạt\", còn lại \"chưa đạt\".",
    "prompt": "Xếp loại điểm",
    "instruction": "Điểm >= 8 là \"giỏi\", >= 5 là \"đạt\", còn lại \"chưa đạt\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Điểm >= 8 là \"giỏi\", >= 5 là \"đạt\", còn lại \"chưa đạt\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "score = 6\n\nif score >= 8:\n    result = \"giỏi\"\nelif score >= 5:\n    result = \"đạt\"\nelse:\n    result = \"chưa đạt\"\nprint(result)",
    "starter": "score = 6\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "đạt",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"đạt\""
      ]
    ],
    "goal": "Thực hành xếp loại điểm.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-05",
    "track": "conditions",
    "number": "051",
    "title": "Số lớn hơn",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Dùng biểu thức điều kiện chọn số lớn hơn trong a, b.",
    "prompt": "Số lớn hơn",
    "instruction": "Dùng biểu thức điều kiện chọn số lớn hơn trong a, b. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng biểu thức điều kiện chọn số lớn hơn trong a, b. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 3\nb = 9\n\nresult = a if a > b else b\nprint(result)",
    "starter": "a = 3\nb = 9\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 9,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "9"
      ]
    ],
    "goal": "Thực hành số lớn hơn.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-06",
    "track": "conditions",
    "number": "052",
    "title": "Chuỗi rỗng",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Gán \"rỗng\" nếu text rỗng, ngược lại \"có dữ liệu\".",
    "prompt": "Chuỗi rỗng",
    "instruction": "Gán \"rỗng\" nếu text rỗng, ngược lại \"có dữ liệu\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Gán \"rỗng\" nếu text rỗng, ngược lại \"có dữ liệu\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"\"\n\nif not text:\n    result = \"rỗng\"\nelse:\n    result = \"có dữ liệu\"\nprint(result)",
    "starter": "text = \"\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "rỗng",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"rỗng\""
      ]
    ],
    "goal": "Thực hành chuỗi rỗng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-07",
    "track": "conditions",
    "number": "053",
    "title": "If lồng nhau",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Nếu đăng nhập, trả \"admin\" cho role admin, còn lại \"thành viên\"; chưa đăng nhập trả \"khách\".",
    "prompt": "If lồng nhau",
    "instruction": "Nếu đăng nhập, trả \"admin\" cho role admin, còn lại \"thành viên\"; chưa đăng nhập trả \"khách\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Nếu đăng nhập, trả \"admin\" cho role admin, còn lại \"thành viên\"; chưa đăng nhập trả \"khách\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "logged_in = True\nrole = \"admin\"\n\nif logged_in:\n    if role == \"admin\":\n        result = \"admin\"\n    else:\n        result = \"thành viên\"\nelse:\n    result = \"khách\"\nprint(result)",
    "starter": "logged_in = True\nrole = \"admin\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "admin",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"admin\""
      ]
    ],
    "goal": "Thực hành if lồng nhau.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-08",
    "track": "conditions",
    "number": "054",
    "title": "Trong khoảng",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Kiểm tra n thuộc đoạn [1, 10].",
    "prompt": "Trong khoảng",
    "instruction": "Kiểm tra n thuộc đoạn [1, 10]. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra n thuộc đoạn [1, 10]. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "n = 10\n\nresult = 1 <= n <= 10\nprint(result)",
    "starter": "n = 10\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành trong khoảng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-09",
    "track": "conditions",
    "number": "055",
    "title": "Giảm giá",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Nếu total >= 100, giảm 10%; lưu số tiền còn lại, ngược lại giữ total.",
    "prompt": "Giảm giá",
    "instruction": "Nếu total >= 100, giảm 10%; lưu số tiền còn lại, ngược lại giữ total. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Nếu total >= 100, giảm 10%; lưu số tiền còn lại, ngược lại giữ total. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "total = 150\n\nif total >= 100:\n    result = total * 0.9\nelse:\n    result = total\nprint(result)",
    "starter": "total = 150\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 135.0,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "135.0"
      ]
    ],
    "goal": "Thực hành giảm giá.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-conditions-10",
    "track": "conditions",
    "number": "056",
    "title": "Năm nhuận",
    "unit": "Conditional Statements",
    "duration": "8 phút",
    "concept": "If, Elif, Else, Nested If. Kiểm tra năm chia hết 400 hoặc chia hết 4 nhưng không chia hết 100.",
    "prompt": "Năm nhuận",
    "instruction": "Kiểm tra năm chia hết 400 hoặc chia hết 4 nhưng không chia hết 100. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra năm chia hết 400 hoặc chia hết 4 nhưng không chia hết 100. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "year = 2024\n\nif year % 400 == 0 or (year % 4 == 0 and year % 100 != 0):\n    result = True\nelse:\n    result = False\nprint(result)",
    "starter": "year = 2024\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành năm nhuận.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-01",
    "track": "lists",
    "number": "057",
    "title": "Truy cập list",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Lấy phần tử chỉ số 1.",
    "prompt": "Truy cập list",
    "instruction": "Lấy phần tử chỉ số 1. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy phần tử chỉ số 1. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [10, 20, 30]\n\nresult = items[1]\nprint(result)",
    "starter": "items = [10, 20, 30]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 20,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "20"
      ]
    ],
    "goal": "Thực hành truy cập list.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-02",
    "track": "lists",
    "number": "058",
    "title": "Cắt list",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Lấy 2 phần tử đầu.",
    "prompt": "Cắt list",
    "instruction": "Lấy 2 phần tử đầu. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy 2 phần tử đầu. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3, 4]\n\nresult = items[:2]\nprint(result)",
    "starter": "items = [1, 2, 3, 4]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2]"
      ]
    ],
    "goal": "Thực hành cắt list.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-03",
    "track": "lists",
    "number": "059",
    "title": "Append",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Thêm 4 vào cuối items, lưu items vào result.",
    "prompt": "Append",
    "instruction": "Thêm 4 vào cuối items, lưu items vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thêm 4 vào cuối items, lưu items vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3]\n\nitems.append(4)\nresult = items\nprint(result)",
    "starter": "items = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3,
          4
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3, 4]"
      ]
    ],
    "goal": "Thực hành append.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-04",
    "track": "lists",
    "number": "060",
    "title": "Extend",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Nối [3, 4] vào items.",
    "prompt": "Extend",
    "instruction": "Nối [3, 4] vào items. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Nối [3, 4] vào items. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2]\n\nitems.extend([3, 4])\nresult = items\nprint(result)",
    "starter": "items = [1, 2]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3,
          4
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3, 4]"
      ]
    ],
    "goal": "Thực hành extend.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-05",
    "track": "lists",
    "number": "061",
    "title": "Insert",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Chèn 2 vào vị trí 1.",
    "prompt": "Insert",
    "instruction": "Chèn 2 vào vị trí 1. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chèn 2 vào vị trí 1. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 3]\n\nitems.insert(1, 2)\nresult = items\nprint(result)",
    "starter": "items = [1, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành insert.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-06",
    "track": "lists",
    "number": "062",
    "title": "Remove",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Xóa lần xuất hiện đầu tiên của 2.",
    "prompt": "Remove",
    "instruction": "Xóa lần xuất hiện đầu tiên của 2. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Xóa lần xuất hiện đầu tiên của 2. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 2, 3]\n\nitems.remove(2)\nresult = items\nprint(result)",
    "starter": "items = [1, 2, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành remove.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-07",
    "track": "lists",
    "number": "063",
    "title": "Pop",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Lấy và xóa phần tử cuối; lưu phần tử đó vào result.",
    "prompt": "Pop",
    "instruction": "Lấy và xóa phần tử cuối; lưu phần tử đó vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy và xóa phần tử cuối; lưu phần tử đó vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3]\n\nresult = items.pop()\nprint(result)",
    "starter": "items = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3"
      ]
    ],
    "goal": "Thực hành pop.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-08",
    "track": "lists",
    "number": "064",
    "title": "Sort tăng dần",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Sắp xếp items tăng dần.",
    "prompt": "Sort tăng dần",
    "instruction": "Sắp xếp items tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Sắp xếp items tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [3, 1, 2]\n\nitems.sort()\nresult = items\nprint(result)",
    "starter": "items = [3, 1, 2]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành sort tăng dần.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-09",
    "track": "lists",
    "number": "065",
    "title": "Sort giảm dần",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Sắp xếp items giảm dần.",
    "prompt": "Sort giảm dần",
    "instruction": "Sắp xếp items giảm dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Sắp xếp items giảm dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [3, 1, 2]\n\nitems.sort(reverse=True)\nresult = items\nprint(result)",
    "starter": "items = [3, 1, 2]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          3,
          2,
          1
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[3, 2, 1]"
      ]
    ],
    "goal": "Thực hành sort giảm dần.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-10",
    "track": "lists",
    "number": "066",
    "title": "List lồng nhau",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Lấy số 4 trong matrix.",
    "prompt": "List lồng nhau",
    "instruction": "Lấy số 4 trong matrix. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy số 4 trong matrix. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "matrix = [[1, 2], [3, 4]]\n\nresult = matrix[1][1]\nprint(result)",
    "starter": "matrix = [[1, 2], [3, 4]]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4"
      ]
    ],
    "goal": "Thực hành list lồng nhau.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-11",
    "track": "lists",
    "number": "067",
    "title": "Cập nhật phần tử",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Đổi phần tử đầu thành 9.",
    "prompt": "Cập nhật phần tử",
    "instruction": "Đổi phần tử đầu thành 9. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đổi phần tử đầu thành 9. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3]\n\nitems[0] = 9\nresult = items\nprint(result)",
    "starter": "items = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          9,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[9, 2, 3]"
      ]
    ],
    "goal": "Thực hành cập nhật phần tử.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-lists-12",
    "track": "lists",
    "number": "068",
    "title": "Sao chép list",
    "unit": "List",
    "duration": "8 phút",
    "concept": "Index, Slicing, Append, Remove, Sort, Nested List. Tạo bản sao độc lập của items vào result.",
    "prompt": "Sao chép list",
    "instruction": "Tạo bản sao độc lập của items vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo bản sao độc lập của items vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3]\n\nresult = items.copy()\nprint(result)",
    "starter": "items = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành sao chép list.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-01",
    "track": "tuple-set",
    "number": "069",
    "title": "Truy cập tuple",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Lấy phần tử thứ hai.",
    "prompt": "Truy cập tuple",
    "instruction": "Lấy phần tử thứ hai. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy phần tử thứ hai. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "point = (3, 7)\n\nresult = point[1]\nprint(result)",
    "starter": "point = (3, 7)\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 7,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "7"
      ]
    ],
    "goal": "Thực hành truy cập tuple.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-02",
    "track": "tuple-set",
    "number": "070",
    "title": "Giải nén tuple",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Giải nén point thành x, y rồi tính tổng.",
    "prompt": "Giải nén tuple",
    "instruction": "Giải nén point thành x, y rồi tính tổng. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Giải nén point thành x, y rồi tính tổng. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "point = (3, 7)\n\nx, y = point\nresult = x + y\nprint(result)",
    "starter": "point = (3, 7)\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 10,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "10"
      ]
    ],
    "goal": "Thực hành giải nén tuple.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-03",
    "track": "tuple-set",
    "number": "071",
    "title": "Tuple một phần tử",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Tạo tuple chứa số 5, chuyển thành list để hiển thị.",
    "prompt": "Tuple một phần tử",
    "instruction": "Tạo tuple chứa số 5, chuyển thành list để hiển thị. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo tuple chứa số 5, chuyển thành list để hiển thị. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = list((5,))\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          5
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[5]"
      ]
    ],
    "goal": "Thực hành tuple một phần tử.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-04",
    "track": "tuple-set",
    "number": "072",
    "title": "Loại trùng bằng set",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Loại trùng items, trả list tăng dần.",
    "prompt": "Loại trùng bằng set",
    "instruction": "Loại trùng items, trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Loại trùng items, trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [3, 1, 3, 2]\n\nresult = sorted(set(items))\nprint(result)",
    "starter": "items = [3, 1, 3, 2]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành loại trùng bằng set.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-05",
    "track": "tuple-set",
    "number": "073",
    "title": "Union",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Hợp a, b, trả list tăng dần.",
    "prompt": "Union",
    "instruction": "Hợp a, b, trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Hợp a, b, trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = {1, 2}\nb = {2, 3}\n\nresult = sorted(a | b)\nprint(result)",
    "starter": "a = {1, 2}\nb = {2, 3}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành union.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-06",
    "track": "tuple-set",
    "number": "074",
    "title": "Intersection",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Giao a, b, trả list tăng dần.",
    "prompt": "Intersection",
    "instruction": "Giao a, b, trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Giao a, b, trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = {1, 2}\nb = {2, 3}\n\nresult = sorted(a & b)\nprint(result)",
    "starter": "a = {1, 2}\nb = {2, 3}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          2
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[2]"
      ]
    ],
    "goal": "Thực hành intersection.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-07",
    "track": "tuple-set",
    "number": "075",
    "title": "Difference",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Hiệu a trừ b, trả list tăng dần.",
    "prompt": "Difference",
    "instruction": "Hiệu a trừ b, trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Hiệu a trừ b, trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = {1, 2, 3}\nb = {2}\n\nresult = sorted(a - b)\nprint(result)",
    "starter": "a = {1, 2, 3}\nb = {2}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 3]"
      ]
    ],
    "goal": "Thực hành difference.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-tuple-set-08",
    "track": "tuple-set",
    "number": "076",
    "title": "Thêm và bỏ phần tử set",
    "unit": "Tuple & Set",
    "duration": "8 phút",
    "concept": "Tuple, Set, Union, Intersection, Difference. Thêm 3, bỏ 1 rồi trả list tăng dần.",
    "prompt": "Thêm và bỏ phần tử set",
    "instruction": "Thêm 3, bỏ 1 rồi trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thêm 3, bỏ 1 rồi trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = {1, 2}\n\nitems.add(3)\nitems.discard(1)\nresult = sorted(items)\nprint(result)",
    "starter": "items = {1, 2}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[2, 3]"
      ]
    ],
    "goal": "Thực hành thêm và bỏ phần tử set.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-01",
    "track": "dicts",
    "number": "077",
    "title": "Đọc giá trị",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Lấy name của student.",
    "prompt": "Đọc giá trị",
    "instruction": "Lấy name của student. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy name của student. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "student = {\"name\": \"An\", \"age\": 18}\n\nresult = student[\"name\"]\nprint(result)",
    "starter": "student = {\"name\": \"An\", \"age\": 18}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "An",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"An\""
      ]
    ],
    "goal": "Thực hành đọc giá trị.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-02",
    "track": "dicts",
    "number": "078",
    "title": "Keys",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Lấy list khóa theo thứ tự chèn.",
    "prompt": "Keys",
    "instruction": "Lấy list khóa theo thứ tự chèn. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy list khóa theo thứ tự chèn. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"a\": 1, \"b\": 2}\n\nresult = list(data.keys())\nprint(result)",
    "starter": "data = {\"a\": 1, \"b\": 2}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "a",
          "b"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"a\", \"b\"]"
      ]
    ],
    "goal": "Thực hành keys.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-03",
    "track": "dicts",
    "number": "079",
    "title": "Values",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Lấy list giá trị theo thứ tự chèn.",
    "prompt": "Values",
    "instruction": "Lấy list giá trị theo thứ tự chèn. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy list giá trị theo thứ tự chèn. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"a\": 1, \"b\": 2}\n\nresult = list(data.values())\nprint(result)",
    "starter": "data = {\"a\": 1, \"b\": 2}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2]"
      ]
    ],
    "goal": "Thực hành values.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-04",
    "track": "dicts",
    "number": "080",
    "title": "Items",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Chuyển từng cặp khóa, giá trị thành list.",
    "prompt": "Items",
    "instruction": "Chuyển từng cặp khóa, giá trị thành list. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển từng cặp khóa, giá trị thành list. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"a\": 1, \"b\": 2}\n\nresult = [list(pair) for pair in data.items()]\nprint(result)",
    "starter": "data = {\"a\": 1, \"b\": 2}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          [
            "a",
            1
          ],
          [
            "b",
            2
          ]
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[[\"a\", 1], [\"b\", 2]]"
      ]
    ],
    "goal": "Thực hành items.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-05",
    "track": "dicts",
    "number": "081",
    "title": "Get có mặc định",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Lấy score, mặc định 0 nếu chưa có.",
    "prompt": "Get có mặc định",
    "instruction": "Lấy score, mặc định 0 nếu chưa có. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy score, mặc định 0 nếu chưa có. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"name\": \"An\"}\n\nresult = data.get(\"score\", 0)\nprint(result)",
    "starter": "data = {\"name\": \"An\"}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 0,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "0"
      ]
    ],
    "goal": "Thực hành get có mặc định.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-06",
    "track": "dicts",
    "number": "082",
    "title": "Thêm khóa",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Thêm age bằng 18.",
    "prompt": "Thêm khóa",
    "instruction": "Thêm age bằng 18. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thêm age bằng 18. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"name\": \"An\"}\n\ndata[\"age\"] = 18\nresult = data\nprint(result)",
    "starter": "data = {\"name\": \"An\"}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "name": "An",
          "age": 18
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"name\": \"An\", \"age\": 18}"
      ]
    ],
    "goal": "Thực hành thêm khóa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-07",
    "track": "dicts",
    "number": "083",
    "title": "Cập nhật khóa",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Đổi score thành 9.",
    "prompt": "Cập nhật khóa",
    "instruction": "Đổi score thành 9. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đổi score thành 9. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"score\": 5}\n\ndata[\"score\"] = 9\nresult = data\nprint(result)",
    "starter": "data = {\"score\": 5}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "score": 9
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"score\": 9}"
      ]
    ],
    "goal": "Thực hành cập nhật khóa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-08",
    "track": "dicts",
    "number": "084",
    "title": "Update",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Dùng update thêm b=2 và đổi a=3.",
    "prompt": "Update",
    "instruction": "Dùng update thêm b=2 và đổi a=3. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng update thêm b=2 và đổi a=3. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"a\": 1}\n\ndata.update({\"a\": 3, \"b\": 2})\nresult = data\nprint(result)",
    "starter": "data = {\"a\": 1}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "a": 3,
          "b": 2
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"a\": 3, \"b\": 2}"
      ]
    ],
    "goal": "Thực hành update.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-09",
    "track": "dicts",
    "number": "085",
    "title": "Pop khóa",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Xóa và trả giá trị age.",
    "prompt": "Pop khóa",
    "instruction": "Xóa và trả giá trị age. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Xóa và trả giá trị age. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"name\": \"An\", \"age\": 18}\n\nresult = data.pop(\"age\")\nprint(result)",
    "starter": "data = {\"name\": \"An\", \"age\": 18}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 18,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "18"
      ]
    ],
    "goal": "Thực hành pop khóa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-10",
    "track": "dicts",
    "number": "086",
    "title": "Dict lồng nhau",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Lấy điểm math của An.",
    "prompt": "Dict lồng nhau",
    "instruction": "Lấy điểm math của An. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy điểm math của An. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "students = {\"An\": {\"math\": 8}}\n\nresult = students[\"An\"][\"math\"]\nprint(result)",
    "starter": "students = {\"An\": {\"math\": 8}}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 8,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "8"
      ]
    ],
    "goal": "Thực hành dict lồng nhau.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-11",
    "track": "dicts",
    "number": "087",
    "title": "Kiểm tra khóa",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Kiểm tra khóa name có trong data.",
    "prompt": "Kiểm tra khóa",
    "instruction": "Kiểm tra khóa name có trong data. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra khóa name có trong data. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"name\": \"An\"}\n\nresult = \"name\" in data\nprint(result)",
    "starter": "data = {\"name\": \"An\"}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành kiểm tra khóa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-dicts-12",
    "track": "dicts",
    "number": "088",
    "title": "Setdefault",
    "unit": "Dictionary",
    "duration": "8 phút",
    "concept": "Keys, Values, Items, Get, Update, Nested Dict. Tạo khóa tags mặc định [] nếu chưa có; lưu data.",
    "prompt": "Setdefault",
    "instruction": "Tạo khóa tags mặc định [] nếu chưa có; lưu data. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo khóa tags mặc định [] nếu chưa có; lưu data. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "data = {\"name\": \"An\"}\n\ndata.setdefault(\"tags\", [])\nresult = data\nprint(result)",
    "starter": "data = {\"name\": \"An\"}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "name": "An",
          "tags": []
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"name\": \"An\", \"tags\": []}"
      ]
    ],
    "goal": "Thực hành setdefault.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-01",
    "track": "loops",
    "number": "089",
    "title": "For cộng dồn",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng for tính tổng numbers.",
    "prompt": "For cộng dồn",
    "instruction": "Dùng for tính tổng numbers. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng for tính tổng numbers. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [2, 4, 6]\n\nresult = 0\nfor n in numbers:\n    result += n\nprint(result)",
    "starter": "numbers = [2, 4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 12,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "12"
      ]
    ],
    "goal": "Thực hành for cộng dồn.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-02",
    "track": "loops",
    "number": "090",
    "title": "Range",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng for tạo list số từ 0 đến 4.",
    "prompt": "Range",
    "instruction": "Dùng for tạo list số từ 0 đến 4. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng for tạo list số từ 0 đến 4. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = []\nfor n in range(5):\n    result.append(n)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          0,
          1,
          2,
          3,
          4
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[0, 1, 2, 3, 4]"
      ]
    ],
    "goal": "Thực hành range.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-03",
    "track": "loops",
    "number": "091",
    "title": "Range có bước",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Tạo list số chẵn từ 2 đến 10 bằng range.",
    "prompt": "Range có bước",
    "instruction": "Tạo list số chẵn từ 2 đến 10 bằng range. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo list số chẵn từ 2 đến 10 bằng range. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = []\nfor n in range(2, 11, 2):\n    result.append(n)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          2,
          4,
          6,
          8,
          10
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[2, 4, 6, 8, 10]"
      ]
    ],
    "goal": "Thực hành range có bước.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-04",
    "track": "loops",
    "number": "092",
    "title": "While đếm",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng while tạo list [1, 2, 3].",
    "prompt": "While đếm",
    "instruction": "Dùng while tạo list [1, 2, 3]. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng while tạo list [1, 2, 3]. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = []\nn = 1\nwhile n <= 3:\n    result.append(n)\n    n += 1\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành while đếm.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-05",
    "track": "loops",
    "number": "093",
    "title": "Break",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Duyệt numbers; dừng khi gặp 0, lưu các số trước đó.",
    "prompt": "Break",
    "instruction": "Duyệt numbers; dừng khi gặp 0, lưu các số trước đó. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Duyệt numbers; dừng khi gặp 0, lưu các số trước đó. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [3, 2, 0, 5]\n\nresult = []\nfor n in numbers:\n    if n == 0:\n        break\n    result.append(n)\nprint(result)",
    "starter": "numbers = [3, 2, 0, 5]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          3,
          2
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[3, 2]"
      ]
    ],
    "goal": "Thực hành break.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-06",
    "track": "loops",
    "number": "094",
    "title": "Continue",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Bỏ qua số âm bằng continue, lưu các số còn lại.",
    "prompt": "Continue",
    "instruction": "Bỏ qua số âm bằng continue, lưu các số còn lại. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Bỏ qua số âm bằng continue, lưu các số còn lại. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [1, -2, 0, 3]\n\nresult = []\nfor n in numbers:\n    if n < 0:\n        continue\n    result.append(n)\nprint(result)",
    "starter": "numbers = [1, -2, 0, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          0,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 0, 3]"
      ]
    ],
    "goal": "Thực hành continue.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-07",
    "track": "loops",
    "number": "095",
    "title": "Enumerate",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng enumerate từ 1 tạo [số thứ tự, tên] cho từng người.",
    "prompt": "Enumerate",
    "instruction": "Dùng enumerate từ 1 tạo [số thứ tự, tên] cho từng người. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng enumerate từ 1 tạo [số thứ tự, tên] cho từng người. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "names = [\"An\", \"Chi\"]\n\nresult = []\nfor index, name in enumerate(names, start=1):\n    result.append([index, name])\nprint(result)",
    "starter": "names = [\"An\", \"Chi\"]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          [
            1,
            "An"
          ],
          [
            2,
            "Chi"
          ]
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[[1, \"An\"], [2, \"Chi\"]]"
      ]
    ],
    "goal": "Thực hành enumerate.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-08",
    "track": "loops",
    "number": "096",
    "title": "Zip",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng zip ghép names và scores thành dict.",
    "prompt": "Zip",
    "instruction": "Dùng zip ghép names và scores thành dict. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng zip ghép names và scores thành dict. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "names = [\"An\", \"Chi\"]\nscores = [8, 9]\n\nresult = {}\nfor name, score in zip(names, scores):\n    result[name] = score\nprint(result)",
    "starter": "names = [\"An\", \"Chi\"]\nscores = [8, 9]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "An": 8,
          "Chi": 9
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"An\": 8, \"Chi\": 9}"
      ]
    ],
    "goal": "Thực hành zip.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-09",
    "track": "loops",
    "number": "097",
    "title": "Vòng lặp lồng nhau",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Làm phẳng matrix bằng hai vòng for.",
    "prompt": "Vòng lặp lồng nhau",
    "instruction": "Làm phẳng matrix bằng hai vòng for. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Làm phẳng matrix bằng hai vòng for. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "matrix = [[1, 2], [3, 4]]\n\nresult = []\nfor row in matrix:\n    for value in row:\n        result.append(value)\nprint(result)",
    "starter": "matrix = [[1, 2], [3, 4]]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3,
          4
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3, 4]"
      ]
    ],
    "goal": "Thực hành vòng lặp lồng nhau.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-10",
    "track": "loops",
    "number": "098",
    "title": "Đếm ký tự",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Dùng for đếm chữ a trong text.",
    "prompt": "Đếm ký tự",
    "instruction": "Dùng for đếm chữ a trong text. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng for đếm chữ a trong text. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"banana\"\n\nresult = 0\nfor char in text:\n    if char == \"a\":\n        result += 1\nprint(result)",
    "starter": "text = \"banana\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3"
      ]
    ],
    "goal": "Thực hành đếm ký tự.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-11",
    "track": "loops",
    "number": "099",
    "title": "While chia đôi",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Đếm số lần chia nguyên n cho 2 đến khi n bằng 0.",
    "prompt": "While chia đôi",
    "instruction": "Đếm số lần chia nguyên n cho 2 đến khi n bằng 0. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đếm số lần chia nguyên n cho 2 đến khi n bằng 0. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "n = 8\n\nresult = 0\nwhile n > 0:\n    n //= 2\n    result += 1\nprint(result)",
    "starter": "n = 8\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "4"
      ]
    ],
    "goal": "Thực hành while chia đôi.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-loops-12",
    "track": "loops",
    "number": "100",
    "title": "For tính giai thừa",
    "unit": "Loops",
    "duration": "8 phút",
    "concept": "For, While, Range, Break, Continue, Enumerate, Zip. Tính 5! bằng vòng for.",
    "prompt": "For tính giai thừa",
    "instruction": "Tính 5! bằng vòng for. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính 5! bằng vòng for. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "result = 1\nfor n in range(1, 6):\n    result *= n\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 120,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "120"
      ]
    ],
    "goal": "Thực hành for tính giai thừa.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-01",
    "track": "builtins",
    "number": "101",
    "title": "Len",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Tính số phần tử.",
    "prompt": "Len",
    "instruction": "Tính số phần tử. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính số phần tử. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, 4, 6]\n\nresult = len(items)\nprint(result)",
    "starter": "items = [2, 4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3"
      ]
    ],
    "goal": "Thực hành len.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-02",
    "track": "builtins",
    "number": "102",
    "title": "Sum",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Tính tổng.",
    "prompt": "Sum",
    "instruction": "Tính tổng. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tính tổng. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, 4, 6]\n\nresult = sum(items)\nprint(result)",
    "starter": "items = [2, 4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 12,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "12"
      ]
    ],
    "goal": "Thực hành sum.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-03",
    "track": "builtins",
    "number": "103",
    "title": "Min",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Tìm số nhỏ nhất.",
    "prompt": "Min",
    "instruction": "Tìm số nhỏ nhất. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tìm số nhỏ nhất. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, -4, 6]\n\nresult = min(items)\nprint(result)",
    "starter": "items = [2, -4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": -4,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "-4"
      ]
    ],
    "goal": "Thực hành min.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-04",
    "track": "builtins",
    "number": "104",
    "title": "Max",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Tìm số lớn nhất.",
    "prompt": "Max",
    "instruction": "Tìm số lớn nhất. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tìm số lớn nhất. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, -4, 6]\n\nresult = max(items)\nprint(result)",
    "starter": "items = [2, -4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 6,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "6"
      ]
    ],
    "goal": "Thực hành max.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-05",
    "track": "builtins",
    "number": "105",
    "title": "Sorted",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Tạo list sắp xếp tăng dần.",
    "prompt": "Sorted",
    "instruction": "Tạo list sắp xếp tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo list sắp xếp tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [3, 1, 2]\n\nresult = sorted(items)\nprint(result)",
    "starter": "items = [3, 1, 2]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành sorted.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-06",
    "track": "builtins",
    "number": "106",
    "title": "Any",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Kiểm tra có ít nhất một số âm.",
    "prompt": "Any",
    "instruction": "Kiểm tra có ít nhất một số âm. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra có ít nhất một số âm. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, -4, 6]\n\nresult = any(n < 0 for n in items)\nprint(result)",
    "starter": "items = [2, -4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành any.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-07",
    "track": "builtins",
    "number": "107",
    "title": "All",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Kiểm tra mọi số đều dương.",
    "prompt": "All",
    "instruction": "Kiểm tra mọi số đều dương. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Kiểm tra mọi số đều dương. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [2, 4, 6]\n\nresult = all(n > 0 for n in items)\nprint(result)",
    "starter": "items = [2, 4, 6]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành all.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-builtins-08",
    "track": "builtins",
    "number": "108",
    "title": "Round và abs",
    "unit": "Built-in Functions",
    "duration": "8 phút",
    "concept": "Len, Sum, Min, Max, Sorted, Any, All. Lấy trị tuyệt đối của value rồi làm tròn 2 chữ số.",
    "prompt": "Round và abs",
    "instruction": "Lấy trị tuyệt đối của value rồi làm tròn 2 chữ số. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy trị tuyệt đối của value rồi làm tròn 2 chữ số. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "value = -3.456\n\nresult = round(abs(value), 2)\nprint(result)",
    "starter": "value = -3.456\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3.46,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3.46"
      ]
    ],
    "goal": "Thực hành round và abs.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-01",
    "track": "functions",
    "number": "109",
    "title": "Hàm lời chào",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết greet() trả \"Xin chào!\" rồi gọi hàm lưu vào result.",
    "prompt": "Hàm lời chào",
    "instruction": "Viết greet() trả \"Xin chào!\" rồi gọi hàm lưu vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết greet() trả \"Xin chào!\" rồi gọi hàm lưu vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def greet():\n    return \"Xin chào!\"\nresult = greet()\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Xin chào!",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Xin chào!\""
      ]
    ],
    "goal": "Thực hành hàm lời chào.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-02",
    "track": "functions",
    "number": "110",
    "title": "Một tham số",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết square(n) trả bình phương rồi gọi với 5.",
    "prompt": "Một tham số",
    "instruction": "Viết square(n) trả bình phương rồi gọi với 5. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết square(n) trả bình phương rồi gọi với 5. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def square(n):\n    return n * n\nresult = square(5)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 25,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "square(-3)",
        "expected": 9,
        "label": "Đầu vào bổ sung 1"
      },
      {
        "expression": "square(0)",
        "expected": 0,
        "label": "Đầu vào bổ sung 2"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "25"
      ]
    ],
    "goal": "Thực hành một tham số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-03",
    "track": "functions",
    "number": "111",
    "title": "Hai tham số",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết add(a, b), gọi với 3, 7.",
    "prompt": "Hai tham số",
    "instruction": "Viết add(a, b), gọi với 3, 7. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết add(a, b), gọi với 3, 7. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def add(a, b):\n    return a + b\nresult = add(3, 7)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 10,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "add(-2, 5)",
        "expected": 3,
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "10"
      ]
    ],
    "goal": "Thực hành hai tham số.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-04",
    "track": "functions",
    "number": "112",
    "title": "Return boolean",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết is_even(n), gọi với 8.",
    "prompt": "Return boolean",
    "instruction": "Viết is_even(n), gọi với 8. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết is_even(n), gọi với 8. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def is_even(n):\n    return n % 2 == 0\nresult = is_even(8)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": true,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "is_even(7)",
        "expected": false,
        "label": "Đầu vào bổ sung 1"
      },
      {
        "expression": "is_even(0)",
        "expected": true,
        "label": "Đầu vào bổ sung 2"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "true"
      ]
    ],
    "goal": "Thực hành return boolean.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-05",
    "track": "functions",
    "number": "113",
    "title": "Tham số mặc định",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết greet(name=\"bạn\") trả \"Chào, {name}!\", gọi không tham số.",
    "prompt": "Tham số mặc định",
    "instruction": "Viết greet(name=\"bạn\") trả \"Chào, {name}!\", gọi không tham số. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết greet(name=\"bạn\") trả \"Chào, {name}!\", gọi không tham số. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def greet(name=\"bạn\"):\n    return f\"Chào, {name}!\"\nresult = greet()\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Chào, bạn!",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Chào, bạn!\""
      ]
    ],
    "goal": "Thực hành tham số mặc định.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-06",
    "track": "functions",
    "number": "114",
    "title": "Ghi đè mặc định",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết power(n, exponent=2), gọi power(2, 3).",
    "prompt": "Ghi đè mặc định",
    "instruction": "Viết power(n, exponent=2), gọi power(2, 3). Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết power(n, exponent=2), gọi power(2, 3). Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def power(n, exponent=2):\n    return n ** exponent\nresult = power(2, 3)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 8,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "power(3)",
        "expected": 9,
        "label": "Đầu vào bổ sung 1"
      },
      {
        "expression": "power(2, 4)",
        "expected": 16,
        "label": "Đầu vào bổ sung 2"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "8"
      ]
    ],
    "goal": "Thực hành ghi đè mặc định.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-07",
    "track": "functions",
    "number": "115",
    "title": "Keyword arguments",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết describe(name, age) trả \"{name}: {age}\"; gọi bằng tham số tên với An, 18.",
    "prompt": "Keyword arguments",
    "instruction": "Viết describe(name, age) trả \"{name}: {age}\"; gọi bằng tham số tên với An, 18. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết describe(name, age) trả \"{name}: {age}\"; gọi bằng tham số tên với An, 18. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def describe(name, age):\n    return f\"{name}: {age}\"\nresult = describe(age=18, name=\"An\")\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "An: 18",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"An: 18\""
      ]
    ],
    "goal": "Thực hành keyword arguments.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-08",
    "track": "functions",
    "number": "116",
    "title": "Trả nhiều giá trị",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết bounds(values) trả min và max; chuyển kết quả của [3, 1, 8] thành list.",
    "prompt": "Trả nhiều giá trị",
    "instruction": "Viết bounds(values) trả min và max; chuyển kết quả của [3, 1, 8] thành list. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết bounds(values) trả min và max; chuyển kết quả của [3, 1, 8] thành list. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def bounds(values):\n    return min(values), max(values)\nresult = list(bounds([3, 1, 8]))\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          8
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 8]"
      ]
    ],
    "goal": "Thực hành trả nhiều giá trị.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-09",
    "track": "functions",
    "number": "117",
    "title": "Return sớm",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết safe_divide(a, b) trả None khi b=0; gọi với 5, 0.",
    "prompt": "Return sớm",
    "instruction": "Viết safe_divide(a, b) trả None khi b=0; gọi với 5, 0. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết safe_divide(a, b) trả None khi b=0; gọi với 5, 0. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def safe_divide(a, b):\n    if b == 0:\n        return None\n    return a / b\nresult = safe_divide(5, 0)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": null,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "safe_divide(6, 2)",
        "expected": 3,
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "null"
      ]
    ],
    "goal": "Thực hành return sớm.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-10",
    "track": "functions",
    "number": "118",
    "title": "Biến cục bộ",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết double(n) tạo biến local bằng n*2 và trả nó; gọi với 6.",
    "prompt": "Biến cục bộ",
    "instruction": "Viết double(n) tạo biến local bằng n*2 và trả nó; gọi với 6. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết double(n) tạo biến local bằng n*2 và trả nó; gọi với 6. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def double(n):\n    local = n * 2\n    return local\nresult = double(6)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 12,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "double(-2)",
        "expected": -4,
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "12"
      ]
    ],
    "goal": "Thực hành biến cục bộ.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-11",
    "track": "functions",
    "number": "119",
    "title": "Hàm gọi hàm",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết square(n), rồi sum_squares(a,b) dùng square; gọi với 3,4.",
    "prompt": "Hàm gọi hàm",
    "instruction": "Viết square(n), rồi sum_squares(a,b) dùng square; gọi với 3,4. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết square(n), rồi sum_squares(a,b) dùng square; gọi với 3,4. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def square(n):\n    return n * n\ndef sum_squares(a, b):\n    return square(a) + square(b)\nresult = sum_squares(3, 4)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 25,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "square(-3)",
        "expected": 9,
        "label": "Đầu vào bổ sung 1"
      },
      {
        "expression": "square(0)",
        "expected": 0,
        "label": "Đầu vào bổ sung 2"
      },
      {
        "expression": "sum_squares(0, 2)",
        "expected": 4,
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "25"
      ]
    ],
    "goal": "Thực hành hàm gọi hàm.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-functions-12",
    "track": "functions",
    "number": "120",
    "title": "Mặc định an toàn",
    "unit": "Functions",
    "duration": "8 phút",
    "concept": "Def, Return, Parameters, Default Arguments. Viết append_item(item, items=None), tạo list mới khi items là None, thêm item; gọi với 5.",
    "prompt": "Mặc định an toàn",
    "instruction": "Viết append_item(item, items=None), tạo list mới khi items là None, thêm item; gọi với 5. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết append_item(item, items=None), tạo list mới khi items là None, thêm item; gọi với 5. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "def append_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items\nresult = append_item(5)\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          5
        ],
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "append_item(7)",
        "expected": [
          7
        ],
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[5]"
      ]
    ],
    "goal": "Thực hành mặc định an toàn.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-01",
    "track": "comprehensions",
    "number": "121",
    "title": "List bình phương",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Dùng list comprehension lấy bình phương từng số.",
    "prompt": "List bình phương",
    "instruction": "Dùng list comprehension lấy bình phương từng số. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng list comprehension lấy bình phương từng số. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [1, 2, 3]\n\nresult = [n * n for n in numbers]\nprint(result)",
    "starter": "numbers = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          4,
          9
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 4, 9]"
      ]
    ],
    "goal": "Thực hành list bình phương.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-02",
    "track": "comprehensions",
    "number": "122",
    "title": "Lọc chẵn",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Dùng list comprehension lấy số chẵn.",
    "prompt": "Lọc chẵn",
    "instruction": "Dùng list comprehension lấy số chẵn. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng list comprehension lấy số chẵn. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [1, 2, 3, 4]\n\nresult = [n for n in numbers if n % 2 == 0]\nprint(result)",
    "starter": "numbers = [1, 2, 3, 4]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          2,
          4
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[2, 4]"
      ]
    ],
    "goal": "Thực hành lọc chẵn.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-03",
    "track": "comprehensions",
    "number": "123",
    "title": "Chuẩn hóa tên",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Bỏ khoảng trắng, chuyển chữ thường bằng comprehension.",
    "prompt": "Chuẩn hóa tên",
    "instruction": "Bỏ khoảng trắng, chuyển chữ thường bằng comprehension. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Bỏ khoảng trắng, chuyển chữ thường bằng comprehension. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "names = [\" An \", \"CHI\"]\n\nresult = [name.strip().lower() for name in names]\nprint(result)",
    "starter": "names = [\" An \", \"CHI\"]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "an",
          "chi"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"an\", \"chi\"]"
      ]
    ],
    "goal": "Thực hành chuẩn hóa tên.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-04",
    "track": "comprehensions",
    "number": "124",
    "title": "Comprehension điều kiện",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Thay số âm bằng 0.",
    "prompt": "Comprehension điều kiện",
    "instruction": "Thay số âm bằng 0. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thay số âm bằng 0. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [-2, 3, -1]\n\nresult = [n if n >= 0 else 0 for n in numbers]\nprint(result)",
    "starter": "numbers = [-2, 3, -1]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          0,
          3,
          0
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[0, 3, 0]"
      ]
    ],
    "goal": "Thực hành comprehension điều kiện.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-05",
    "track": "comprehensions",
    "number": "125",
    "title": "Dict bình phương",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Tạo dict số -> bình phương cho 1, 2, 3.",
    "prompt": "Dict bình phương",
    "instruction": "Tạo dict số -> bình phương cho 1, 2, 3. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Tạo dict số -> bình phương cho 1, 2, 3. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [1, 2, 3]\n\nresult = {n: n * n for n in numbers}\nprint(result)",
    "starter": "numbers = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "1": 1,
          "2": 4,
          "3": 9
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"1\": 1, \"2\": 4, \"3\": 9}"
      ]
    ],
    "goal": "Thực hành dict bình phương.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-06",
    "track": "comprehensions",
    "number": "126",
    "title": "Dict lọc giá trị",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Giữ cặp có điểm >= 5.",
    "prompt": "Dict lọc giá trị",
    "instruction": "Giữ cặp có điểm >= 5. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Giữ cặp có điểm >= 5. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "scores = {\"An\": 8, \"Binh\": 4}\n\nresult = {name: score for name, score in scores.items() if score >= 5}\nprint(result)",
    "starter": "scores = {\"An\": 8, \"Binh\": 4}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "An": 8
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"An\": 8}"
      ]
    ],
    "goal": "Thực hành dict lọc giá trị.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-07",
    "track": "comprehensions",
    "number": "127",
    "title": "Set comprehension",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Lấy độ dài khác biệt của các từ, trả list tăng dần.",
    "prompt": "Set comprehension",
    "instruction": "Lấy độ dài khác biệt của các từ, trả list tăng dần. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy độ dài khác biệt của các từ, trả list tăng dần. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "words = [\"a\", \"bb\", \"cc\", \"ddd\"]\n\nresult = sorted({len(word) for word in words})\nprint(result)",
    "starter": "words = [\"a\", \"bb\", \"cc\", \"ddd\"]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành set comprehension.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-comprehensions-08",
    "track": "comprehensions",
    "number": "128",
    "title": "Comprehension lồng",
    "unit": "Comprehensions",
    "duration": "8 phút",
    "concept": "List, Dictionary, Set Comprehension cơ bản. Làm phẳng matrix bằng list comprehension.",
    "prompt": "Comprehension lồng",
    "instruction": "Làm phẳng matrix bằng list comprehension. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Làm phẳng matrix bằng list comprehension. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "matrix = [[1, 2], [3]]\n\nresult = [n for row in matrix for n in row]\nprint(result)",
    "starter": "matrix = [[1, 2], [3]]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          1,
          2,
          3
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[1, 2, 3]"
      ]
    ],
    "goal": "Thực hành comprehension lồng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-01",
    "track": "errors",
    "number": "129",
    "title": "Bắt ValueError",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Chuyển text thành int; nếu ValueError, result là 0.",
    "prompt": "Bắt ValueError",
    "instruction": "Chuyển text thành int; nếu ValueError, result là 0. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển text thành int; nếu ValueError, result là 0. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"abc\"\n\ntry:\n    result = int(text)\nexcept ValueError:\n    result = 0\nprint(result)",
    "starter": "text = \"abc\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 0,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "0"
      ]
    ],
    "goal": "Thực hành bắt valueerror.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-02",
    "track": "errors",
    "number": "130",
    "title": "Bắt TypeError",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Thử cộng 3 với \"2\"; nếu TypeError, result là \"sai kiểu\".",
    "prompt": "Bắt TypeError",
    "instruction": "Thử cộng 3 với \"2\"; nếu TypeError, result là \"sai kiểu\". Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Thử cộng 3 với \"2\"; nếu TypeError, result là \"sai kiểu\". Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "try:\n    result = 3 + \"2\"\nexcept TypeError:\n    result = \"sai kiểu\"\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "sai kiểu",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"sai kiểu\""
      ]
    ],
    "goal": "Thực hành bắt typeerror.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-03",
    "track": "errors",
    "number": "131",
    "title": "Bắt chia cho 0",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Chia a cho b, nếu ZeroDivisionError trả None.",
    "prompt": "Bắt chia cho 0",
    "instruction": "Chia a cho b, nếu ZeroDivisionError trả None. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chia a cho b, nếu ZeroDivisionError trả None. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "a = 5\nb = 0\n\ntry:\n    result = a / b\nexcept ZeroDivisionError:\n    result = None\nprint(result)",
    "starter": "a = 5\nb = 0\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": null,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "null"
      ]
    ],
    "goal": "Thực hành bắt chia cho 0.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-04",
    "track": "errors",
    "number": "132",
    "title": "Try else",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Chuyển text thành int trong try; trong else nhân 2; lỗi trả 0.",
    "prompt": "Try else",
    "instruction": "Chuyển text thành int trong try; trong else nhân 2; lỗi trả 0. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển text thành int trong try; trong else nhân 2; lỗi trả 0. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \"6\"\n\ntry:\n    number = int(text)\nexcept ValueError:\n    result = 0\nelse:\n    result = number * 2\nprint(result)",
    "starter": "text = \"6\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 12,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "12"
      ]
    ],
    "goal": "Thực hành try else.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-05",
    "track": "errors",
    "number": "133",
    "title": "Finally",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Khởi tạo events=[]; try thêm \"chạy\", finally thêm \"xong\"; lưu events.",
    "prompt": "Finally",
    "instruction": "Khởi tạo events=[]; try thêm \"chạy\", finally thêm \"xong\"; lưu events. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Khởi tạo events=[]; try thêm \"chạy\", finally thêm \"xong\"; lưu events. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "events = []\ntry:\n    events.append(\"chạy\")\nfinally:\n    events.append(\"xong\")\nresult = events\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "chạy",
          "xong"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"chạy\", \"xong\"]"
      ]
    ],
    "goal": "Thực hành finally.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-06",
    "track": "errors",
    "number": "134",
    "title": "Sửa lỗi ép kiểu",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Sửa lỗi cộng số và chuỗi: chuyển text thành int rồi cộng n.",
    "prompt": "Sửa lỗi ép kiểu",
    "instruction": "Sửa lỗi cộng số và chuỗi: chuyển text thành int rồi cộng n. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Sửa lỗi cộng số và chuỗi: chuyển text thành int rồi cộng n. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "n = 3\ntext = \"2\"\n\nresult = n + int(text)\nprint(result)",
    "starter": "n = 3\ntext = \"2\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 5,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "5"
      ]
    ],
    "goal": "Thực hành sửa lỗi ép kiểu.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-07",
    "track": "errors",
    "number": "135",
    "title": "Sửa lỗi index",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Lấy phần tử cuối bằng chỉ số âm để tránh items[len(items)].",
    "prompt": "Sửa lỗi index",
    "instruction": "Lấy phần tử cuối bằng chỉ số âm để tránh items[len(items)]. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy phần tử cuối bằng chỉ số âm để tránh items[len(items)]. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "items = [1, 2, 3]\n\nresult = items[-1]\nprint(result)",
    "starter": "items = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 3,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "3"
      ]
    ],
    "goal": "Thực hành sửa lỗi index.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-errors-08",
    "track": "errors",
    "number": "136",
    "title": "Sửa lỗi thụt lề",
    "unit": "Error Handling & Debugging",
    "duration": "8 phút",
    "concept": "Try/Except, ValueError, TypeError, sửa code. Viết for cộng từng số vào total, trả tổng vào result sau vòng lặp.",
    "prompt": "Sửa lỗi thụt lề",
    "instruction": "Viết for cộng từng số vào total, trả tổng vào result sau vòng lặp. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết for cộng từng số vào total, trả tổng vào result sau vòng lặp. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "numbers = [1, 2, 3]\n\ntotal = 0\nfor number in numbers:\n    total += number\nresult = total\nprint(result)",
    "starter": "numbers = [1, 2, 3]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 6,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "6"
      ]
    ],
    "goal": "Thực hành sửa lỗi thụt lề.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-01",
    "track": "modules-files",
    "number": "137",
    "title": "Import math",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Dùng math.isqrt tìm căn nguyên của 81.",
    "prompt": "Import math",
    "instruction": "Dùng math.isqrt tìm căn nguyên của 81. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng math.isqrt tìm căn nguyên của 81. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import math\n\nresult = math.isqrt(81)\nprint(result)",
    "starter": "import math\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 9,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "9"
      ]
    ],
    "goal": "Thực hành import math.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-02",
    "track": "modules-files",
    "number": "138",
    "title": "Import có alias",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Import math as m, lấy factorial(5).",
    "prompt": "Import có alias",
    "instruction": "Import math as m, lấy factorial(5). Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Import math as m, lấy factorial(5). Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import math as m\n\nresult = m.factorial(5)\nprint(result)",
    "starter": "import math as m\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 120,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "120"
      ]
    ],
    "goal": "Thực hành import có alias.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-03",
    "track": "modules-files",
    "number": "139",
    "title": "Ngày tháng",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Đọc ngày YYYY-MM-DD và định dạng thành DD/MM/YYYY.",
    "prompt": "Ngày tháng",
    "instruction": "Đọc ngày YYYY-MM-DD và định dạng thành DD/MM/YYYY. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đọc ngày YYYY-MM-DD và định dạng thành DD/MM/YYYY. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "from datetime import datetime\ntext = \"2026-10-14\"\n\nresult = datetime.strptime(text, \"%Y-%m-%d\").strftime(\"%d/%m/%Y\")\nprint(result)",
    "starter": "from datetime import datetime\ntext = \"2026-10-14\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "14/10/2026",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"14/10/2026\""
      ]
    ],
    "goal": "Thực hành ngày tháng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-04",
    "track": "modules-files",
    "number": "140",
    "title": "Cộng ngày",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Cộng 7 ngày vào 2026-10-14, trả chuỗi ISO.",
    "prompt": "Cộng ngày",
    "instruction": "Cộng 7 ngày vào 2026-10-14, trả chuỗi ISO. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Cộng 7 ngày vào 2026-10-14, trả chuỗi ISO. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "from datetime import date, timedelta\nday = date(2026, 10, 14)\n\nresult = (day + timedelta(days=7)).isoformat()\nprint(result)",
    "starter": "from datetime import date, timedelta\nday = date(2026, 10, 14)\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "2026-10-21",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"2026-10-21\""
      ]
    ],
    "goal": "Thực hành cộng ngày.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-05",
    "track": "modules-files",
    "number": "141",
    "title": "Ghi và đọc TXT",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Dùng with open ghi \"Xin chào\" vào python-basic-note.txt bằng UTF-8, đọc lại vào result.",
    "prompt": "Ghi và đọc TXT",
    "instruction": "Dùng with open ghi \"Xin chào\" vào python-basic-note.txt bằng UTF-8, đọc lại vào result. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng with open ghi \"Xin chào\" vào python-basic-note.txt bằng UTF-8, đọc lại vào result. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "with open(\"python-basic-note.txt\", \"w\", encoding=\"utf-8\") as file:\n    file.write(\"Xin chào\")\nwith open(\"python-basic-note.txt\", encoding=\"utf-8\") as file:\n    result = file.read()\nprint(result)",
    "starter": "# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "Xin chào",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"Xin chào\""
      ]
    ],
    "goal": "Thực hành ghi và đọc txt.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-06",
    "track": "modules-files",
    "number": "142",
    "title": "Đọc CSV",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Dùng csv.DictReader đọc CSV trong StringIO, trả list dict.",
    "prompt": "Đọc CSV",
    "instruction": "Dùng csv.DictReader đọc CSV trong StringIO, trả list dict. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng csv.DictReader đọc CSV trong StringIO, trả list dict. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import csv\nfrom io import StringIO\ntext = \"name,score\\nAn,8\\nChi,9\\n\"\n\nresult = list(csv.DictReader(StringIO(text)))\nprint(result)",
    "starter": "import csv\nfrom io import StringIO\ntext = \"name,score\\nAn,8\\nChi,9\\n\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          {
            "name": "An",
            "score": "8"
          },
          {
            "name": "Chi",
            "score": "9"
          }
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[{\"name\": \"An\", \"score\": \"8\"}, {\"name\": \"Chi\", \"score\": \"9\"}]"
      ]
    ],
    "goal": "Thực hành đọc csv.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-07",
    "track": "modules-files",
    "number": "143",
    "title": "Đọc JSON",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Dùng json.loads chuyển text thành dict.",
    "prompt": "Đọc JSON",
    "instruction": "Dùng json.loads chuyển text thành dict. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng json.loads chuyển text thành dict. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import json\ntext = '{\"name\": \"An\", \"score\": 8}'\n\nresult = json.loads(text)\nprint(result)",
    "starter": "import json\ntext = '{\"name\": \"An\", \"score\": 8}'\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "name": "An",
          "score": 8
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"name\": \"An\", \"score\": 8}"
      ]
    ],
    "goal": "Thực hành đọc json.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-modules-files-08",
    "track": "modules-files",
    "number": "144",
    "title": "Ghi JSON",
    "unit": "Modules, Date & File Handling",
    "duration": "8 phút",
    "concept": "Import, Datetime, TXT, CSV, JSON. Dùng json.dumps với sort_keys=True để chuyển data thành chuỗi JSON.",
    "prompt": "Ghi JSON",
    "instruction": "Dùng json.dumps với sort_keys=True để chuyển data thành chuỗi JSON. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Dùng json.dumps với sort_keys=True để chuyển data thành chuỗi JSON. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import json\ndata = {\"b\": 2, \"a\": 1}\n\nresult = json.dumps(data, sort_keys=True)\nprint(result)",
    "starter": "import json\ndata = {\"b\": 2, \"a\": 1}\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": "{\"a\": 1, \"b\": 2}",
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "\"{\\\"a\\\": 1, \\\"b\\\": 2}\""
      ]
    ],
    "goal": "Thực hành ghi json.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-01",
    "track": "mixed",
    "number": "145",
    "title": "Đếm tần suất từ",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Bỏ khoảng trắng, chuyển chữ thường, tách từ và trả dict đếm từ.",
    "prompt": "Đếm tần suất từ",
    "instruction": "Bỏ khoảng trắng, chuyển chữ thường, tách từ và trả dict đếm từ. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Bỏ khoảng trắng, chuyển chữ thường, tách từ và trả dict đếm từ. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "text = \" Python python co ban \"\n\nresult = {}\nfor word in text.strip().lower().split():\n    result[word] = result.get(word, 0) + 1\nprint(result)",
    "starter": "text = \" Python python co ban \"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "python": 2,
          "co": 1,
          "ban": 1
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"python\": 2, \"co\": 1, \"ban\": 1}"
      ]
    ],
    "goal": "Thực hành đếm tần suất từ.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-02",
    "track": "mixed",
    "number": "146",
    "title": "Tổng số hợp lệ",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Chuyển các chuỗi thành int, bỏ chuỗi gây ValueError, trả tổng.",
    "prompt": "Tổng số hợp lệ",
    "instruction": "Chuyển các chuỗi thành int, bỏ chuỗi gây ValueError, trả tổng. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Chuyển các chuỗi thành int, bỏ chuỗi gây ValueError, trả tổng. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "values = [\"3\", \"abc\", \"-1\", \"5\"]\n\nresult = 0\nfor value in values:\n    try:\n        result += int(value)\n    except ValueError:\n        continue\nprint(result)",
    "starter": "values = [\"3\", \"abc\", \"-1\", \"5\"]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 7,
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "7"
      ]
    ],
    "goal": "Thực hành tổng số hợp lệ.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-03",
    "track": "mixed",
    "number": "147",
    "title": "Danh sách người đạt",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Lấy tên người điểm >=5 và sắp xếp theo tên.",
    "prompt": "Danh sách người đạt",
    "instruction": "Lấy tên người điểm >=5 và sắp xếp theo tên. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Lấy tên người điểm >=5 và sắp xếp theo tên. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "students = [{\"name\": \"Chi\", \"score\": 9}, {\"name\": \"An\", \"score\": 6}, {\"name\": \"Binh\", \"score\": 4}]\n\nresult = sorted(student[\"name\"] for student in students if student[\"score\"] >= 5)\nprint(result)",
    "starter": "students = [{\"name\": \"Chi\", \"score\": 9}, {\"name\": \"An\", \"score\": 6}, {\"name\": \"Binh\", \"score\": 4}]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          "An",
          "Chi"
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[\"An\", \"Chi\"]"
      ]
    ],
    "goal": "Thực hành danh sách người đạt.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-04",
    "track": "mixed",
    "number": "148",
    "title": "Loại trùng giữ thứ tự",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Trả list values không trùng, giữ lần xuất hiện đầu tiên.",
    "prompt": "Loại trùng giữ thứ tự",
    "instruction": "Trả list values không trùng, giữ lần xuất hiện đầu tiên. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Trả list values không trùng, giữ lần xuất hiện đầu tiên. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "values = [3, 1, 3, 2, 1]\n\nresult = []\nseen = set()\nfor value in values:\n    if value not in seen:\n        seen.add(value)\n        result.append(value)\nprint(result)",
    "starter": "values = [3, 1, 3, 2, 1]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": [
          3,
          1,
          2
        ],
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "[3, 1, 2]"
      ]
    ],
    "goal": "Thực hành loại trùng giữ thứ tự.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-05",
    "track": "mixed",
    "number": "149",
    "title": "Tổng tiền giỏ hàng",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Viết cart_total(items) tính tổng price*quantity, gọi với cart.",
    "prompt": "Tổng tiền giỏ hàng",
    "instruction": "Viết cart_total(items) tính tổng price*quantity, gọi với cart. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Viết cart_total(items) tính tổng price*quantity, gọi với cart. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "cart = [{\"price\": 10, \"quantity\": 2}, {\"price\": 5, \"quantity\": 3}]\n\ndef cart_total(items):\n    return sum(item[\"price\"] * item[\"quantity\"] for item in items)\nresult = cart_total(cart)\nprint(result)",
    "starter": "cart = [{\"price\": 10, \"quantity\": 2}, {\"price\": 5, \"quantity\": 3}]\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": 35,
        "label": "Kết quả theo đề bài"
      },
      {
        "expression": "cart_total([])",
        "expected": 0,
        "label": "Đầu vào bổ sung 1"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "35"
      ]
    ],
    "goal": "Thực hành tổng tiền giỏ hàng.",
    "difficulty": "Cơ bản"
  },
  {
    "id": "py-basic-mixed-06",
    "track": "mixed",
    "number": "150",
    "title": "Tổng điểm từ CSV",
    "unit": "Mixed Python Practice",
    "duration": "8 phút",
    "concept": "Bài tập kết hợp nhiều kỹ năng. Đọc CSV bằng DictReader, chuyển score thành int và cộng theo name.",
    "prompt": "Tổng điểm từ CSV",
    "instruction": "Đọc CSV bằng DictReader, chuyển score thành int và cộng theo name. Lưu kết quả cuối vào biến result và dùng print(result) để hiển thị.",
    "hint": "Xác định kiểu dữ liệu đầu vào; Đọc CSV bằng DictReader, chuyển score thành int và cộng theo name. Kiểm tra bảng kết quả mong đợi trước khi chạy kiểm thử.",
    "answer": "import csv\nfrom io import StringIO\ntext = \"name,score\\nAn,8\\nChi,9\\nAn,2\\n\"\n\nresult = {}\nfor row in csv.DictReader(StringIO(text)):\n    name = row[\"name\"]\n    result[name] = result.get(name, 0) + int(row[\"score\"])\nprint(result)",
    "starter": "import csv\nfrom io import StringIO\ntext = \"name,score\\nAn,8\\nChi,9\\nAn,2\\n\"\n\n# Viết phần xử lý tại đây\nresult = None\nprint(result)",
    "tests": [
      {
        "expression": "result",
        "expected": {
          "An": 10,
          "Chi": 9
        },
        "label": "Kết quả theo đề bài"
      }
    ],
    "columns": [
      "Kết quả mong đợi"
    ],
    "rows": [
      [
        "{\"An\": 10, \"Chi\": 9}"
      ]
    ],
    "goal": "Thực hành tổng điểm từ csv.",
    "difficulty": "Cơ bản"
  }
]
