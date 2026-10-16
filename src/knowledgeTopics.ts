import sqlBeginnerData from './sqlBeginnerTopics.json'
import pythonFoundationData from './pythonFoundationTopics.json'
export type KnowledgeTopic = {
 dataTopicId?: string; dataColumns?: Partial<Record<string, string[]>>; visualSteps?: string[][]; businessCase?: { title: string; context: string; approach: string; outcome: string }; walkthrough?: string[]; exercise?: string; sqlServerTables?: string[]; sqlServerLessonId?: string; id: string; language: 'python' | 'sql'; title: string; category: string; intro: string
 sections: {title: string; text: string; code?: string}[]; example: string; notes: string[]
 stages: {title: string; detail: string}[]
}
type StatisticsLesson = {
  id: string; title: string; category: string; intro: string
  business: string; concept: string; practical: string; example: string; notes: string[]
}

const statisticsLessons: StatisticsLesson[] = [
  {
    id: 'statistics-01', title: 'Vì sao Data Analyst cần hiểu xác suất thống kê?', category: 'Nền tảng thống kê',
    intro: 'Thống kê giúp Data Analyst mô tả dữ liệu, định lượng sự không chắc chắn và đưa ra kết luận có căn cứ thay vì chỉ nhìn vào một con số.',
    business: 'Doanh thu tháng này tăng 8%. Mức tăng đó phản ánh xu hướng thật hay chỉ là dao động ngẫu nhiên của một tháng?',
    concept: 'Thống kê mô tả tóm tắt dữ liệu đã quan sát; thống kê suy luận dùng mẫu để ước lượng hoặc kiểm định về tổng thể. Một chỉ số đơn lẻ không cho biết cách lấy mẫu, độ biến động, cỡ mẫu hay yếu tố gây nhiễu.',
    practical: 'Bảng doanh thu dưới đây cho thấy tổng và trung bình tuần. Đây là mô tả dữ liệu, chưa chứng minh doanh thu tương lai sẽ tiếp tục tăng.',
    example: "revenue_by_week = [980, 1010, 995, 1215]\nmean_revenue = sum(revenue_by_week) / len(revenue_by_week)\nchange = (revenue_by_week[-1] - revenue_by_week[0]) / revenue_by_week[0]\nprint(f'Trung bình tuần: {mean_revenue:.0f}')\nprint(f'Thay đổi từ tuần đầu đến tuần cuối: {change:.1%}')",
    notes: ['Không kết luận nguyên nhân từ một thống kê mô tả.', 'Luôn xem định nghĩa chỉ số, khoảng thời gian, cỡ mẫu và độ biến động.'],
  },
  {
    id: 'statistics-02', title: 'Population, Sample và Sampling Bias: Dữ liệu có đại diện cho thực tế?', category: 'Nền tảng thống kê',
    intro: 'Kết luận từ mẫu chỉ đáng tin khi biết mẫu được lấy từ đâu và nhóm nào có thể đã bị bỏ sót.',
    business: 'Khảo sát trong ứng dụng cho thấy 90% khách hàng hài lòng. Con số đó đại diện cho cả khách hàng, hay chỉ những người vẫn dùng ứng dụng?',
    concept: 'Population là toàn bộ đối tượng cần hiểu; sample là phần được quan sát. Lấy mẫu ngẫu nhiên đơn, phân tầng và cụm có mục đích khác nhau. Sampling bias xuất hiện khi cơ hội được chọn liên quan đến đặc điểm đang đo; tăng cỡ mẫu không tự sửa được thiên lệch này.',
    practical: 'Khảo sát tự nguyện chỉ thu được phản hồi của người chủ động trả lời. So sánh thành phần người trả lời với toàn bộ khách hàng trước khi khái quát kết quả.',
    example: "customers = [\n    {'segment': 'active', 'satisfied': 1},\n    {'segment': 'active', 'satisfied': 1},\n    {'segment': 'active', 'satisfied': 0},\n    {'segment': 'churned', 'satisfied': 0},\n]\nrespondents = [customer for customer in customers if customer['segment'] == 'active']\nresponse_rate = sum(customer['satisfied'] for customer in respondents) / len(respondents)\npopulation_rate = sum(customer['satisfied'] for customer in customers) / len(customers)\nprint(f'Tỷ lệ trong nhóm phản hồi: {response_rate:.0%}')\nprint(f'Tỷ lệ trong toàn bộ nhóm minh họa: {population_rate:.0%}')",
    notes: ['Mẫu lớn nhưng tự chọn vẫn có thể thiên lệch.', 'Ghi rõ khung lấy mẫu, tỷ lệ không phản hồi và nhóm bị loại.'],
  },
  {
    id: 'statistics-03', title: 'Các loại dữ liệu và cách đo lường trong thống kê', category: 'Nền tảng thống kê',
    intro: 'Kiểu dữ liệu và thang đo quyết định phép tổng hợp, biểu đồ và kiểm định nào có ý nghĩa.',
    business: 'Mã gói dịch vụ 1, 2, 3 là số để tính trung bình, hay chỉ là nhãn cho các nhóm Basic, Plus, Premium?',
    concept: 'Categorical gồm nominal không có thứ tự và ordinal có thứ tự. Numerical gồm discrete đếm được và continuous đo trên một khoảng. Thang interval có khoảng cách nhưng không có số 0 tuyệt đối; ratio có số 0 mang ý nghĩa không có đại lượng. Mã số danh mục không biến dữ liệu phân loại thành số đo.',
    practical: 'Phân loại vài trường thường gặp trước khi chọn thống kê: doanh thu là ratio liên tục, số đơn là ratio rời rạc, mức hài lòng là ordinal, kênh mua là nominal.',
    example: "columns = {\n    'channel': ('categorical', 'nominal'),\n    'satisfaction': ('categorical', 'ordinal'),\n    'order_count': ('numerical', 'discrete, ratio'),\n    'revenue': ('numerical', 'continuous, ratio'),\n}\nfor name, (kind, scale) in columns.items():\n    print(f'{name}: {kind} | {scale}')",
    notes: ['Không tính mean trên mã danh mục tùy tiện.', 'Kiểm tra đơn vị, cách mã hóa và ý nghĩa của giá trị 0.'],
  },
  {
    id: 'statistics-04', title: 'Mean, Median, Mode: Khi nào giá trị trung bình đánh lừa bạn?', category: 'Thống kê mô tả & EDA',
    intro: 'Mean, median và mode trả lời những câu hỏi khác nhau; phân phối và outlier quyết định chỉ số nào đại diện tốt hơn.',
    business: 'Lương trung bình công ty cao nhưng phần lớn nhân viên nhận thấp hơn nhiều: một vài mức lương rất cao đã kéo mean lên.',
    concept: 'Mean dùng mọi giá trị nhưng nhạy với ngoại lệ. Median là giá trị giữa sau khi sắp xếp nên vững hơn với phân phối lệch. Mode là giá trị hoặc nhóm xuất hiện thường xuyên nhất, hữu ích cả với dữ liệu phân loại.',
    practical: 'Với dãy lương minh họa, so sánh mean và median trước khi mô tả mức lương điển hình; báo cáo thêm phân vị nếu cần hiểu chênh lệch.',
    example: "from statistics import mean, median, multimode\nsalaries_million = [12, 13, 14, 15, 16, 80]\nprint('Mean:', mean(salaries_million))\nprint('Median:', median(salaries_million))\nprint('Mode:', multimode(salaries_million))",
    notes: ['Median không thay thế mean trong mọi bài toán; tổng doanh thu vẫn cần phép cộng.', 'Nêu rõ đơn vị phân tích và cách xử lý giá trị thiếu.'],
  },
  {
    id: 'statistics-05', title: 'Variance, Standard Deviation và Percentile: Dữ liệu biến động như thế nào?', category: 'Thống kê mô tả & EDA',
    intro: 'Đo độ phân tán để biết một mức trung bình có đại diện cho dữ liệu hay đang che giấu chênh lệch lớn.',
    business: 'Hai cửa hàng có cùng doanh thu trung bình nhưng một cửa hàng biến động mạnh hơn, khiến kế hoạch tồn kho rủi ro hơn.',
    concept: 'Variance là trung bình bình phương độ lệch; standard deviation đưa độ phân tán về cùng đơn vị với dữ liệu. Percentile chia vị trí trong phân phối; IQR = Q3 − Q1 và quy tắc 1.5 × IQR giúp gắn cờ điểm xa, không tự chứng minh đó là lỗi.',
    practical: 'Dùng tứ phân vị, IQR và các ngưỡng ngoại lệ để rà soát đơn hàng. Histogram cho hình dạng phân phối; boxplot tóm tắt median, quartile và điểm bị gắn cờ.',
    example: "from statistics import median, pstdev, quantiles\norders = [18, 20, 21, 22, 24, 25, 27, 29, 31, 120]\nq1, q2, q3 = quantiles(orders, n=4, method='inclusive')\niqr = q3 - q1\nlower_fence = q1 - 1.5 * iqr\nupper_fence = q3 + 1.5 * iqr\noutliers = [value for value in orders if value < lower_fence or value > upper_fence]\nprint(f'Median: {median(orders)}, population SD: {pstdev(orders):.1f}')\nprint(f'Q1: {q1:.1f}, Q3: {q3:.1f}, IQR: {iqr:.1f}')\nprint('Điểm cần rà soát:', outliers)",
    notes: ['Phân biệt độ lệch chuẩn mẫu và tổng thể.', 'Ngoại lệ có thể là giao dịch thật; kiểm tra nguồn và quy tắc nghiệp vụ trước khi loại.'],
  },
  {
    id: 'statistics-06', title: 'Correlation và Causation: Tương quan có phải quan hệ nhân quả?', category: 'Thống kê mô tả & EDA',
    intro: 'Tương quan đo mức độ hai biến cùng thay đổi, nhưng không tự cho biết biến nào gây ra biến nào.',
    business: 'Ngân sách quảng cáo và doanh thu cùng tăng. Có thể quảng cáo tạo thêm doanh thu, nhưng mùa cao điểm cũng có thể làm cả hai tăng.',
    concept: 'Pearson đo quan hệ tuyến tính trên số; Spearman đo tương quan thứ hạng và phù hợp hơn với quan hệ đơn điệu hoặc dữ liệu thứ bậc. Biến gây nhiễu, chiều nhân quả ngược và Simpson’s paradox có thể làm kết luận gộp khác kết luận theo nhóm.',
    practical: 'Tính Pearson cho dữ liệu minh họa để thấy một con số tương quan. Muốn ước lượng tác động quảng cáo, cần thiết kế thử nghiệm hoặc phương pháp nhân quả và kiểm soát giả định.',
    example: "from math import sqrt\nad_spend = [1, 2, 3, 4, 5]\nsales = [12, 15, 19, 21, 26]\nmean_x = sum(ad_spend) / len(ad_spend)\nmean_y = sum(sales) / len(sales)\ncovariance = sum((x - mean_x) * (y - mean_y) for x, y in zip(ad_spend, sales))\nstd_x = sqrt(sum((x - mean_x) ** 2 for x in ad_spend))\nstd_y = sqrt(sum((y - mean_y) ** 2 for y in sales))\npearson_r = covariance / (std_x * std_y)\nprint(f'Pearson r = {pearson_r:.3f}')\nprint('Tương quan không xác nhận tác động nhân quả.')",
    notes: ['Một tương quan cao vẫn có thể do xu hướng thời gian hoặc biến thứ ba.', 'Luôn vẽ dữ liệu và kiểm tra nhóm con trước khi diễn giải hệ số.'],
  },
  {
    id: 'statistics-07', title: 'Xác suất cơ bản và xác suất có điều kiện trong Data Analytics', category: 'Xác suất & phân phối',
    intro: 'Xác suất biểu diễn mức độ bất định; xác suất có điều kiện cập nhật đánh giá khi biết thêm thông tin.',
    business: 'Một cảnh báo gian lận có độ chính xác cao nghe có vẻ thuyết phục, nhưng cần biết tỷ lệ gian lận nền và xác suất giao dịch thật sự gian lận khi có cảnh báo.',
    concept: 'Với biến cố A và B, P(A|B) = P(A ∩ B)/P(B). Biến cố độc lập thỏa P(A ∩ B) = P(A)P(B). Quy tắc Bayes đảo điều kiện bằng cách kết hợp xác suất nền và độ chính xác của tín hiệu.',
    practical: 'Tính xác suất gian lận khi hệ thống gắn cờ, giả sử tỷ lệ gian lận 1%, độ nhạy 90% và tỷ lệ dương tính giả 5%.',
    example: "fraud_rate = 0.01\nsensitivity = 0.90\nfalse_positive_rate = 0.05\nflag_rate = sensitivity * fraud_rate + false_positive_rate * (1 - fraud_rate)\nfraud_given_flag = sensitivity * fraud_rate / flag_rate\nprint(f'P(gian lận | bị gắn cờ) = {fraud_given_flag:.1%}')",
    notes: ['Không nhầm P(A|B) với P(B|A).', 'Dùng xác suất nền từ đúng population và khoảng thời gian triển khai.'],
  },
  {
    id: 'statistics-08', title: 'Normal, Binomial và Poisson: Những phân phối DA cần biết', category: 'Xác suất & phân phối',
    intro: 'Phân phối mô tả các giá trị có thể xảy ra và xác suất tương ứng, từ đó giúp mô hình hóa câu hỏi kinh doanh.',
    business: 'Số đơn thành công trong 20 lượt truy cập khác với số ticket hỗ trợ đến trong một giờ; chọn phân phối theo cơ chế sinh dữ liệu.',
    concept: 'Normal liên tục, đối xứng quanh mean; Binomial đếm số thành công trong n phép thử độc lập cùng xác suất p; Poisson đếm sự kiện trong một khoảng với tốc độ trung bình λ. Đây là mô hình với giả định, không phải nhãn mặc định cho mọi dữ liệu.',
    practical: 'Tính xác suất có đúng 2 đơn thành công trong 5 lượt với tỷ lệ chuyển đổi 20% bằng Binomial; ví dụ Poisson bên dưới tính xác suất đúng 2 ticket khi λ = 3.',
    example: "from math import comb, exp, factorial\nn, p, successes = 5, 0.20, 2\nbinomial_probability = comb(n, successes) * p ** successes * (1 - p) ** (n - successes)\nrate, arrivals = 3, 2\npoisson_probability = exp(-rate) * rate ** arrivals / factorial(arrivals)\nprint(f'Binomial P(X=2): {binomial_probability:.3f}')\nprint(f'Poisson P(X=2): {poisson_probability:.3f}')\nprint('Normal thường mô tả biến liên tục quanh một giá trị trung tâm.')",
    notes: ['Kiểm tra tính độc lập và tính ổn định của xác suất hoặc tốc độ.', 'Dữ liệu đếm có nhiều số 0 hay phương sai lớn hơn mean có thể không phù hợp Poisson cơ bản.'],
  },
  {
    id: 'statistics-09', title: 'Central Limit Theorem: Vì sao chúng ta có thể suy luận từ mẫu?', category: 'Xác suất & phân phối',
    intro: 'Phân phối của trung bình mẫu thường gần normal khi cỡ mẫu đủ lớn và các điều kiện phù hợp, ngay cả khi dữ liệu gốc không normal.',
    business: 'Một mẫu đơn hàng có phân phối lệch; vì sao khoảng tin cậy cho doanh thu trung bình vẫn thường dựa trên phân phối lấy mẫu?',
    concept: 'Luật số lớn nói trung bình mẫu hội tụ về kỳ vọng khi số quan sát tăng. Central Limit Theorem mô tả hình dạng phân phối lấy mẫu của trung bình; standard error xấp xỉ s/√n đo độ dao động giữa các trung bình mẫu, không phải độ phân tán từng quan sát.',
    practical: 'Chia dữ liệu đơn hàng thành các mẫu minh họa và xem trung bình từng mẫu ổn định hơn dữ liệu thô như thế nào. Với dữ liệu đuôi nặng, phụ thuộc hoặc cỡ mẫu nhỏ, cần thận trọng.',
    example: "from random import Random\nfrom statistics import mean, stdev\nfrom math import sqrt\nrandom = Random(42)\nfor n in [1, 5, 30, 100]:\n    sample_means = [mean(random.expovariate(1) for _ in range(n)) for _ in range(1200)]\n    print(f'n={n:3}: mean các mean={mean(sample_means):.3f}, SD các mean={stdev(sample_means):.3f}, SE lý thuyết={1/sqrt(n):.3f}')\nprint('Tổng thể Exponential(1): mean=1, SD=1; CLT nói về phân phối mean, không biến dữ liệu gốc thành Normal.')",
    notes: ['Không có một ngưỡng cỡ mẫu áp dụng cho mọi phân phối.', 'Các quan sát phụ thuộc hoặc mẫu thiên lệch không được CLT tự khắc phục.'],
  },
  {
    id: 'statistics-10', title: 'Confidence Interval: Khoảng tin cậy 95% thực sự có nghĩa gì?', category: 'Thống kê suy luận & kiểm định',
    intro: 'Khoảng tin cậy thể hiện độ bất định của một ước lượng theo phương pháp lấy mẫu và các giả định đã chọn.',
    business: 'Tỷ lệ chuyển đổi quan sát là 12%. Khoảng tin cậy giúp phân biệt độ chính xác của ước lượng này giữa 100 và 10.000 lượt truy cập.',
    concept: 'Khoảng tin cậy 95% là quy trình mà nếu lặp lấy mẫu và dựng khoảng theo cùng phương pháp, khoảng 95% các khoảng sẽ bao phủ tham số thật. Không diễn giải thành xác suất 95% tham số cố định nằm trong khoảng đã tính. Margin of error phụ thuộc standard error và mức tin cậy.',
    practical: 'Dùng xấp xỉ normal cho một tỷ lệ: p̂ ± 1.96 × √(p̂(1−p̂)/n). Với mẫu nhỏ hoặc tỷ lệ sát 0/1, nên chọn phương pháp khoảng phù hợp hơn.',
    example: "from math import sqrt\nconversions, visitors = 120, 1000\nrate = conversions / visitors\nmargin = 1.96 * sqrt(rate * (1 - rate) / visitors)\nprint(f'Tỷ lệ chuyển đổi: {rate:.1%}')\nprint(f'CI 95% xấp xỉ: [{rate - margin:.1%}, {rate + margin:.1%}]')\nprint('Đây là xấp xỉ Wald; cần kiểm tra điều kiện và chọn phương pháp phù hợp.')",
    notes: ['Khoảng hẹp hơn không đồng nghĩa với ít bias hơn.', 'Nêu phương pháp, cỡ mẫu, mức tin cậy và đơn vị phân tích.'],
  },
  {
    id: 'statistics-11', title: 'Hypothesis Testing và P-value: Khi nào một kết quả có ý nghĩa thống kê?', category: 'Thống kê suy luận & kiểm định',
    intro: 'Kiểm định giả thuyết đánh giá mức độ tương thích của dữ liệu với giả thuyết không, chứ không đo xác suất giả thuyết đó đúng.',
    business: 'Một chiến dịch cho thấy chuyển đổi tăng. P-value giúp định lượng mức độ bất thường của kết quả nếu không có khác biệt thật, dưới mô hình kiểm định.',
    concept: 'H0 là giả thuyết không khác biệt; H1 là phương án cần đánh giá. P-value là xác suất quan sát kết quả hiện tại hoặc cực đoan hơn khi H0 và giả định mô hình đúng. Type I error bác bỏ H0 đúng; Type II error bỏ lỡ hiệu ứng. Ý nghĩa thống kê khác ý nghĩa thực tiễn.',
    practical: 'Chuyển p-value sang bối cảnh: p nhỏ không cho biết hiệu ứng lớn, không sửa thiết kế sai và không thay thế khoảng tin cậy hay quyết định kinh doanh.',
    example: "from math import erfc, sqrt\nz_score = 2.17\np_value_two_sided = erfc(abs(z_score) / sqrt(2))\nalpha = 0.05\nprint(f'p-value hai phía xấp xỉ: {p_value_two_sided:.4f}')\nprint('Bác bỏ H0 ở mức 0.05:', p_value_two_sided < alpha)\nprint('P-value không phải xác suất H0 đúng.')",
    notes: ['Chọn giả thuyết, chiều kiểm định và mức alpha trước khi xem kết quả.', 'Báo cáo effect size và khoảng tin cậy; lưu ý kiểm định nhiều lần.'],
  },
  {
    id: 'statistics-12', title: 'T-test, Chi-square, ANOVA: Chọn phép kiểm định thống kê nào?', category: 'Thống kê suy luận & kiểm định',
    intro: 'Chọn kiểm định theo câu hỏi, kiểu biến, cấu trúc mẫu và các giả định; không chọn chỉ vì tên kiểm định quen thuộc.',
    business: 'Cần so sánh giá trị đơn hàng giữa hai nhóm, tỷ lệ mua hàng giữa các kênh, hay doanh thu trung bình giữa bốn chiến dịch?',
    concept: 'T-test thường so sánh trung bình giữa hai nhóm; Chi-square kiểm tra liên hệ giữa biến phân loại hoặc độ phù hợp tần suất; ANOVA so sánh trung bình từ ba nhóm trở lên. Kiểm tra độc lập, phân phối phần dư, phương sai và cách lấy mẫu; ANOVA có kết quả tổng thể không chỉ ra cặp nhóm nào khác.',
    practical: 'Bắt đầu bằng cách viết rõ outcome và nhóm so sánh. Với outcome nhị phân, so sánh tỷ lệ có thể phù hợp hơn t-test; với quan sát ghép cặp cần phương pháp phản ánh cặp.',
    example: "from scipy import stats\nA = [18, 20, 19, 21]\nB = [22, 23, 21, 24]\nC = [19, 18, 20, 19]\nt = stats.ttest_ind(A, B, equal_var=False)\nprint(f'Welch t={t.statistic:.3f}, p hai phía={t.pvalue:.4f}')\nf = stats.f_oneway(A, B, C)\nprint(f'ANOVA F={f.statistic:.3f}, p={f.pvalue:.4f}')\nchi2, p, df, expected = stats.chi2_contingency([[30, 20], [20, 30]], correction=False)\nprint(f'Chi-square không continuity correction: chi2={chi2:.3f}, df={df}, p={p:.4f}')\nprint('Expected:', expected.tolist())\nprint('Mỗi phép kiểm định cần giả định riêng; các bảng này là ví dụ minh họa, không thay bước kiểm tra thiết kế.')",
    notes: ['Không dùng nhiều t-test thay cho một phân tích nhiều nhóm mà bỏ qua multiple testing.', 'Nếu giả định không phù hợp, xem xét biến thể robust, phi tham số hoặc mô hình khác.'],
  },
  {
    id: 'statistics-13', title: 'Sample Size và Statistical Power: Bao nhiêu dữ liệu là đủ?', category: 'Thống kê suy luận & kiểm định',
    intro: 'Cỡ mẫu nên được tính từ hiệu ứng cần phát hiện, độ biến động, mức alpha và power mong muốn trước khi chạy thử nghiệm.',
    business: 'Một test ít người dùng không tìm thấy khác biệt. Điều đó có thể là không có tác động, hoặc test chưa đủ power để nhận ra tác động đáng giá.',
    concept: 'Power = 1 − β là xác suất phát hiện hiệu ứng đã định khi hiệu ứng tồn tại. Effect size và minimum detectable effect (MDE) mô tả mức thay đổi quan trọng; hiệu ứng nhỏ hơn thường cần mẫu lớn hơn. Cỡ mẫu còn phụ thuộc alpha, power, phương sai và thiết kế.',
    practical: 'Với hai tỷ lệ gần nhau, lập kế hoạch sơ bộ theo xấp xỉ normal. Tính riêng từng nhóm, rồi dùng công cụ chuyên dụng để xác nhận giả định trước khi triển khai.',
    example: "from math import ceil\nfrom statistics import NormalDist\nbase_rate = 0.10\nminimum_detectable_effect = 0.02\nalpha = 0.05\npower = 0.80\nz_alpha = NormalDist().inv_cdf(1 - alpha / 2)\nz_power = NormalDist().inv_cdf(power)\nvariance_sum = base_rate * (1 - base_rate) + (base_rate + minimum_detectable_effect) * (1 - base_rate - minimum_detectable_effect)\nper_group = ceil((z_alpha + z_power) ** 2 * variance_sum / minimum_detectable_effect ** 2)\nprint(f'Cỡ mẫu sơ bộ: {per_group} mỗi nhóm')\nprint('Xấp xỉ hai tỷ lệ độc lập; cần xác nhận bằng công cụ thiết kế thử nghiệm.')",
    notes: ['Không dừng thu thập dữ liệu sớm chỉ vì p-value vừa vượt ngưỡng.', 'Tính thêm hao hụt, phân cụm, nhiều metric và thời gian bao phủ chu kỳ kinh doanh.'],
  },
  {
    id: 'statistics-14', title: 'A/B Testing: Làm sao biết phiên bản nào thực sự hiệu quả hơn?', category: 'Ứng dụng thống kê trong Data Analytics',
    intro: 'A/B test dùng phân bổ ngẫu nhiên để ước lượng tác động của một thay đổi lên metric đã định trước.',
    business: 'Phiên bản checkout mới tăng tỷ lệ chuyển đổi quan sát từ 12% lên 13.2%. Có đủ bằng chứng và giá trị để triển khai không?',
    concept: 'Xác định population, đơn vị ngẫu nhiên hóa, KPI chính, MDE, alpha, power và thời lượng trước khi chạy. Phân nhóm ngẫu nhiên giúp cân bằng yếu tố gây nhiễu kỳ vọng; cần kiểm tra sample ratio mismatch, tracking và guardrail metrics. Kết quả thống kê là một phần của quyết định triển khai.',
    practical: 'Ví dụ tính z-test hai tỷ lệ với phương sai gộp và p-value hai phía. Phép tính minh họa không thay cho kiểm tra chất lượng dữ liệu, khoảng tin cậy, phân cụm hoặc kế hoạch thử nghiệm.',
    example: "from math import erfc, sqrt\ncontrol_conversions, control_n = 120, 1000\ntreatment_conversions, treatment_n = 132, 1000\np_control = control_conversions / control_n\np_treatment = treatment_conversions / treatment_n\npooled = (control_conversions + treatment_conversions) / (control_n + treatment_n)\nstandard_error = sqrt(pooled * (1 - pooled) * (1 / control_n + 1 / treatment_n))\nz_score = (p_treatment - p_control) / standard_error\np_value = erfc(abs(z_score) / sqrt(2))\nprint(f'Chênh lệch: {p_treatment - p_control:.1%}')\nprint(f'z = {z_score:.3f}; p-value hai phía ≈ {p_value:.3f}')\nprint('Đọc cùng khoảng tin cậy, guardrail và mức tác động kinh doanh.')",
    notes: ['P-value 0.03 không tự động có nghĩa nên triển khai; xem effect size, rủi ro và chi phí.', 'Không đổi KPI, nhóm hoặc thời điểm kết thúc sau khi xem kết quả mà không điều chỉnh phương pháp.'],
  },
  {
    id: 'statistics-15', title: 'Regression Analysis: Tìm hiểu yếu tố ảnh hưởng đến kết quả kinh doanh', category: 'Ứng dụng thống kê trong Data Analytics',
    intro: 'Hồi quy mô tả mối liên hệ giữa outcome và predictors, đồng thời giúp dự đoán trong phạm vi dữ liệu phù hợp.',
    business: 'Ước lượng doanh thu theo ngân sách quảng cáo có thể hỗ trợ lập kế hoạch, nhưng hệ số hồi quy không tự chứng minh quảng cáo gây ra doanh thu.',
    concept: 'Hồi quy tuyến tính đơn mô hình hóa y = β₀ + β₁x + ε. Hệ số là thay đổi trung bình dự đoán của y khi x tăng một đơn vị trong mô hình; R² mô tả phần biến thiên được mô hình giải thích. Kiểm tra residuals, tuyến tính, phương sai, độc lập và điểm ảnh hưởng; suy luận nhân quả cần thiết kế và giả định bổ sung.',
    practical: 'Ước lượng đường thẳng bình phương tối thiểu cho dữ liệu doanh thu minh họa, tính R² và xem residual. Không ngoại suy xa khỏi vùng dữ liệu quan sát.',
    example: "ad_spend = [1, 2, 3, 4, 5]\nrevenue = [10, 13, 14, 19, 21]\nmean_x = sum(ad_spend) / len(ad_spend)\nmean_y = sum(revenue) / len(revenue)\nslope = sum((x - mean_x) * (y - mean_y) for x, y in zip(ad_spend, revenue)) / sum((x - mean_x) ** 2 for x in ad_spend)\nintercept = mean_y - slope * mean_x\npredicted = [intercept + slope * x for x in ad_spend]\nresiduals = [actual - estimate for actual, estimate in zip(revenue, predicted)]\ntotal_sum_squares = sum((value - mean_y) ** 2 for value in revenue)\nr_squared = 1 - sum(error ** 2 for error in residuals) / total_sum_squares\nprint(f'Intercept: {intercept:.2f}; slope: {slope:.2f}')\nprint(f'R²: {r_squared:.3f}')\nprint('Residuals:', [round(error, 2) for error in residuals])",
    notes: ['R² cao không chứng minh mô hình đúng hoặc quan hệ nhân quả.', 'Kiểm tra residuals và hiệu năng trên dữ liệu chưa dùng để fit; cân nhắc biến gây nhiễu.'],
  },
]

const statisticsTopics: KnowledgeTopic[] = statisticsLessons.map(lesson => ({
  id: lesson.id,
  language: 'python',
  title: lesson.title,
  category: lesson.category,
  intro: lesson.intro,
  sections: [
    { title: 'Bài toán kinh doanh', text: lesson.business },
    { title: 'Khái niệm thống kê', text: lesson.concept },
    { title: 'Ví dụ thực tế', text: lesson.practical },
  ],
  example: lesson.example,
  notes: lesson.notes,
  stages: [],
}))

const pythonFoundationTopics = pythonFoundationData as KnowledgeTopic[]

// Existing SQL IDs remain valid; each newly separated concept has its own progress.
export const knowledgeTopics: KnowledgeTopic[] = [
  ...pythonFoundationTopics,
  ...statisticsTopics,
  ...(sqlBeginnerData as KnowledgeTopic[]),
]
