import type {StatisticsPythonLessonContent} from './statisticsPythonLessonTypes'

export const statisticsPythonDecisions: StatisticsPythonLessonContent[] = [
  {
    title: 'Kiểm định giả thuyết: p-value, t-test và z-test',
    intro: 'Trang B có tỷ lệ mua cao hơn A trong mẫu. Mức chênh đó có dễ xuất hiện chỉ do ngẫu nhiên không?',
    overview: {
      concept: 'Kiểm định giả thuyết dùng số liệu để xem có đủ bằng chứng bác bỏ một nhận định. Ví dụ, kiểm tra nhận định hai trang có cùng tỷ lệ mua.',
      why: 'Khi so hai nhóm, số liệu từ mẫu luôn dao động. Kiểm định giúp đánh giá bằng chứng về sự khác biệt theo quy tắc đặt trước và kiểm soát nguy cơ báo nhầm.',
      steps: ['So tỷ lệ mua trên trang A và B', 'Đọc công thức t-test và z-test', 'Chạy hai kiểm định bằng Python'],
    },
    sections: [
      {title: 'Đặt câu hỏi và ngưỡng trước khi xem kết quả', text: 'Giả sử hai trang có cùng tỷ lệ mua. Đó là giả thuyết H₀. Giả thuyết đối lập H₁ cho rằng tỷ lệ khác nhau. Nếu H₀ đúng và ta lặp lại thử nghiệm, p-value là tỷ lệ lần thử cho mức chênh lớn bằng hoặc hơn mức đã thấy. Kiểm định hai phía tính cả trường hợp B tốt hơn và B kém hơn A.'},
      {title: 'Chọn kiểm định theo số đang so', text: 'Để so số ngày giao trung bình giữa hai nhóm đơn khác nhau, dùng t-test Welch. Để so tỷ lệ người mua giữa hai trang, dùng z-test khi mỗi người được tính một lần và cả hai nhóm đều có đủ người mua lẫn không mua.'},
      {title: 'Hai kiểu quyết định sai', text: 'Báo trang B có tác động dù thực tế không có là sai lầm loại I. Ngưỡng α đặt trước để kiểm soát khả năng báo nhầm. Bỏ sót một mức tác động có thật là sai lầm loại II, với xác suất β. Công suất là 1 − β, tức khả năng phát hiện mức tác động đó.'},
    ],
    formulas: [
      {title: 'z cho hai tỷ lệ dưới giả thuyết cùng tỷ lệ', latex: String.raw`\begin{aligned}\hat p_0&=\frac{x_A+x_B}{n_A+n_B}\\ \mathrm{SE}_0&=\sqrt{\hat p_0(1-\hat p_0)\frac{n_A+n_B}{n_An_B}}\\ z&=\frac{\hat p_B-\hat p_A}{\mathrm{SE}_0}\end{aligned}`, explanation: 'Gộp các lượt mua để ước lượng tỷ lệ chung theo H₀. x là số người mua và n là số người ở mỗi nhóm. Khi dựng khoảng tin cậy của chênh lệch, dùng sai số riêng của từng nhóm.'},
      {title: 'Xem thêm t-test Welch khi so hai trung bình', optional: true, latex: String.raw`t=\frac{\bar x_B-\bar x_A}{\sqrt{s_A^2/n_A+s_B^2/n_B}}`, explanation: 'Tử số là số ngày giao chênh lệch. Mẫu số là sai số chuẩn ước tính của chênh lệch. SciPy tính bậc tự do và p-value theo xấp xỉ Welch.'},
    ],
    worked: {
      title: 'Đọc thử z-test của hai trang thanh toán',
      steps: ['A có 160 / 2.000 = 8,0%, B có 196 / 2.000 = 9,8%. Lấy 9,8% trừ 8,0%, ta được 1,8 điểm phần trăm. Điểm phần trăm là đơn vị khi lấy hai tỷ lệ phần trăm trừ nhau.', 'Tạm giả sử tỷ lệ mua thật của hai trang bằng nhau. Lấy cả hai nhóm để ước tính tỷ lệ chung này: 356 / 4.000 = 8,9%. Từ đó z-test cho p-value khoảng 4,56%, là xác suất thấy chênh từ 1,8 điểm phần trăm trở lên theo cả hai hướng dưới giả thuyết trên.'],
      conclusion: 'Vì 4,56% nhỏ hơn ngưỡng 5% đã chọn trước, ta có bằng chứng rằng tỷ lệ mua khác nhau. Để quyết định có đổi trang, vẫn cần biết B có thể tăng tỷ lệ mua bao nhiêu.',
    },
    example: `from scipy import stats
from statsmodels.stats.proportion import proportions_ztest

web = deliveries.loc[deliveries["channel"] == "Website", "days"]
store = deliveries.loc[deliveries["channel"] == "Cửa hàng", "days"]
welch = stats.ttest_ind(web, store, equal_var=False)
print(f"Website giao chậm hơn trung bình: {web.mean() - store.mean():.2f} ngày")
print(f"Welch t = {welch.statistic:.2f}, p = {welch.pvalue:.4g}")

counts = visits.groupby("variant")["purchased"].agg(["sum", "size"])
z, p = proportions_ztest(counts.loc[["B", "A"], "sum"], counts.loc[["B", "A"], "size"])
print(f"z = {z:.3f}, p hai phía = {p:.4f}")`,
    next: 'Khi có ba kênh giao hàng, bài sau kiểm tra cả ba cùng lúc rồi mới xem nhóm nào khác.',
  },
  {
    title: 'So sánh nhiều nhóm bằng ANOVA và Chi-square',
    intro: 'Thời gian giao có khác giữa ba kênh không? Tỷ lệ hài lòng có liên hệ với kênh mua không?',
    overview: {
      concept: 'ANOVA so trung bình nhiều nhóm. Chi-square kiểm tra hai biến phân loại có liên hệ qua bảng số đếm hay không.',
      why: 'Thử từng cặp trong nhiều nhóm dễ làm tăng nguy cơ báo nhầm. Học hai phép kiểm định để biết cách so nhiều trung bình và kiểm tra mối liên hệ giữa hai biến phân loại.',
      steps: ['Xem ba nhóm giao và bảng khảo sát', 'Tính F và số đếm kỳ vọng', 'Thử ANOVA và Chi-square bằng Python'],
    },
    sections: [
      {title: 'ANOVA so chênh lệch giữa nhóm với dao động trong nhóm', text: 'ANOVA một yếu tố kiểm tra giả thuyết mọi nhóm có cùng trung bình. Nếu trung bình các nhóm nằm xa nhau so với dao động trong từng nhóm, F lớn. Kiểm định cổ điển giả định quan sát độc lập, sai số gần chuẩn trong từng nhóm và phương sai các nhóm tương đương.'},
      {title: 'Sau ANOVA, xác định cặp cần so', text: 'ANOVA chỉ cho biết có bằng chứng ít nhất một nhóm khác. Muốn tìm cặp khác nhau, có thể dùng Tukey nếu phù hợp. Khi phương sai rất khác nhau, cân nhắc Welch ANOVA.'},
      {title: 'Chi-square đọc số đếm từ hai biến phân loại', text: 'Lập bảng chéo kênh mua × hài lòng. Nếu hai biến độc lập, số kỳ vọng ở mỗi ô được tính từ tổng dòng và tổng cột. Quan sát cũng cần độc lập. Khi số kỳ vọng quá nhỏ, cân nhắc phép kiểm định chính xác, chẳng hạn Fisher cho bảng 2 × 2.'},
    ],
    formulas: [
      {title: 'Tỷ số F của ANOVA một yếu tố', latex: String.raw`F=\frac{SS_{\mathrm{between}}/(k-1)}{SS_{\mathrm{within}}/(N-k)}`, explanation: 'k là số nhóm và N là tổng số quan sát. SS giữa nhóm đo khoảng cách từ trung bình mỗi nhóm đến trung bình chung, có tính cỡ nhóm. SS trong nhóm đo khoảng cách từ mỗi điểm đến trung bình của nhóm mình.'},
      {title: 'Số đếm kỳ vọng và thống kê Chi-square', latex: String.raw`\begin{aligned}E_{ij}&=\frac{R_i C_j}{N}\\ \chi^2&=\sum_{i,j}\frac{(O_{ij}-E_{ij})^2}{E_{ij}}\end{aligned}`, explanation: 'R và C là tổng dòng và tổng cột. O là số đếm thực tế. Nhiều ô lệch xa mức kỳ vọng sẽ làm χ² lớn hơn.'},
    ],
    worked: {
      title: 'Hai phép tính, một cho số ngày và một cho số người',
      steps: [
        'Với ANOVA, đọc hình thời gian giao: nhóm 1 có 1 và 2 ngày, nhóm 2 có 3 và 4 ngày, nhóm 3 có 5 và 6 ngày. Trung bình từng nhóm là 1,5, 3,5 và 5,5 ngày.',
        'Ba trung bình nhóm lệch trung bình chung 3,5 ngày lần lượt −2, 0 và +2 ngày. Mỗi nhóm có 2 đơn, nên tổng bình phương giữa nhóm là 2 × (2² + 0² + 2²) = 16.',
        'Mỗi đơn lệch trung bình của nhóm mình 0,5 ngày. Tổng bình phương trong nhóm là 6 × 0,5² = 1,5. Chia tổng giữa nhóm cho 3 − 1 = 2 và tổng trong nhóm cho 6 − 3 = 3. Lấy kết quả đầu chia kết quả sau, ta được F = (16 / 2) / (1,5 / 3) = 16.',
        'Với Chi-square, chuyển sang bảng khảo sát. Nếu tỷ lệ hài lòng giống nhau ở hai kênh, ta kỳ vọng 400 × 310 / 500 = 248 khách website hài lòng. Thực tế có 260. Ô này góp (260 − 248)² / 248 ≈ 0,58 vào thống kê χ². Cộng cả bốn ô được khoảng 7,64.',
      ],
      conclusion: 'ANOVA xét mức chênh giữa các trung bình so với dao động trong từng nhóm. Chi-square xét số người thực tế lệch số kỳ vọng ở những ô nào. Cả hai cần xem lại cách lấy mẫu trước khi diễn giải.',
    },
    example: `from scipy import stats

groups = [group["days"] for _, group in deliveries.groupby("channel")]
f, p_anova = stats.f_oneway(*groups)
print(deliveries.groupby("channel")["days"].agg(["size", "mean", "std"]).round(2))
print(f"ANOVA: F = {f:.2f}, p = {p_anova:.4g}")

table = pd.crosstab(survey["channel"], survey["satisfied"])
chi2, p_chi, dof, expected = stats.chi2_contingency(table, correction=False)
print("Số quan sát:")
print(table)
print("Số kỳ vọng:")
print(pd.DataFrame(expected, index=table.index, columns=table.columns).round(1))
print(f"Chi-square = {chi2:.2f}, df = {dof}, p = {p_chi:.4f}")`,
    next: 'ANOVA và Chi-square so các nhóm. Bài sau xem hai biến dạng số thay đổi cùng nhau ra sao.',
  },
  {
    title: 'Tương quan và hồi quy tuyến tính',
    intro: 'Những ngày chi nhiều quảng cáo thường có doanh thu cao. Hai con số thay đổi cùng nhau đến mức nào?',
    overview: {
      concept: 'Tương quan đo hai biến có xu hướng tăng giảm cùng nhau ra sao. Hồi quy tuyến tính ước lượng một biến chênh bao nhiêu khi biến kia tăng một đơn vị.',
      why: 'Để đo mối liên hệ và ước lượng mức thay đổi bằng con số cụ thể. Bạn cũng biết khi nào mô hình có thể hỗ trợ dự báo và dữ liệu chưa đủ để nói về nguyên nhân.',
      steps: ['Đọc số liệu của ba ngày quảng cáo', 'Đọc hệ số tương quan và hệ số dốc', 'Ước lượng đường hồi quy bằng Python'],
    },
    sections: [
      {title: 'Pearson đo mối liên hệ theo đường thẳng', text: 'Tương quan Pearson r nằm từ −1 đến 1 và không có đơn vị. r dương cho thấy hai biến thường tăng cùng nhau. Quan hệ cong vẫn có thể cho r gần 0, nên hãy xem biểu đồ điểm.'},
      {title: 'Hồi quy cho hệ số có đơn vị cụ thể', text: 'Hồi quy tuyến tính đơn tìm đường có tổng bình phương sai số dự báo nhỏ nhất. Nếu x là chi quảng cáo và y là doanh thu, hệ số dốc cho biết doanh thu dự đoán chênh bao nhiêu triệu đồng khi chi tăng một triệu, trong phạm vi dữ liệu quan sát.'},
      {title: 'Đọc phần dư và bối cảnh', text: 'Phần dư là doanh thu thực trừ doanh thu dự đoán. Xem phần dư có thay đổi theo thời gian hoặc lớn dần theo mức chi không. Cuối tuần, mùa vụ và khuyến mãi có thể khiến cả hai biến tăng. Các ngày cũng có thể phụ thuộc nhau, làm khoảng tin cậy mặc định quá hẹp.'},
    ],
    formulas: [
      {title: 'Tương quan Pearson', latex: String.raw`r=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum_i(x_i-\bar x)^2\sum_i(y_i-\bar y)^2}}`, explanation: 'Trừ trung bình khỏi từng số trước khi nhân. Nếu một ngày chi quảng cáo và doanh thu đều cao hơn trung bình, tích của hai phần chênh là số dương. Mẫu số đưa kết quả về thang từ −1 đến 1. Cả hai biến phải có giá trị thay đổi giữa các ngày.'},
      {title: 'Đường hồi quy tuyến tính đơn', latex: String.raw`\begin{aligned}\hat y_i&=b_0+b_1 x_i\\ b_1&=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}\\ b_0&=\bar y-b_1\bar x\end{aligned}`, explanation: 'b₁ cho biết doanh thu dự đoán chênh bao nhiêu triệu khi chi quảng cáo tăng một triệu. b₀ là doanh thu dự đoán khi không chi quảng cáo. Trong ví dụ, dữ liệu không có ngày nào chi bằng 0, nên cần thận trọng với b₀.'},
    ],
    worked: {
      title: 'Tính thử hệ số từ ba ngày minh họa',
      steps: [
        'Gọi x là chi quảng cáo và y là doanh thu. Ba ngày trong hình có x lần lượt là 1, 2 và 3 triệu, còn y là 3, 4 và 8 triệu. Trung bình của x là 2 triệu và của y là 5 triệu.',
        'Ngày đầu chi quảng cáo thấp hơn trung bình 1 triệu, còn doanh thu thấp hơn 2 triệu. Nhân hai độ lệch được (−1) × (−2) = 2. Tính tương tự cho ba ngày và cộng lại được 5.',
        'Chênh lệch chi quảng cáo của ba ngày là −1, 0 và 1 triệu. Tổng bình phương bằng 2. Chia 5 cho 2, ta được hệ số dốc 2,5 như đường trên hình.',
      ],
      conclusion: 'Trước khi tăng ngân sách, hãy kiểm tra chi phí, lợi nhuận và xem cuối tuần hay khuyến mãi có giải thích một phần mối liên hệ không.',
    },
    example: `import matplotlib.pyplot as plt
from scipy import stats
from statsmodels.formula.api import ols

r, _ = stats.pearsonr(daily["ad_spend"], daily["revenue"])
simple = ols("revenue ~ ad_spend", data=daily).fit()
adjusted = ols("revenue ~ ad_spend + weekend + promo", data=daily).fit()
print(f"Pearson r = {r:.3f}")
print(f"Hệ số chi quảng cáo: {simple.params['ad_spend']:.2f} triệu")
print(f"Sau khi xét cuối tuần và khuyến mãi: {adjusted.params['ad_spend']:.2f} triệu")

points = daily.sort_values("ad_spend")
fig, ax = plt.subplots(figsize=(6, 3))
ax.scatter(points["ad_spend"], points["revenue"], alpha=0.65)
ax.plot(points["ad_spend"], simple.predict(points), color="#986139")
ax.set(xlabel="Chi quảng cáo (triệu đồng)", ylabel="Doanh thu (triệu đồng)")
fig.tight_layout()`,
    next: 'Hồi quy từ dữ liệu quan sát vẫn có thể bỏ sót yếu tố ảnh hưởng. Bài sau phân nhóm ngẫu nhiên để kiểm tra một thay đổi cụ thể.',
  },
  {
    title: 'Thiết kế A/B test, cỡ mẫu và mức tác động',
    intro: 'Trang B cần tăng ít nhất 2 điểm phần trăm để bù chi phí. Kết quả hiện có đã đủ để triển khai chưa?',
    overview: {
      concept: 'A/B test chia người dùng ngẫu nhiên cho hai phiên bản để đo tác động của một thay đổi.',
      why: 'Để đo tác động trước khi áp dụng một thay đổi rộng rãi. Chọn trước chỉ số, cỡ mẫu và cách đọc kết quả giúp bạn đưa ra quyết định có thể giải thích được.',
      steps: ['So mức tăng với ngưỡng triển khai', 'Đọc khoảng tin cậy và cỡ mẫu', 'Tính số người cần thử bằng Python'],
    },
    sections: [
      {title: 'Chốt thiết kế trước khi chạy', text: 'Mỗi người chỉ nhận một phiên bản trong suốt thử nghiệm. Chốt trước tỷ lệ mua, thời điểm đánh giá và tỷ lệ lỗi thanh toán cần theo dõi.'},
      {title: 'Phân biệt điểm phần trăm và phần trăm tăng', text: 'Từ 8,0% lên 9,8% là tăng 1,8 điểm phần trăm. So với mốc 8,0%, đây là tăng 22,5% tương đối. Chọn mức tăng nhỏ nhất đáng triển khai dựa trên lợi ích và chi phí rồi tính cỡ mẫu để phát hiện mức đó.'},
      {title: 'Tính cỡ mẫu trước thử nghiệm', text: 'Để phát hiện mức tăng từ 8% lên 10%, ví dụ Python cho khoảng 3.205 người mỗi nhóm ở ngưỡng 5%, với công suất 80%. Nghĩa là nếu mức tăng đó có thật, khoảng 80 trong 100 thử nghiệm như vậy sẽ phát hiện chênh lệch so với 0.'},
      {title: 'Chốt lúc đọc kết quả', text: 'Chọn trước thời điểm đánh giá. Nếu xem số hằng ngày rồi dừng ngay khi thấy khác biệt, nguy cơ báo nhầm có thể tăng.'},
    ],
    formulas: [
      {title: 'Tác động tuyệt đối và tương đối', latex: String.raw`\begin{aligned}\Delta&=\hat p_B-\hat p_A\\ \mathrm{lift}&=\frac{\Delta}{\hat p_A}\end{aligned}`, explanation: 'Δ là chênh tuyệt đối, thường viết theo điểm phần trăm. Lift so mức tăng với mốc A và cần tỷ lệ A lớn hơn 0.'},
      {title: 'Khoảng 95% cho chênh lệch tỷ lệ', latex: String.raw`\begin{gathered}\mathrm{SE}=\sqrt{\sum_{g\in\{A,B\}}\frac{\hat p_g(1-\hat p_g)}{n_g}}\\ \Delta\;\pm\;1.96\,\mathrm{SE}\end{gathered}`, explanation: 'g lần lượt là A và B. Cộng phần dao động của hai nhóm rồi lấy căn. Công thức xấp xỉ dùng cho hai nhóm độc lập có đủ lượt mua và không mua.'},
      {title: 'Xem thêm công thức ước lượng cỡ mẫu (Cohen h)', optional: true, latex: String.raw`\begin{aligned}h&=2\arcsin\sqrt{p_1}-2\arcsin\sqrt{p_0}\\ n&\approx 2\left(\frac{z_{1-\alpha/2}+z_{1-\beta}}{|h|}\right)^2\end{aligned}`, explanation: 'n là số người mỗi nhóm khi chia đều. p₀ là tỷ lệ nền, p₁ là tỷ lệ cần phát hiện. Tác động nhỏ hơn làm h nhỏ hơn và cần nhiều người hơn.'},
    ],
    worked: {
      title: 'Mức tăng có đủ để bù chi phí triển khai?',
      steps: ['Tỷ lệ mua tăng từ 8,0% lên 9,8%, tức chênh 1,8 điểm phần trăm. Trên hình, đây là chấm giữa khoảng 95%, từ +0,04 đến +3,56 điểm phần trăm.', 'Mốc cần đạt là +2 điểm phần trăm. Khoảng trên chứa cả mức tăng dưới và trên mốc đó. Vì vậy dữ liệu chưa đủ để nói mức tăng đã đạt yêu cầu.'],
      conclusion: 'B cho tín hiệu tăng, nhưng kết quả còn quá rộng để khẳng định mức tăng đạt ngưỡng kinh doanh.',
    },
    example: `from statsmodels.stats.power import NormalIndPower
from statsmodels.stats.proportion import proportion_effectsize

summary = visits.groupby("variant")["purchased"].agg(["mean", "size"])
delta = summary.loc["B", "mean"] - summary.loc["A", "mean"]
se = np.sqrt((summary["mean"] * (1 - summary["mean"]) / summary["size"]).sum())
print(f"Tăng {delta * 100:.2f} điểm phần trăm")
print(f"Khoảng 95%: [{(delta - 1.96 * se) * 100:.2f}, {(delta + 1.96 * se) * 100:.2f}] điểm %")

effect = proportion_effectsize(0.10, 0.08)
size = NormalIndPower().solve_power(effect, alpha=0.05, power=0.80, ratio=1)
print(f"Cỡ mẫu kế hoạch: {int(np.ceil(size)):,} người mỗi nhóm")`,
    next: 'Bài sau quay lại dữ liệu khuyến mãi theo ngày. Ở đó không có phân nhóm ngẫu nhiên, nên cần kiểm tra bối cảnh trước khi so.',
  },
  {
    title: 'Khám phá dữ liệu và chọn phương pháp phù hợp',
    intro: 'Ngày khuyến mãi bán được nhiều hơn, nhưng hay trùng cuối tuần. Kết quả còn khác khi so cùng loại ngày không?',
    overview: {
      concept: 'EDA là bước khám phá dữ liệu để phát hiện thiếu sót, nhìn xu hướng và chọn cách phân tích phù hợp.',
      why: 'Để phát hiện lỗi và sự khác biệt giữa các nhóm trước khi chọn phép phân tích. Bước này giúp tránh một kết luận trông chính xác nhưng dựa trên dữ liệu thiếu hoặc cách so chưa hợp lý.',
      steps: ['So ngày có và không có khuyến mãi', 'Tính chênh lệch trong cùng loại ngày', 'Kiểm tra dữ liệu và vẽ biểu đồ bằng Python'],
    },
    sections: [
      {title: 'Kiểm tra dữ liệu trước khi tính', text: 'EDA là phân tích khám phá dữ liệu. Trước khi lấy trung bình, kiểm tra một dòng đại diện cho gì, đơn vị nào và có thiếu giá trị không. Ở đây mỗi ngày chỉ có một dòng. Nếu thấy ngày lặp hoặc thiếu doanh thu, tra lại trước khi loại.'},
      {title: 'So trong cùng loại ngày', text: 'Cuối tuần thường đông khách và cũng hay có khuyến mãi. Vì vậy, hãy so trong từng loại ngày rồi kiểm tra mỗi nhóm có bao nhiêu ngày.'},
      {title: 'Chọn phương pháp theo câu hỏi và cách thu dữ liệu', text: 'Chọn theo câu hỏi. So trung bình hai nhóm độc lập có thể dùng t-test. So số đếm giữa các nhóm có thể dùng Chi-square. Xét thêm yếu tố như ngân sách quảng cáo có thể dùng hồi quy. Với dữ liệu theo ngày, kiểm tra xu hướng và mối liên hệ giữa các ngày gần nhau trước khi kiểm định.'},
    ],
    formulas: [
      {title: 'Chênh doanh thu trong từng loại ngày', latex: String.raw`\Delta_h=\bar y_{\mathrm{promo},h}-\bar y_{\mathrm{no\ promo},h}`, explanation: 'h là nhóm ngày thường hoặc cuối tuần. Tính chênh giữa ngày có và không có khuyến mãi trong cùng loại ngày. Đây là so sánh mô tả.'},
      {title: 'Gộp các mức chênh theo cùng một cơ cấu', latex: String.raw`\begin{gathered}\Delta_{\mathrm{weighted}}=\sum_h w_h\Delta_h\\ \sum_h w_h=1\end{gathered}`, explanation: 'Nếu muốn báo cáo một tuần điển hình, có thể chọn 5/7 cho ngày thường và 2/7 cho cuối tuần. Cần có cả ngày khuyến mãi và ngày không khuyến mãi ở mỗi nhóm để tính được mức chênh.'},
    ],
    worked: {
      title: 'Vì sao chênh lệch chung có thể lớn?',
      steps: ['Giả sử ngày thường có trung bình 20 triệu khi khuyến mãi và 19 triệu khi không. Cuối tuần lần lượt là 30 và 29 triệu.', 'Nếu 80% ngày khuyến mãi rơi vào cuối tuần, trung bình nhóm này là 28 triệu. Nếu chỉ 20% ngày không khuyến mãi rơi vào cuối tuần, trung bình nhóm đó là 21 triệu. Chênh chung 7 triệu dù trong mỗi loại ngày chỉ chênh 1 triệu.'],
      conclusion: 'Khi so cùng loại ngày, chênh lệch chỉ còn 1 triệu. Đây vẫn là dữ liệu quan sát. Muốn biết có nên tiếp tục ưu đãi, cần xem chi phí và dùng thử nghiệm có nhóm đối chứng để đo tác động.',
    },
    example: `import matplotlib.pyplot as plt
import seaborn as sns

# Thêm hai lỗi vào bản sao để luyện cách phát hiện.
analysis = daily.copy()
analysis.loc[3, "revenue"] = np.nan
analysis = pd.concat([analysis, analysis.iloc[[0]]], ignore_index=True)
print(f"Ngày bị lặp: {analysis['date'].duplicated().sum()}")
print(f"Ngày thiếu doanh thu: {analysis['revenue'].isna().sum()}")

clean = analysis.drop_duplicates().dropna(subset=["revenue"]).copy()
print("So chung:")
print(clean.groupby("promo")["revenue"].agg(["size", "mean"]).round(2))
print("So trong cùng loại ngày:")
print(clean.groupby(["weekend", "promo"])["revenue"].agg(["size", "mean"]).round(2))

clean["loai_ngay"] = np.where(clean["weekend"], "Cuối tuần", "Ngày thường")
clean["nhom"] = np.where(clean["promo"], "Có khuyến mãi", "Không khuyến mãi")
fig, ax = plt.subplots(figsize=(6, 3))
sns.boxplot(data=clean, x="loai_ngay", y="revenue", hue="nhom", ax=ax)
ax.set(xlabel="", ylabel="Doanh thu (triệu đồng)")
ax.legend(title="")
fig.tight_layout()`,
  },
]
