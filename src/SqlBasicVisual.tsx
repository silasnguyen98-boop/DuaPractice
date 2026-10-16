import data from './sqlBasicVisuals.json'
import { SqlDataVisual, type Visual } from './SqlAdvancedVisual'

export default function SqlBasicVisual({ topicId }: { topicId: string }) {
  return <SqlDataVisual visual={(data as Record<string, Visual>)[topicId]} label="Minh họa SQL cơ bản trên dữ liệu" note="Dữ liệu và kết quả khớp với ví dụ ở phần Chạy thử bên dưới. Các bước mô tả logic của câu lệnh; bạn có thể sửa code để thử cách khác." />
}
