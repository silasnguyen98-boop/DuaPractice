import { personalityReflections } from './quiz-personality-reflections.mjs'

const axes = [
  {
    questions: [
      ['Tiệm Trà Dứa nhờ bạn giải thích vì sao đơn mang đi tăng. Bạn bắt đầu thế nào?', 'Hỏi ngay nhóm phục vụ xem họ đã thấy gì.', 'Đọc bảng đơn trước rồi mang câu hỏi cụ thể đến nhóm.'],
      ['Một bạn mới vào nhóm làm dashboard. Bạn thấy thoải mái hơn khi nào?', 'Mở buổi trao đổi để cùng bạn đó vạch cách làm.', 'Gửi một bản phác thảo rồi hẹn trao đổi những chỗ còn vướng.'],
      ['Bạn vừa nghĩ ra một giả thuyết hay về khách quay lại.', 'Nói ra để nhóm giúp phát triển ý tưởng.', 'Viết nháp và kiểm tra ý tưởng trước khi nói.'],
      ['Sau cuộc họp về lượng khách quay lại, nhóm chưa thống nhất cách tính.', 'Hỏi nhanh người phụ trách vận hành xem họ đang dùng mốc nào.', 'Tự đối chiếu hai cách tính trên một tuần đơn trước khi trao đổi.'],
      ['Câu lạc bộ muốn đo mức hài lòng sau một buổi học.', 'Hỏi đại diện vài nhóm xem trải nghiệm nào cần được đo.', 'Đọc phản hồi cũ và phác thảo nhóm chỉ số cần đo.'],
      ['Trong buổi chia sẻ, có người nêu một cách đọc biểu đồ khác với bạn.', 'Cùng họ phát triển lập luận ngay trong buổi.', 'Ghi lại ý kiến để nghĩ thêm rồi phản hồi.'],
      ['Hai người trong nhóm muốn tìm nguyên nhân lượng truy cập giảm.', 'Bạn thích cùng họ nói qua các giả thuyết.', 'Bạn thích tự tìm dấu hiệu rõ ràng rồi đem đến bàn chung.'],
      ['Bạn cần làm rõ yêu cầu của người dùng dashboard.', 'Hẹn một cuộc nói chuyện ngắn để hỏi trực tiếp.', 'Gửi trước vài câu hỏi để cả hai có thời gian chuẩn bị.'],
      ['Nhóm đang bí cách trình bày một phát hiện.', 'Thử kể miệng vài phiên bản để nghe phản ứng.', 'Viết thử vài phiên bản rồi gửi bản mình thấy ổn nhất.'],
      ['Bạn tìm được hai dấu hiệu trái chiều trong cùng một báo cáo.', 'Trao đổi sớm để nghe một góc nhìn khác.', 'Tự đối chiếu kỹ thêm trước khi mời người khác xem.'],
      ['Bạn đang học cách đọc một biểu đồ giữ chân khách hàng.', 'Thử giải thích một nhóm khách cho bạn cùng học rồi nghe họ hỏi lại.', 'Tự tính tỷ lệ của một nhóm khách rồi ghi lại cách đọc biểu đồ.'],
      ['Nhóm có 20 phút để chuẩn bị trước buổi báo cáo.', 'Cùng mọi người diễn tập đoạn kết.', 'Tự rà lập luận rồi gửi lại những điểm cần sửa.'],
    ],
  },
  {
    questions: [
      ['Mở một bảng dữ liệu bán hàng lần đầu, mắt bạn tìm gì trước?', 'Các cột, đơn vị và một vài dòng thật để hiểu dữ liệu.', 'Xu hướng chung và những câu hỏi bảng này có thể trả lời.'],
      ['Tiệm có nhiều khách vãng lai hơn sau khi đổi menu.', 'Xem chi tiết thời điểm, món bán và lượt ghé.', 'Nghĩ xem thay đổi này gợi ý điều gì về kiểu khách mới.'],
      ['Bạn học dùng một công cụ trực quan hóa mới.', 'Làm theo một ví dụ có dữ liệu và thao tác cụ thể.', 'Xem công cụ làm được gì rồi hình dung mình có thể dùng vào đâu.'],
      ['Hai tuần liền đều có một ngày doanh thu tăng vọt.', 'Đối chiếu các đơn cụ thể trong hai ngày đó.', 'Tìm khả năng có một mẫu chung nối hai ngày đó.'],
      ['Bạn cần giải thích bảng điểm cho một nhóm học viên.', 'Bắt đầu bằng một hàng dữ liệu điển hình.', 'Bắt đầu bằng nhận định lớn rồi dùng ví dụ làm rõ.'],
      ['Người quản lý hỏi nên đo gì khi mở thêm một quầy.', 'Xem các chỉ số đã dùng ở quầy hiện tại để có điểm xuất phát.', 'Hình dung câu hỏi mới mà quầy thứ hai có thể làm phát sinh.'],
      ['Khi đọc mô tả của một bộ dữ liệu, bạn nhớ điều gì lâu hơn?', 'Một ví dụ cụ thể về cách ghi từng trường.', 'Ý tưởng lớn về những mối liên hệ có thể tìm được.'],
      ['Một báo cáo cho thấy hơn một nửa đơn đến từ khách cũ.', 'Bạn muốn xem nhóm khách cũ được định nghĩa và đếm thế nào.', 'Bạn muốn nghĩ xem dữ liệu đang kể gì về thói quen quay lại.'],
      ['Bạn có một tập phản hồi mở của 80 người.', 'Đọc một số phản hồi nguyên văn trước.', 'Tìm vài chủ đề lớn có thể tổ chức toàn bộ phản hồi.'],
      ['Cùng lúc thấy thời gian giao chậm và tỷ lệ đánh giá giảm.', 'Quan sát vài đơn để xem hai hiện tượng diễn ra ra sao.', 'Vẽ ra các giả thuyết có thể liên hệ hai hiện tượng.'],
      ['Bạn có 5 phút để xem dashboard mới.', 'Kiểm tra một biểu đồ và cách tính của nó trước.', 'Lướt toàn bộ để nắm câu chuyện mà dashboard đang kể.'],
      ['Khi chọn bài thực hành tiếp theo, bạn tò mò hơn với điều gì?', 'Tái tạo một quy trình đã có để hiểu từng bước.', 'Thử một hướng dùng dữ liệu ít ai trong nhóm nghĩ tới.'],
    ],
  },
  {
    questions: [
      ['Hai nhóm tranh luận nên giữ chỉ số nào trên dashboard.', 'Đặt tiêu chí chung rồi chấm từng chỉ số.', 'Hỏi từng nhóm chỉ số ảnh hưởng công việc của họ thế nào.'],
      ['Một đồng đội bị góp ý vì báo cáo chưa thuyết phục.', 'Chỉ ra lập luận còn thiếu bằng chứng và gợi ý cách kiểm tra.', 'Tìm hiểu họ lo điều gì để chọn cách góp ý dễ tiếp nhận.'],
      ['Cần chọn một trong hai đề xuất giờ mở cửa cho Tiệm Trà Dứa.', 'So hai đề xuất theo nhu cầu, chi phí và giả định.', 'Hỏi khách và nhân viên sẽ chịu ảnh hưởng ra sao trước.'],
      ['Bạn phải trả lời vì sao một yêu cầu báo cáo chưa được ưu tiên.', 'Giải thích tiêu chí dùng chung cho các yêu cầu.', 'Nói rõ mình hiểu nhu cầu của người gửi và tìm một cách hỗ trợ tạm.'],
      ['Nhóm phát hiện cách tính cũ vô tình có lợi cho một bộ phận.', 'Rà tiêu chí để mọi bộ phận được tính nhất quán.', 'Trò chuyện trước với các nhóm để hiểu việc đổi số ảnh hưởng họ ra sao.'],
      ['Hai biểu đồ đều chính xác nhưng nhấn mạnh hai khía cạnh khác nhau.', 'Chọn cái bám sát câu hỏi cần quyết định nhất.', 'Chọn cái người nghe sẽ dễ liên hệ với công việc của họ nhất.'],
      ['Khi viết phần kết luận cho nhóm đang bất đồng, bạn nhấn mạnh điều gì?', 'Bằng chứng nào đủ mạnh và bằng chứng nào còn thiếu.', 'Vấn đề nào đang khiến các bên lo lắng nhất.'],
      ['Bạn được mời góp ý một quy trình chấm điểm học viên.', 'Xem tiêu chí có rõ và áp dụng nhất quán không.', 'Xem người học sẽ hiểu và phản ứng với phản hồi thế nào.'],
      ['Một đề xuất tự động hóa tiết kiệm thời gian nhưng đổi thói quen làm việc của nhóm.', 'Bắt đầu bằng việc so lợi ích và chi phí theo tiêu chí đã thống nhất.', 'Bắt đầu bằng cách hỏi nhóm điều gì khiến việc chuyển đổi dễ hơn.'],
      ['Khi giải thích một số liệu bất lợi, bạn thường mở đầu từ đâu?', 'Điều dữ liệu cho thấy và độ chắc của kết luận.', 'Mối quan tâm của người nghe và tác động với họ.'],
      ['Bạn có hai phút để trình bày kết quả phân tích sản phẩm.', 'Mở bằng chỉ số chính, nêu mức thay đổi và kỳ so sánh.', 'Mở bằng một quyết định người nghe đang cần đưa ra, rồi dẫn số liệu vào.'],
      ['Nhóm chưa đồng ý cách lý giải vì sao tỷ lệ mua hàng giảm.', 'Chốt giả thuyết nào có bằng chứng vững hơn và nêu hàng dữ liệu dùng để kiểm tra.', 'Chốt điều mỗi bộ phận cần biết rồi đề nghị cùng chọn bước kiểm tra tiếp theo.'],
    ],
  },
  {
    questions: [
      ['Bạn nhận một dự án phân tích kéo dài hai tuần.', 'Chia mốc công việc và xác định sớm đầu ra mỗi mốc.', 'Dành thời gian khám phá dữ liệu rồi mới chốt các mốc chi tiết.'],
      ['Giữa dự án xuất hiện một nguồn dữ liệu mới.', 'Đo mức độ cần thiết rồi quyết định có đưa vào kế hoạch không.', 'Thử ngay một phần nhỏ để xem nó mở ra hướng gì.'],
      ['Cuối buổi nhóm phải chọn biểu đồ để đưa vào báo cáo.', 'Chốt một bản đủ tốt rồi tập trung kiểm tra lại.', 'Giữ hai bản để có thể đổi nếu phát hiện thêm điều mới.'],
      ['Khi thực hành với một bộ dữ liệu chưa quen, bạn thích kiểu buổi học nào?', 'Có trình tự rõ từ đặt câu hỏi đến trình bày.', 'Có khoảng trống để đi theo phát hiện bất ngờ.'],
      ['Người dùng chưa chốt thứ tự ưu tiên của dashboard.', 'Đề nghị chốt một thứ tự tạm để nhóm dễ triển khai.', 'Dựng thử vài phần nhỏ để thứ tự ưu tiên hiện ra từ phản hồi.'],
      ['Sáng nay bạn cùng lúc nhận yêu cầu sửa dashboard, so số đơn và giải thích một chỉ số giảm.', 'Chốt đầu ra và thứ tự xử lý để các nhóm biết lúc nào có số.', 'Xem nhanh cả ba yêu cầu trước để phát hiện việc nào có thêm dữ liệu cần xử lý ngay.'],
      ['Hôm trước buổi báo cáo có thêm một tuần dữ liệu.', 'Giữ cấu trúc đã duyệt và cập nhật những số quan trọng.', 'Sẵn sàng đổi góc kể nếu tuần mới đưa ra manh mối hay hơn.'],
      ['Nhóm đang chọn chủ đề cho một bài thực hành mở.', 'Chốt sớm một chủ đề để có thời gian làm kỹ.', 'Thử nhanh vài chủ đề rồi chọn khi thấy cái nào đáng đào sâu.'],
      ['Khi có nhiều cách xử lý dữ liệu thiếu, bạn nghiêng về gì?', 'Chọn một quy tắc, ghi lại rồi áp dụng đều.', 'Giữ vài lựa chọn và kiểm tra tác động của từng cách trước.'],
      ['Bạn thấy yên tâm hơn về một báo cáo trong tình huống nào?', 'Bản nháp chốt sớm để còn thời gian rà lỗi.', 'Vẫn có thể sửa nhiều nếu người dùng phản hồi sát hạn.'],
      ['Trong một buổi phân tích tự do, bạn thích kết thúc thế nào?', 'Có một kết luận rõ và danh sách các bước tiếp theo.', 'Có vài giả thuyết đáng thử thêm ở buổi sau.'],
      ['Bạn cùng một người mới phân tích lý do khách rời giỏ hàng.', 'Lập checklist từ xác định mẫu số đến kiểm tra kết luận.', 'Bắt đầu ở một bước trong luồng mua rồi chọn hướng tiếp theo theo dữ liệu tìm được.'],
    ],
  },
]

