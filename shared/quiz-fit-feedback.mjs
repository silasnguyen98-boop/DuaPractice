export function fitFeedback(percent) {
  if (percent >= 75) {
    return 'Bạn có hứng thú với nhiều công việc thường ngày của Data Analyst. Đây là hướng nghề đáng cân nhắc, nhất là trong những lĩnh vực bạn vốn tò mò và muốn hiểu rõ hơn qua số liệu.'
  }
  if (percent >= 50) {
    return 'Bạn có hứng thú với một số phần của công việc phân tích dữ liệu. Phần việc khiến bạn tò mò nhất là điểm khởi đầu phù hợp để chọn hướng đi trong nghề.'
  }
  return 'Những công việc thường ngày của Data Analyst hiện chưa thu hút bạn nhiều. Các vai trò dùng dữ liệu để hỗ trợ lĩnh vực bạn yêu thích cũng là một hướng nghề đáng cân nhắc.'
}
