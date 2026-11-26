# Giới hạn mua Plus 1 ngày — 16/11/2026

Mỗi tài khoản được mua sản phẩm `plus-7d` (Plus 1 ngày) tối đa 10 lượt trong toàn bộ lịch sử, tính các đơn đã có. Kiểm tra số lượt trong transaction BEGIN IMMEDIATE, sau xử lý requestId lặp, trước trừ DUA. Lượt 11 hoặc tài khoản đã vượt giới hạn trả 409. Không thu hồi ngày Plus hoặc hoàn tiền các đơn trước đây.

API snapshot cửa hàng bổ sung mô tả giới hạn và số lượt đã mua, tắt sản phẩm cho tài khoản đủ/vượt 10 lượt. Không cần build frontend. Source: `server/shop.mjs`. 12 tests shop đạt trên workspace và trên chính candidate production; gồm biên 10/11, ví/expiry/ledger không đổi khi chặn, replay tại giới hạn, độc lập giữa các tài khoản, trường hợp lịch sử đã vượt 10.

Image `dua-datalab-auth:plus-purchase-limit-20261116` (`cea76d79fcf5`) kế thừa đúng image auth đang chạy `d73923d590cf`, chỉ thay shop.mjs. SHA256 source và container: `6c01cc9259319ee45e1c3c0fe42cd6ed973208504e18e0e4aaa77df251d60859`. Auth/web/SQL healthy, health public OK, API shop trả mô tả giới hạn mới. Rollback `dua-datalab-auth:before-plus-purchase-limit-20261116`. Gói `/tmp/plus-purchase-limit-release-20261116`.

Số dư ví hameo.kapy@gmail.com lúc kiểm tra: 28.415.335 đơn vị nội bộ = 2.841.533,5 DUA hiển thị (duaScale=10). Chỉ đọc, không thay đổi số dư hay hạn Plus của tài khoản này.
