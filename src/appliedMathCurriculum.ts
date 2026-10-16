export const appliedMathIntroduction = {
  id: 'math-introduction',
  title: 'Lời mở đầu: Những phép toán quen, những câu hỏi mới',
  category: 'Trước khi bắt đầu',
}

export const appliedMathTitle = 'Toán ứng dụng cho Phân tích dữ liệu'
export const appliedMathCurriculum = [
 {title:'Phép tính và thứ tự tính toán',topics:'Cộng, trừ, nhân, chia, phân số, số thập phân, số âm, lũy thừa, làm tròn',count:3},
 {title:'Tỷ số và tỷ lệ',topics:'Ratio, Proportion, quy đổi tỷ lệ, tỷ lệ trên tổng, phân bổ theo tỷ lệ',count:3},
 {title:'Phần trăm và biến động phần trăm',topics:'Percentage, Percentage Change, Percentage Point, tăng/giảm liên tiếp',count:3},
 {title:'Trung bình và trung bình có trọng số',topics:'Arithmetic Mean, Weighted Average, bình quân theo nhóm, bình quân tổng hợp',count:3},
 {title:'Tỷ trọng và cơ cấu dữ liệu',topics:'Share of Total, Contribution, tỷ trọng theo nhóm, phân tích cơ cấu',count:3},
 {title:'Tốc độ tăng trưởng',topics:'Growth Rate, MoM, QoQ, YoY, CAGR, tăng trưởng lũy kế',count:3},
 {title:'Chỉ số và chuẩn hóa dữ liệu',topics:'Index Number, Base 100, Min-Max Scaling, Z-score cơ bản',count:3},
 {title:'Biến đổi công thức và đại số ứng dụng',topics:'Phương trình bậc nhất, tìm giá trị chưa biết, biến đổi công thức, tính ngược chỉ số',count:3},
 {title:'Toán ứng dụng trong đo lường',topics:'Tốc độ, năng suất, công suất, hiệu suất, tỷ lệ lỗi, tỷ lệ hoàn thành',count:3},
 {title:'Tính toán các chỉ số dữ liệu',topics:'Rate, Ratio, Average per Unit, Frequency, Density, Rate per 1.000, chỉ số KPI tổng quát',count:3},
 {title:'So sánh và phân tích chênh lệch',topics:'Absolute Difference, Relative Difference, Actual vs Target, Variance Analysis, Contribution to Change',count:3},
 {title:'Bài toán tổng hợp đa ngành',topics:'Tính toán và phân tích các tình huống từ kinh doanh, nhân sự, giáo dục, y tế, sản xuất',count:3},
].map((group,index)=>({...group,id:`applied-math-${String(index+1).padStart(2,'0')}`}))
