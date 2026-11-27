import { personalityQuestions } from './quiz-personality.mjs'

const scale = [
  'Hoàn toàn không giống mình',
  'Ít giống mình',
  'Nửa giống, nửa không',
  'Khá giống mình',
  'Rất giống mình',
]
const fit = (prompt, reverse = false) => ({ prompt, options: scale, reverse })

export const assessments = [
  {
    id: 'personality', title: 'Bạn phân tích dữ liệu theo phong cách nào?', category: 'Khám phá', icon: 'sparkles',
    description: 'Khám phá cách bạn đặt câu hỏi, đọc số liệu và làm việc cùng người khác.',
    level: 'Cơ bản', reward: 0, version: 2, mode: 'personality', questions: personalityQuestions,
  },
  {
    id: 'da-fit', title: 'Bạn hợp nghề Data Analyst đến đâu?', category: 'Nghề nghiệp', icon: 'compass',
    description: 'Tự đánh giá mức độ hứng thú với những việc Data Analyst thường làm.', level: 'Cơ bản', reward: 1000,
    mode: 'fit', questions: [
      fit('Khi một chỉ số thay đổi bất ngờ, mình muốn tìm hiểu nguyên nhân.'),
      fit('Mình thích biến một câu hỏi mơ hồ thành một câu hỏi có thể trả lời bằng dữ liệu.'),
      fit('Mình thường muốn bắt tay làm báo cáo ngay, dù người yêu cầu chưa nói rõ họ cần quyết định việc gì.', true),
      fit('Mình thấy việc dò những dòng dữ liệu bị thiếu hoặc trùng cũng đáng làm như phần vẽ biểu đồ.'),
      fit('Khi thấy một xu hướng chung, mình muốn xem nó có giống nhau giữa các nhóm khách hàng hay không.'),
      fit('Nếu hai nguồn cho kết quả khác nhau, mình thường chọn nguồn quen dùng để tiếp tục cho nhanh.', true),
      fit('Mình thích tìm cách giải thích một biểu đồ cho người chưa quen đọc số liệu.'),
      fit('Mình sẵn sàng học thêm một công cụ nếu nó giúp mình trả lời câu hỏi đang gặp.'),
      fit('Khi biểu đồ khớp với dự đoán ban đầu, mình thường chuyển sang trình bày kết quả ngay.', true),
      fit('Mình thích nghĩ ra vài lời giải thích khác nhau trước khi kiểm tra lời giải thích nào có căn cứ nhất.'),
      fit('Mình muốn ghi lại cách tính để người khác có thể tái tạo kết quả.'),
      fit('Khi có bằng chứng mới, mình thoải mái sửa kết luận đã đưa ra.'),
      fit('Mình thấy một báo cáo dễ dùng hơn khi chỉ đưa ra một kết luận rõ ràng, dù dữ liệu còn nhiều điểm chưa chắc chắn.', true),
      fit('Mình thấy hứng thú khi tìm ra một bước xử lý số liệu có thể tự động hóa.'),
      fit('Trước khi so sánh hai nhóm, mình thích kiểm tra xem chúng có được đo theo cùng một cách hay không.'),
      fit('Khi báo cáo đã cho thấy hướng đi khá rõ, mình thường để việc rà lỗi dữ liệu lại sau.', true),
      fit('Mình muốn biết người dùng báo cáo đã làm gì sau khi đọc kết quả.'),
      fit('Mình sẵn sàng hỏi lại người am hiểu nghiệp vụ khi gặp một con số khác thường.'),
      fit('Mình thường mất hứng với bài toán nếu phải thử vài cách trước khi thấy kết quả.', true),
      fit('Mình thích chuyển một phát hiện từ dữ liệu thành một đề xuất có thể thử trong thực tế.'),
    ],
  },
]
