# Lãi gửi pet production — 14/11/2026

Đã triển khai lên https://duaedu.net: pet thường 2,5%/giờ, Secret 5%/giờ (giữ hệ số ×2), lãi đơn và không tự nhập gốc. Backend giữ mẫu số phần dư 400 để bảo toàn phần lãi lẻ cũ. Lãi đã ghi giữ nguyên; các giờ chưa quyết toán được tính theo mức mới sau khi chạy bản này.

Backend: `dua-datalab-auth:pet-rate-20261114` (`9a4d1f40703c`), chỉ thay `/app/server/pet-bank.mjs` trên image production trước. Web: `dua-datalab:pet-rate-20261114` (`661dbf633a93`). Cả hai cũng được gắn tag `production` và triển khai qua `compose.production.yaml`, chỉ recreate auth/web. SQL và volume dữ liệu giữ nguyên.

Gói phát hành: `/tmp/pet-bank-rate-20261114`. Frontend giữ nguyên asset production trước, thay các chuỗi lãi pet theo `src/PetBank.tsx`; các chunk thay đổi và tệp nhập chúng có URL mới `.pet-rate-20261114.js` để làm mới cache. `prepare-web.py` mô tả phép biến đổi và `manifest.json` ghi SHA256 từng tệp. Không đưa các thay đổi local khác vào bản web này.

Kiểm tra: 32 kiểm thử pet bank/blind box/shop đã đạt trước phát hành; `npm run build` đạt. Image backend và container production xác nhận 2,5%/giờ, Secret ×2; 25.000 DUA cho 225.000 DUA lãi trong 360 giờ. Asset liên kết hợp lệ và các chunk shop qua kiểm tra cú pháp. Hai container healthy, nginx config hợp lệ. Public `/api/health` trả `{"ok":true}`; HTML, entry `/assets/index-CPFEQ9jo.pet-rate-20261114.js` và chunk shop `ShopPage-CZA8fGc0.pet-rate-20261114.js` khớp gói phát hành; chunk public hiển thị đúng lãi mới. Không tạo giao dịch kiểm tra trên tài khoản thật.

Backup SQLite nhất quán: `/data/backups/before-pet-rate-20261114.sqlite` trong volume auth. Image rollback: `dua-datalab:before-pet-rate-20261114`, `dua-datalab-auth:before-pet-rate-20261114`. Để rollback mã, gắn lại hai image này thành `production` và recreate auth/web bằng Compose; không tự khôi phục DB vì có thể có giao dịch mới.

Bản ghi này thay thế trạng thái chưa triển khai trong `pet-bank-local.md` đối với riêng thay đổi mức lãi ngày 14/11/2026.
