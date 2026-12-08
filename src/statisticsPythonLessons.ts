import {statisticsPythonFoundations} from './statisticsPythonFoundations'
import {statisticsPythonDecisions} from './statisticsPythonDecisions'

const categories = [
  '1. Đọc và mô tả dữ liệu',
  '2. Từ xác suất đến ước lượng',
  '3. Kiểm tra sự khác biệt và mối liên hệ',
  '4. Từ thử nghiệm đến quyết định',
]

export const statisticsPythonLessons = [...statisticsPythonFoundations, ...statisticsPythonDecisions].map((lesson, index) => ({
  ...lesson,
  id: 'statistics-python-' + String(index + 1).padStart(2, '0'),
  category: categories[Math.floor(index / 3)],
}))