// Interleave the four axes and reverse the visible options in half of each axis.
const items = axes[0].questions.flatMap((_, round) => axes.map((axis, index) => {
  const [prompt, first, second] = axis.questions[round]
  const reversed = (round + index) % 2 === 1
  return { prompt, options: reversed ? [second, first] : [first, second], axis: index, reversed }
}))
export const personalityQuestions = items

const profiles = [
  ['Dứa Điều Phối', 'data-dashboard', 'Bạn giỏi thu gọn một yêu cầu mơ hồ thành câu hỏi rõ ràng. Bạn thường xác định nhóm cần biết gì trước khi chọn số liệu và làm báo cáo.'],
  ['Dứa Thử Nhanh', 'data-python', 'Bạn thích bắt đầu bằng một mẫu dữ liệu nhỏ. Nhìn vài dòng số thật giúp bạn sớm biết ý tưởng nào đáng tìm hiểu tiếp.'],
  ['Dứa Kết Nối', 'dream-cloud', 'Bạn để ý khi hai nhóm cùng nhắc đến một chỉ số nhưng hiểu nó khác nhau. Bạn giúp cả nhóm thống nhất đang đếm gì trước khi so số liệu.', 'quiz-connect'],
  ['Dứa Kể Chuyện', 'data-story', 'Bạn hay tìm một ví dụ dễ hình dung để giải thích con số. Khi trình bày, bạn giúp người nghe hiểu điều gì đã thay đổi và vì sao họ nên quan tâm.'],
  ['Dứa Chiến Lược', 'data-oracle', 'Bạn đọc số liệu với một quyết định cụ thể trong đầu. Chẳng hạn, để cân nhắc kéo dài khuyến mãi, bạn nhìn cả số đơn lẫn tiền lời mỗi đơn.'],
  ['Dứa Hỏi Ngược', 'data-detective', 'Khi số liệu thay đổi, bạn thường hỏi vì sao trước khi tin vào lời giải thích đầu tiên. Nếu tỷ lệ mua giảm, bạn cân nhắc cả hành vi khách hàng lẫn khả năng cách đo vừa thay đổi.'],
  ['Dứa Dẫn Dắt', 'dream-dawn', 'Bạn giúp cả nhóm nhìn vào một phát hiện chính thay vì bị ngợp bởi nhiều biểu đồ. Bạn thường để ý phần nào của kết quả còn cần làm rõ.', 'quiz-present'],
  ['Dứa Nối Ý', 'dream-stars', 'Bạn hay ghép manh mối từ nhiều bảng để hiểu chuyện gì đã xảy ra. Chẳng hạn, bạn có thể nối thông tin giao hàng với đánh giá của khách theo mã đơn.', 'quiz-combine'],
  ['Dứa Giữ Chuẩn', 'data-sql', 'Bạn chú ý cách đếm và nguồn của từng con số. Báo cáo của bạn thường rõ đến mức người khác có thể dùng cùng dữ liệu để ra cùng kết quả.'],
  ['Dứa Gỡ Rối', 'data-cleaner', 'Khi một con số trông sai, bạn thường lần về từng bước xử lý để tìm lỗi. Bạn dễ phát hiện những chuyện như một đơn bị đếm hai lần khi nối bảng.'],
  ['Dứa Lưu Dấu', 'dream-memory', 'Bạn hay nhớ chuyện gì đã xảy ra quanh lúc số liệu thay đổi, như ngày đổi menu hay tuần thiếu dữ liệu. Nhờ vậy, bạn biết những giai đoạn nào có thể so trực tiếp.', 'quiz-history'],
  ['Dứa Nhìn Kỹ', 'dream-tears', 'Bạn hay chú ý đến những trường hợp số trung bình dễ che mất. Chẳng hạn, doanh thu cả quán có thể ổn trong khi riêng ca chiều bán chậm.', 'quiz-segment'],
  ['Dứa Vạch Đường', 'dream-moon', 'Bạn thường chia một câu hỏi lớn thành vài phần có thể kiểm tra riêng. Khi một con số thay đổi, bạn nhìn xem phần nào đã đổi và phần nào vẫn ổn. Cách đó giúp bạn khoanh vùng nguyên nhân trước khi đi sâu vào chi tiết.', 'quiz-plan'],
  ['Dứa Soi Manh Mối', 'data-excel', 'Bạn thích nhìn cùng một con số từ nhiều góc. Chẳng hạn, bạn có thể xem doanh thu theo khu vực rồi theo khung giờ để hiểu mức giảm tập trung ở đâu.'],
  ['Dứa Đọc Bối Cảnh', 'dream-worries', 'Bạn hay đặt số liệu cạnh những gì đang diễn ra ngoài bảng, như kỳ nghỉ hoặc thay đổi ở cửa hàng. Điều đó giúp bạn hiểu vì sao hai giai đoạn có thể cho kết quả khác nhau.', 'quiz-context'],
  ['Dứa Ươm Ý Tưởng', 'dream-wish', 'Bạn thường bắt đầu từ câu hỏi có ích cho người dùng. Chẳng hạn, khi nhiều khách bỏ giỏ hàng, bạn tò mò nhất về bước nào khiến họ dừng lại.', 'quiz-discovery'],
]

