# Machine Learning for Data Analyst

16 bài nhập môn, 5 chuyên mục (3–3–4–3–3). Nội dung tiếng Việt biên soạn cho người mới; ví dụ kinh doanh, sơ đồ HTML/CSS và biểu đồ SVG được tạo trong repo, không dùng ảnh chụp hoặc hình từ tài liệu ngoài.

## Nguồn đối chiếu

Đối chiếu ngày 08/10/2026. Liên kết tài liệu đọc thêm cũng nằm cuối từng bài.

| Bài | Chủ đề | Tài liệu chính thức |
| --- | --- | --- |
| 01–03 | Estimator, feature/target, fit/predict, quy trình | [scikit-learn Getting Started](https://scikit-learn.org/stable/getting_started.html) |
| 02 | Reinforcement learning | [Sutton & Barto / MIT Press](https://mitpress.mit.edu/9780262039246/reinforcement-learning/) |
| 04–06, 15 | Mốc thời gian, leakage, fit preprocessing | [Common pitfalls](https://scikit-learn.org/stable/common_pitfalls.html) |
| 05 | Encoding, scaling | [Preprocessing](https://scikit-learn.org/stable/modules/preprocessing.html) |
| 06 | Cross-validation, chia theo thời gian / nhóm | [Cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html) |
| 07–08 | Linear / Logistic Regression | [Linear models](https://scikit-learn.org/stable/modules/linear_model.html) |
| 09 | Cây và ensemble | [Decision Trees](https://scikit-learn.org/stable/modules/tree.html), [Ensembles](https://scikit-learn.org/stable/modules/ensemble.html) |
| 10, 14 | K-means, khoảng cách, chọn K | [Clustering](https://scikit-learn.org/stable/modules/clustering.html#k-means) |
| 08, 11, 15 | Threshold | [Tuning decision thresholds](https://scikit-learn.org/stable/modules/classification_threshold.html) |
| 11 | Confusion matrix, precision, recall, F1, ROC-AUC | [Model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html) |
| 12 | MAE / RMSE / R² | [MAE](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.mean_absolute_error.html), [RMSE](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.root_mean_squared_error.html), [R²](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.r2_score.html) |
| 13 | Global/local explanation | [Permutation importance](https://scikit-learn.org/stable/modules/permutation_importance.html), [SHAP](https://shap.readthedocs.io/en/latest/) |
| 16 | Đánh giá và tác động | [Model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html), bài Statistics / A/B test của DataLab |

## Thiết kế minh họa

- Mọi số liệu khách, doanh thu, mô hình và pilot đều là ví dụ mô phỏng, không phải kết quả thực nghiệm.
- Ngưỡng churn cập nhật confusion matrix và metric từ cùng 10 khách; precision hiển thị không xác định khi không có cảnh báo.
- Đường sigmoid minh họa phép biến đổi; matrix dùng score giả định trong bảng, không suy ra từ chính đường cong.
- Slope hồi quy được kéo bằng tay để nhìn residual, không tự nhận là kết quả fit. MAE/RMSE/R² tính từ các điểm hiện tại.
- K-means K=2 thực hiện phép gán gần nhất và cập nhật mean thật trên 8 điểm hai chiều. Đây là dữ liệu học tập, không phải phân cụm khách ngoài đời.
- Cây là quy tắc tự viết. Score train/validation, permutation và đóng góp kiểu SHAP là ví dụ để đọc cơ chế, không giả vờ chạy các thư viện.
- Hồ sơ RFM là ví dụ giả định; hai biến hiển thị trong biểu đồ có median khớp hồ sơ nhóm. Monetary không nằm trên trục.
- Churn khác tác động giữ khách. Chênh lệch pilot 28/100 so với 20/100 còn bất định, không được mô tả là kết quả chắc chắn.

## Kiểm tra

`npm run build`, `npm run lint`, `npm run check:ml`.

Script ML kiểm tra cấu trúc syllabus, phép tính classification và regression, trường hợp metric không xác định, hội tụ K-means, route trực tiếp và render server của 16 minh họa. Script không thay thế kiểm tra tương tác trong trình duyệt.

## Bổ sung chiều sâu bài viết

16 bài được biên tập lại với 5 mục mỗi bài. Các bài thuật toán bổ sung mục tiêu tối ưu, phép tính tay và giới hạn: OLS và một bước gradient descent; sigmoid, log loss và gradient logistic; Gini và bootstrap; vòng cập nhật K-means và silhouette. Các bài đánh giá bổ sung baseline, ý nghĩa R², calibration, ROC-AUC và chi phí threshold. Bài giải thích tính đóng góp hai feature; bài ứng dụng phân biệt churn, uplift và khoảng tin cậy của pilot.

Công thức hiển thị bằng KaTeX, bảng có caption và tiêu đề cột; đoạn Python preprocessing ghi rõ đầu vào cần có. Giữ các minh họa tương tác hiện tại và ghi rõ khi dữ liệu minh họa khác ví dụ tính tay. Nguồn đối chiếu: [Linear Models](https://scikit-learn.org/stable/modules/linear_model.html), [Metrics](https://scikit-learn.org/stable/modules/model_evaluation.html), [Clustering](https://scikit-learn.org/stable/modules/clustering.html). Script kiểm tra thêm cú pháp toàn bộ công thức, bảng và các phép tính OLS/log loss/Gini.
