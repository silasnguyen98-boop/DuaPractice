# Feedback trải nghiệm — Plus 14 + 16 ngày

Trang `/community/feedback` dẫn tới form https://forms.gle/thYBMYoCR5PVfmaS6. Form có câu hỏi email tài khoản trên duaedu.net; dùng email đó để đối chiếu tài khoản nhận thưởng. Trang chủ, cộng đồng, nâng cấp, menu tài khoản, Sự kiện và quầy bản đồ đều dẫn tới sự kiện mới. Không đặt hạn kết thúc hay giới hạn 100 suất vì chưa được công bố cho sự kiện này.

- Điền form feedback: Plus 14 ngày sau khi DUA Edu đối chiếu phản hồi.
- Góp ý chi tiết, hữu ích, có tâm: xét cộng thêm 16 ngày. Tổng phần thưởng sự kiện tối đa 30 ngày mỗi tài khoản.
- Không yêu cầu nhận xét tích cực; ví dụ, thao tác gặp khó và đề xuất cải thiện giúp DUA Edu hiểu rõ vấn đề.
- Không tự cấp thưởng khi bấm mở form. Chưa có tích hợp Google Forms nhận phản hồi tự động.

Admin mở `/admin?tab=community-missions` → **Feedback trải nghiệm**. Tìm email/người dùng, kiểm tra phản hồi trong Google Forms, tích xác nhận đối chiếu và bấm **Cấp Plus 14 ngày từ form**. Sau đó có thể xét thưởng thêm 16 ngày; phải có nhận xét lý do hữu ích. Tab **Threads · Đã kết thúc** giữ bài chờ duyệt và lịch sử thưởng của sự kiện cũ.

API riêng: `GET /api/admin/feedback-rewards?q=...&page=...` chỉ trả danh sách cho admin; mặc định chỉ tài khoản đã được cấp, tìm kiếm để chọn người mới. `POST` nhận `{email,stage:'base'|'bonus',verified:true,note}`. Hai giai đoạn được ghi trong `feedback_reward_grants` và audit riêng, chống cấp lặp và chặn bonus trước base. Mỗi lần cấp có thông báo riêng tới đúng tài khoản. Thưởng cộng nối tiếp Plus có thời hạn; giữ nguyên Plus vĩnh viễn hoặc Pro/admin, không hạ gói. Tài khoản bị khóa không được cấp.

SQLite tạo bảng mới khi auth khởi động. Không sửa/xóa claims hoặc phần thưởng Threads; chỉ đóng nhận bài mới và cập nhật thời gian kết thúc quầy cũ. Sao lưu SQLite trước khi triển khai.

Kiểm tra backend: `node --test server/feedback-rewards.test.mjs server/community-missions.test.mjs` (Node 24). UI: `npx playwright test tests/feedback-event.spec.ts tests/community-missions.spec.ts tests/events.spec.ts --workers=1`.

## Đóng trên website ngày 16/11/2026

Sự kiện đã chuyển sang trạng thái lưu trữ; các CTA công khai chuyển sang Threads với 100 suất mới. Quyền Plus và lịch sử đã cấp giữ nguyên. Admin vẫn đối chiếu phản hồi gửi trước khi kết thúc. Cấu hình Google Form bên ngoài không được thay đổi. Chi tiết: threads-100-production-20261116.md.