// Historical keys are accepted when reading an existing result or collectible.
const legacyKeys = ['ESTJ','ESTP','ESFJ','ESFP','ENTJ','ENTP','ENFJ','ENFP','ISTJ','ISTP','ISFJ','ISFP','INTJ','INTP','INFJ','INFP']
const findProfile = key => profiles.find(profile => profile[1] === key) ?? profiles[legacyKeys.indexOf(key)]

export function personalityBox(key) {
  const profile = findProfile(key)
  return profile ? { name: profile[0], artwork: profile[3] ?? profile[1] } : null
}

export function presentPersonalityResult(result) {
  const base = { mode: 'personality', passed: result.passed }
  const legacy = !result.profileKey && !result.profile
  const profile = findProfile(result.profileKey ?? result.code)
  if (!profile) return base
  const [title, key, description] = profile
  return { ...base, profile: { title, description, reflection: personalityReflections[key] }, ...(legacy && { legacy: true }) }
}

export function gradePersonality(answers) {
  const votes = axes.map(() => [])
  items.forEach(({ axis, reversed }, index) => votes[axis].push(reversed ? 1 - answers[index] : answers[index]))
  const profileIndex = votes.reduce((profile, axisVotes) => {
    const second = axisVotes.reduce((sum, value) => sum + value, 0)
    const difference = second * 2 - axisVotes.length
    // Resolve a tie with the opening scenario for that work behavior.
    const side = difference === 0 ? axisVotes[0] : Number(difference > 0)
    return profile * 2 + side
  }, 0)
  return { mode: 'personality', profileKey: profiles[profileIndex][1], passed: true }
}
