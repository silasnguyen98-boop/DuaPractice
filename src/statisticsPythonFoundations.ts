import type {StatisticsPythonLessonContent} from './statisticsPythonLessonTypes'

export const statisticsPythonFoundations: StatisticsPythonLessonContent[] = [
  {
    title: 'Tư duy thống kê: dữ liệu đại diện cho ai?',
    intro: 'Dưa Home có 500 phản hồi. Tỷ lệ hài lòng từ những người trả lời có đại diện cho toàn bộ khách không?',
    overview: {
      concept: 'Tư duy thống kê bắt đầu bằng việc xác định mình đang quan sát ai, muốn hiểu nhóm nào và cần đo điều gì.',
      why: 'Để biết dữ liệu cho phép kết luận về ai. Nếu mẫu bỏ sót một nhóm quan trọng, thu thêm nhiều dữ liệu theo cùng cách vẫn có thể cho kết luận sai.',
      steps: ['Đọc mẫu khảo sát 500 khách', 'Tính tỷ lệ chung từ từng kênh', 'Gộp kết quả hai kênh bằng Python'],
    },
    sections: [
      {title: 'Tổng thể, mẫu và một dòng dữ liệu', text: 'Tổng thể là nhóm khách Dưa Home muốn hiểu. Mẫu là 500 khách đã trả lời, mỗi người một dòng. Nếu đếm theo đơn hàng, khách mua nhiều lần sẽ được tính nhiều lần.'},
      {title: 'Loại biến quyết định cách đọc', text: 'Kênh mua là nhãn để chia nhóm, gọi là biến phân loại. Mức hài lòng từ 1 đến 5 có thứ tự, nhưng hai nấc chưa chắc cách đều. Số đơn và số tiền có thể cộng. Mã khách chỉ dùng để nhận diện, dù viết bằng số.'},
      {title: 'Mẫu lớn vẫn có thể bỏ sót khách', text: 'Nếu chủ yếu hỏi qua website, mẫu có thể thiếu khách cửa hàng. Lấy mẫu ngẫu nhiên ở mỗi kênh rồi gộp theo tỷ trọng khách thực tế nếu biết tỷ trọng đó.'},
    ],
    formulas: [
      {title: 'Tỷ lệ trong mẫu là trung bình của các giá trị 0 và 1', latex: String.raw`\begin{aligned}\hat p&=\frac{x}{n}=\frac{\sum_{i=1}^{n}y_i}{n}\\ y_i&\in\{0,1\}\end{aligned}`, explanation: 'p̂ là tỷ lệ ước tính từ mẫu. n là số phản hồi hợp lệ, x là số người hài lòng. Mỗi yᵢ bằng 1 nếu người đó hài lòng và bằng 0 nếu không. Cộng cột y để được x.'},
      {title: 'Gộp các kênh theo cơ cấu khách mục tiêu', latex: String.raw`\begin{gathered}\hat p_{\mathrm{weighted}}=\sum_{h=1}^{H}w_h\hat p_h\\ \sum_h w_h=1\end{gathered}`, explanation: 'Tính tỷ lệ riêng cho từng kênh h, rồi nhân với phần khách của kênh đó trong tổng thể. Chỉ dùng khi biết tỷ trọng và có lý do để tin mẫu trong từng kênh đại diện cho kênh đó.'},
    ],
    worked: {
      title: 'Đọc 500 phản hồi của Dưa Home',
      steps: ['Website có 260 người hài lòng trong 400 phản hồi, tức 65%. Cửa hàng có 50 trên 100, tức 50%.', 'Cộng hai nhóm, có 260 + 50 = 310 người hài lòng trên 500 người trả lời, tức 62%. Khách website chiếm 80% số người trả lời nên kéo tỷ lệ chung về phía 65%.'],
      conclusion: '62% là tỷ lệ trong mẫu. Nếu hai kênh thực tế có số khách bằng nhau và phản hồi đại diện cho từng kênh, tỷ lệ ước tính theo cơ cấu này là (65% + 50%) / 2 = 57,5%.',
    },
    example: `# Mỗi người hài lòng được ghi là 1.
answers = survey["satisfied"]
satisfied_count = answers.sum()
response_count = len(answers)
print(f"Tỷ lệ trong mẫu: {satisfied_count / response_count:.1%}")

by_channel = survey.groupby("channel")["satisfied"].agg(["sum", "count", "mean"])
print(by_channel.round(3))
print(f"Nếu hai kênh chiếm tỷ trọng bằng nhau: {by_channel['mean'].mean():.1%}")`,
    next: 'Sau khi biết dữ liệu đang nói về ai, bài tiếp dùng một nhóm đơn hàng để xem “đơn điển hình” có thay đổi không.',
  },
  {
    title: 'Thống kê mô tả: đơn hàng điển hình là bao nhiêu?',
    intro: 'Giá trị đơn trung bình tháng 2 tăng. Phần lớn đơn có tăng theo hay chỉ có một đơn rất lớn?',
    overview: {
      concept: 'Thống kê mô tả dùng vài con số để tóm tắt dữ liệu. Trung bình, trung vị, mốt và phân vị cho thấy những mặt khác nhau của cùng một nhóm đơn.',
      why: 'Để chọn con số tóm tắt đúng câu hỏi. Trung bình, trung vị và phân vị cho thấy những phần khác nhau của dữ liệu mà một chỉ số riêng lẻ có thể che mất.',
      steps: ['So năm đơn của tháng 2', 'Đọc công thức trung bình và phân vị', 'Chạy Python để so hai tháng'],
    },
    sections: [
      {title: 'Trung bình chia đều giá trị của các đơn', text: 'Trung bình cộng (mean) là tổng tiền chia số đơn. Một đơn rất lớn có thể kéo trung bình lên dù phần lớn đơn nhỏ đi.'},
      {title: 'Trung vị và phân vị trả lời câu hỏi về vị trí', text: 'Sắp đơn từ nhỏ đến lớn. Trung vị (median) ở giữa danh sách. Nếu có số đơn chẵn, lấy trung bình hai giá trị ở giữa. Phân vị là một mốc trong dãy đã sắp xếp. Phân vị 90 nằm về phía các đơn có giá cao. Với ít dữ liệu, mỗi cách ước lượng mốc này có thể cho kết quả khác nhau.'},
      {title: 'Giá trị phổ biến nhất có thể có nhiều đáp án', text: 'Mốt (mode) là giá trị xuất hiện nhiều nhất. Với tháng 1, các mức 120 và 130 nghìn cùng xuất hiện hai lần, nên có hai mốt. Mã kênh bán cũng có thể có mốt nhưng không có trung bình mang ý nghĩa kinh doanh.'},
    ],
    formulas: [
      {title: 'Trung bình cộng', latex: String.raw`\bar x = \frac{x_1+\cdots+x_n}{n}`, explanation: 'Mỗi x là số tiền của một đơn và n là số đơn. Kết quả vẫn mang đơn vị nghìn đồng.'},
      {title: 'Xem thêm cách pandas tính phân vị', optional: true, latex: String.raw`\begin{aligned}r&=(n-1)q,\quad j=\lfloor r\rfloor\\ d&=x_{(j+1)}-x_{(j)}\\ Q_q&=x_{(j)}+(r-j)d\end{aligned}`, explanation: 'Phân vị 90 dùng q = 0,9. Đánh số năm đơn từ 0 đến 4, rồi tính r = 4 × 0,9 = 3,6. Phần nguyên j = 3 cho đơn 120 nghìn. Đi thêm 60% khoảng cách d đến đơn 400 nghìn, ta được 288 nghìn. Nếu r là số nguyên, lấy trực tiếp giá trị ở vị trí r.'},
    ],
    worked: {
      title: 'Đọc 5 đơn tháng 2, đơn vị nghìn đồng',
      steps: ['Dãy đã sắp xếp là 90, 100, 110, 120, 400. Tổng là 820, nên trung bình là 164.', 'Đơn ở giữa là 110 nghìn, tức trung vị. Bốn trong năm đơn đều thấp hơn mức trung bình 164 nghìn.'],
      conclusion: 'Trung bình tăng từ 120 lên 164 nghìn, trong khi trung vị giảm từ 120 xuống 110 nghìn. Đơn 400 nghìn giúp giải thích hai chỉ số đi khác hướng.',
    },
    example: `summary = orders.groupby("month")["amount"].agg(["count", "sum", "mean", "median"])
summary["p90"] = orders.groupby("month")["amount"].quantile(0.9, interpolation="linear")
print(summary.round(2))
for month, group in orders.groupby("month"):
    print(month, "mốt:", group["amount"].mode().tolist())`,
    next: 'Trung bình và trung vị cho biết vị trí. Bài tiếp đo các đơn cách vị trí đó bao xa và nhóm nào biến động nhiều hơn.',
  },
  {
    title: 'Phương sai, độ lệch chuẩn, IQR và CV',
    intro: 'Dưa Home muốn so độ ổn định của giá trị đơn hàng giữa hai tháng.',
    overview: {
      concept: 'Độ biến động cho biết các giá trị nằm gần nhau hay trải rộng. Mỗi cách đo nhấn vào một phần khác nhau của dữ liệu.',
      why: 'Số trung bình chưa cho biết kết quả có ổn định không. Đo biến động giúp bạn đánh giá rủi ro và so độ ổn định giữa các nhóm có mức trung bình khác nhau.',
      steps: ['Đo khoảng cách giữa đơn và trung bình', 'Đọc phương sai, độ lệch chuẩn, IQR và CV', 'So độ biến động hai tháng bằng Python'],
    },
    sections: [
      {title: 'Bình phương khoảng cách rồi lấy căn', text: 'Đơn thấp hơn trung bình 20 nghìn và đơn cao hơn 20 nghìn cách trung bình như nhau. Nếu cộng −20 và +20, chúng triệt tiêu. Bình phương làm cả hai thành số dương và khiến điểm ở xa có ảnh hưởng lớn hơn. Cuối cùng lấy căn để kết quả lại có đơn vị nghìn đồng.'},
      {title: 'Vì sao mẫu chia cho n trừ 1?', text: 'Khi ước lượng phương sai tổng thể từ một mẫu ngẫu nhiên, ta dùng trung bình mẫu để tính sai lệch. Sau khi biết n − 1 sai lệch, sai lệch còn lại đã bị ràng buộc bởi tổng bằng 0. Mẫu số n − 1 hiệu chỉnh xu hướng đánh giá thấp phương sai. Nếu chỉ mô tả toàn bộ tập cần báo cáo, có thể chia cho n và ghi rõ.'},
      {title: 'Dùng thêm IQR và CV', text: 'IQR đo độ rộng của nửa giữa dữ liệu. CV cho biết độ lệch chuẩn chiếm bao nhiêu phần của trung bình. Dùng CV khi số đo có mốc 0 rõ nghĩa và trung bình dương, là một giá trị đủ xa 0.'},
    ],
    formulas: [
      {title: 'Phương sai và độ lệch chuẩn mẫu', latex: String.raw`\begin{aligned}s^2&=\frac{\sum_{i=1}^{n}(x_i-\bar x)^2}{n-1}\\ s&=\sqrt{s^2}\end{aligned}`, explanation: 's² có đơn vị nghìn đồng bình phương. s có đơn vị nghìn đồng và cho biết mức phân tán quanh trung bình. Cần ít nhất hai giá trị.'},
      {title: 'Độ rộng nửa giữa và độ biến động tương đối', latex: String.raw`\begin{aligned}\mathrm{IQR}&=Q_{0.75}-Q_{0.25}\\ \mathrm{CV}&=\frac{s}{\bar x}\end{aligned}`, explanation: 'IQR cùng đơn vị với số tiền. CV không có đơn vị và có thể viết dưới dạng phần trăm.'},
    ],
    worked: {
      title: 'Tính độ biến động của 5 đơn tháng 1',
      steps: [
        'Trừ trung bình 120 nghìn khỏi từng đơn. Ta được −20, 0, 0, 10 và 10. Bình phương rồi cộng, ta có 400 + 0 + 0 + 100 + 100 = 600.',
        'Có 5 đơn, nên công thức cho mẫu chia cho 5 − 1 = 4. Kết quả 600 / 4 = 150 gọi là phương sai mẫu.',
        'Lấy căn bậc hai của 150 để được độ lệch chuẩn 12,25 nghìn. Chia 12,25 cho trung bình 120 nghìn, ta được CV khoảng 10,2%.',
      ],
      conclusion: 'Lấy căn để độ lệch chuẩn có cùng đơn vị với giá trị đơn. Bật IQR trên hình để xem nửa giữa của hai tháng rộng bao nhiêu khi bớt chịu ảnh hưởng của đơn 400 nghìn.',
    },
    example: `grouped = orders.groupby("month")["amount"]
result = grouped.agg(["mean", "var", "std"])
result["iqr"] = grouped.quantile(0.75) - grouped.quantile(0.25)
result["cv_pct"] = 100 * result["std"] / result["mean"]
print(result.round(2))`,
    next: 'Bài sau dùng hình dạng phân phối để xem đơn 400 nghìn nên được gắn cờ như thế nào.',
  },
  {
    title: 'Phân phối, độ lệch, ngoại lệ và Z-score',
    intro: 'Dưa Home thấy một đơn 400 nghìn nằm xa các đơn còn lại. Khi nào nên gắn cờ để tra lại?',
    overview: {
      concept: 'Phân phối là cách các giá trị trải ra. Nó cho thấy phần lớn dữ liệu nằm ở đâu và điểm nào cách xa các điểm còn lại.',
      why: 'Hình dạng dữ liệu giúp bạn chọn cách tóm tắt và phương pháp thống kê phù hợp. Bạn cũng biết điểm bất thường nào cần xác minh trước khi sửa hoặc loại.',
      steps: ['Tìm vị trí của đơn 400 nghìn', 'Đặt mốc bằng Z-score và IQR', 'Vẽ các đơn hàng bằng Python'],
    },
    sections: [
      {title: 'Nhìn hình dạng trước khi giả định phân phối chuẩn', text: 'Phân phối cho biết các giá trị nằm tập trung ở đâu. Phân phối chuẩn có hình chuông đối xứng. Nếu trên biểu đồ có nhiều đơn nhỏ ở trái và vài đơn lớn ở xa bên phải, ta nói dữ liệu có đuôi phải dài. Năm đơn chưa đủ để xác nhận hình dạng.'},
      {title: 'Hai cách gắn cờ một điểm bất thường', text: 'Z-score đo một điểm cách trung bình bao nhiêu độ lệch chuẩn. Nếu một điểm rất lớn đồng thời kéo trung bình và độ lệch chuẩn lên, Z-score của chính điểm đó có thể không quá lớn. Hàng rào IQR dùng phần giữa dữ liệu nên ít nhạy với đuôi hơn.'},
      {title: 'Gắn cờ rồi tra lại đơn hàng', text: 'Tra mã đơn và chứng từ để biết đây là đơn lớn thật, đơn sai đơn vị hay dòng bị lặp. Nếu số liệu thay đổi nhiều khi bỏ đơn, báo cả hai kết quả.'},
    ],
    formulas: [
      {title: 'Một độ lệch chuẩn trong phân phối chuẩn', latex: String.raw`P(\mu-\sigma\le X\le\mu+\sigma)\approx 0.683`, explanation: 'Nếu X có phân phối chuẩn với trung bình μ và độ lệch chuẩn σ, khoảng 68,3% giá trị nằm trong một độ lệch chuẩn quanh trung bình. Tỷ lệ này phụ thuộc vào dạng chuẩn. Không dùng nó để suy ra tỷ lệ của mọi tập đơn hàng.'},
      {title: 'Chuẩn hóa theo độ lệch chuẩn', latex: String.raw`z=\frac{x-\bar x}{s}`, explanation: 'Nếu z = 2, giá trị lớn hơn trung bình mẫu 2 độ lệch chuẩn. Chỉ tính được khi s > 0. Z-score không tự cho biết điểm hiếm đến đâu nếu chưa có giả định về phân phối.'},
      {title: 'Hàng rào IQR', latex: String.raw`\begin{aligned}L&=Q_1-1.5\,\mathrm{IQR}\\ U&=Q_3+1.5\,\mathrm{IQR}\end{aligned}`, explanation: 'Điểm nhỏ hơn L hoặc lớn hơn U được gắn cờ để kiểm tra. Hệ số 1,5 là một quy ước mô tả phổ biến, không phải điều kiện xóa dữ liệu.'},
    ],
    worked: {
      title: 'Đơn 400 nghìn cách các đơn còn lại bao xa?',
      steps: ['Phần giữa các đơn tháng 2 nằm từ 100 đến 120 nghìn, rộng 20 nghìn. Một cách đặt mốc kiểm tra là cộng thêm 1,5 × 20 vào 120, được 150 nghìn. Đơn 400 nghìn vượt mốc này.', 'So với trung bình 164 nghìn, đơn này cao hơn 236 nghìn. Chia 236 cho độ lệch chuẩn 132,40 nghìn, ta được khoảng 1,78 độ lệch chuẩn. Con số 1,78 đó gọi là Z-score.'],
      conclusion: 'Hai quy tắc dùng hai mốc khác nhau. Gắn cờ đơn 400 nghìn để kiểm tra, sau đó mới quyết định giữ hay sửa dữ liệu.',
    },
    example: `import matplotlib.pyplot as plt
import seaborn as sns

feb = orders.loc[orders["month"] == "Tháng 2", "amount"]
q1, q3 = feb.quantile([0.25, 0.75])
upper = q3 + 1.5 * (q3 - q1)
print(f"Biên trên IQR: {upper:.0f} nghìn đồng")
print(f"Z-score của đơn lớn nhất: {(feb.max() - feb.mean()) / feb.std():.2f}")
print(f"Độ lệch mẫu: {feb.skew():.2f}")

fig, ax = plt.subplots(figsize=(6, 3))
sns.boxplot(data=orders, x="amount", y="month", ax=ax)
sns.stripplot(data=orders, x="amount", y="month", jitter=False, color="#23634a", ax=ax)
ax.set(xlabel="Giá trị đơn (nghìn đồng)", ylabel="", title="Đơn hàng Dưa Home")
fig.tight_layout()`,
    next: 'Một đơn lớn làm thay đổi số tóm tắt. Bài sau đổi sang tỷ lệ mua để xem kết quả thay đổi thế nào khi ta chỉ nhìn một nhóm khách.',
  },
  {
    title: 'Xác suất có điều kiện và định lý Bayes',
    intro: 'Dưa Home muốn đọc hai tỷ lệ. Trong nhóm xem phí, bao nhiêu người mua? Trong nhóm mua, bao nhiêu người xem phí?',
    overview: {
      concept: 'Xác suất có điều kiện là tỷ lệ trong một nhóm đã biết thông tin. Định lý Bayes giúp đổi chiều câu hỏi giữa hai sự kiện.',
      why: 'Để chọn đúng mẫu số khi so tỷ lệ giữa các nhóm và cập nhật dự đoán khi biết thêm thông tin. Đảo chiều điều kiện có thể đổi nghĩa cả kết luận.',
      steps: ['So hai câu hỏi dùng cùng 120 người', 'Đọc cách Bayes đổi mẫu số', 'Đếm các nhóm khách trong Python'],
    },
    sections: [
      {title: 'Mỗi câu hỏi chọn một mẫu số', text: 'Hai câu hỏi có cùng tử số là số người vừa xem phí vừa mua. Mẫu số của câu hỏi đầu là số người đã xem phí. Mẫu số của câu hỏi sau là số người đã mua.'},
      {title: 'Bayes đổi chiều nhờ tỷ lệ nền', text: 'Tỷ lệ nền là tỷ lệ của sự kiện trước khi biết thông tin mới. Bayes chuyển từ “trong số người mua, bao nhiêu người xem phí giao hàng?” sang “trong số người xem phí giao hàng, bao nhiêu người mua?”. Phép chuyển dùng tỷ lệ mua và tỷ lệ xem phí của toàn bộ mẫu.'},
      {title: 'Dùng cho dự báo, thận trọng với nguyên nhân', text: 'Khách có ý định mua có thể chủ động xem phí giao hàng. Chênh lệch tỷ lệ giữa hai nhóm giúp nhận ra hành vi đi kèm mua hàng. Muốn biết việc hiển thị phí sớm có làm tăng mua, Dưa Home cần thử nghiệm có phân nhóm.'},
    ],
    formulas: [
      {title: 'Xác suất có điều kiện', latex: String.raw`P(A\mid B)=\frac{P(A\cap B)}{P(B)}`, explanation: 'A là mua hàng, B là mở phần phí giao hàng. Mẫu số P(B) giới hạn phép tính vào nhóm đã mở và phải lớn hơn 0.'},
      {title: 'Định lý Bayes', latex: String.raw`P(A\mid B)=\frac{P(B\mid A)\,P(A)}{P(B)}`, explanation: 'Nhân tỷ lệ mở ở người mua với tỷ lệ mua của cả mẫu để ra tỷ lệ vừa mở vừa mua. Sau đó chia cho tỷ lệ mở của cả mẫu.'},
    ],
    worked: {
      title: 'Hai cách đọc cùng 120 người',
      steps: ['Trong 4.000 người, có 356 người mua và 800 người mở thông tin giao hàng. Có 120 người làm cả hai.', 'Trong nhóm đã mở, tỷ lệ mua là 120 / 800 = 15%. Trong nhóm đã mua, tỷ lệ đã mở là 120 / 356 ≈ 33,7%.'],
      conclusion: '15% dùng nhóm xem phí làm mẫu số. 33,7% dùng nhóm người mua làm mẫu số. Cả hai đều đúng cho câu hỏi của mình.',
    },
    example: `bought = visits["purchased"].eq(1)
opened = visits["viewed_shipping"].eq(1)
joint = (bought & opened).sum()
print(pd.crosstab(opened, bought, rownames=["Đã mở"], colnames=["Đã mua"]))
print(f"P(mua | mở) = {joint / opened.sum():.1%}")
print(f"P(mở | mua) = {joint / bought.sum():.1%}")
print(f"Kiểm tra bằng Bayes: {(joint / bought.sum()) * bought.mean() / opened.mean():.1%}")`,
    next: 'Hai tỷ lệ đều đến từ dữ liệu đã quan sát. Bài sau dùng khảo sát hài lòng để xem số liệu có thể dao động bao nhiêu nếu lấy mẫu khác.',
  },
  {
    title: 'Lấy mẫu, định lý giới hạn trung tâm và khoảng tin cậy',
    intro: 'Khảo sát cho tỷ lệ hài lòng 62%. Nếu lấy mẫu khác, con số có thể dao động bao nhiêu?',
    overview: {
      concept: 'Thống kê suy luận dùng mẫu để ước lượng điều chưa biết về tổng thể. Khoảng tin cậy thể hiện độ bất định do lấy mẫu.',
      why: 'Để báo mức ước lượng cùng độ bất định của nó. Khoảng tin cậy giúp người đọc biết dữ liệu hỗ trợ kết luận đến đâu và khi nào cần thu thêm mẫu.',
      steps: ['Tính khoảng quanh tỷ lệ 62%', 'Đọc sai số chuẩn và khoảng tin cậy', 'Thử hai cỡ mẫu trong Python'],
    },
    sections: [
      {title: 'Một mẫu cho một ước lượng', text: 'Một mẫu 500 người khác có thể cho 60% hoặc 64%. Sai số chuẩn (standard error) đo độ dao động của tỷ lệ qua nhiều mẫu lấy theo cùng cách.'},
      {title: 'Định lý giới hạn trung tâm nói về các trung bình mẫu', text: 'Hãy tưởng tượng lấy nhiều mẫu cùng cỡ và mỗi lần tính một trung bình. Định lý nói rằng khi mỗi mẫu đủ lớn, biểu đồ của các trung bình đó sẽ gần hình chuông. Kết quả cần các quan sát độc lập, đến từ cùng một phân phối có phương sai hữu hạn.'},
      {title: 'Đọc khoảng tin cậy 95%', text: 'Nếu lặp lại việc lấy mẫu và dựng khoảng theo cùng phương pháp, khoảng 95% các khoảng sẽ chứa giá trị thật khi các giả định phù hợp. Lấy nhiều phản hồi hơn giúp giảm dao động ngẫu nhiên. Mẫu tự chọn hoặc bỏ sót một nhóm khách vẫn cần được sửa từ cách lấy mẫu.'},
    ],
    formulas: [
      {title: 'Sai số chuẩn của trung bình và tỷ lệ', latex: String.raw`\begin{aligned}\widehat{\mathrm{SE}}(\bar X)&=\frac{s}{\sqrt n}\\ \widehat{\mathrm{SE}}(\hat p)&=\sqrt{\frac{\hat p(1-\hat p)}{n}}\end{aligned}`, explanation: 's đo độ phân tán của quan sát. n là cỡ mẫu. Khi các quan sát độc lập, tăng n gấp bốn làm sai số chuẩn giảm khoảng một nửa nếu độ biến động giữ nguyên.'},
      {title: 'Khoảng tin cậy xấp xỉ 95% cho tỷ lệ', latex: String.raw`\hat p\;\pm\;1.96\sqrt{\frac{\hat p(1-\hat p)}{n}}`, explanation: 'Dùng xấp xỉ chuẩn khi mẫu phù hợp và đủ cả số người có lẫn không có kết quả đang đo. Với tỷ lệ sát 0 hoặc 1, nên dùng khoảng Wilson hoặc phương pháp thích hợp với dữ liệu.'},
      {title: 'Xem thêm khoảng tin cậy t cho trung bình', optional: true, latex: String.raw`\bar x\;\pm\;t_{0.975,n-1}\frac{s}{\sqrt n}`, explanation: 'Dùng hệ số t khi ước lượng độ lệch chuẩn từ mẫu. Để áp dụng tốt, cần quan sát độc lập và dữ liệu đủ gần chuẩn ở mẫu nhỏ, hoặc có mẫu đủ lớn để trung bình mẫu gần chuẩn.'},
    ],
    worked: {
      title: 'Tính độ rộng khoảng quanh 62%',
      steps: ['310 / 500 cho tỷ lệ 62%. Nếu 500 người là một mẫu ngẫu nhiên phù hợp, sai số chuẩn của tỷ lệ là khoảng 2,17 điểm phần trăm. Con số đó đến từ căn bậc hai của 0,62 × 0,38 / 500.', 'Để dựng khoảng 95% theo cách này, lấy 1,96 lần sai số chuẩn, khoảng 4,25 điểm phần trăm. Trừ và cộng vào 62% cho hai đầu khoảng là 57,7% và 66,3%.'],
      conclusion: 'Đây là độ bất định do lấy mẫu dưới giả định mẫu phù hợp. Nếu 500 phản hồi chủ yếu đến từ website, hãy nói rõ hạn chế này trước khi nói về toàn bộ khách.',
    },
    example: `import matplotlib.pyplot as plt
from scipy import stats

p = survey["satisfied"].mean()
n = len(survey)
se = np.sqrt(p * (1 - p) / n)
margin = stats.norm.ppf(0.975) * se
print(f"Khoảng xấp xỉ 95%: [{p - margin:.1%}, {p + margin:.1%}]")

simulation = np.random.default_rng(12)
fig, ax = plt.subplots(figsize=(6, 3))
for size in [10, 50]:
    draws = simulation.choice(orders["amount"], size=(2500, size), replace=True)
    means = draws.mean(axis=1)
    print(f"n = {size}: độ lệch chuẩn các trung bình mẫu = {means.std():.2f}")
    ax.hist(means, bins=np.linspace(70, 320, 34), alpha=0.55, label=f"n = {size}")
ax.set(xlabel="Trung bình mỗi mẫu (nghìn đồng)", ylabel="Số mẫu")
ax.legend()
fig.tight_layout()`,
    next: 'Khoảng tin cậy cho biết mức độ bất định của một ước lượng. Bài sau xét một câu hỏi cụ thể hơn: hai nhóm có đủ bằng chứng để nói là khác nhau không?',
  },
]
