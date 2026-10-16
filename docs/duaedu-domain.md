# Chuyển DataLab sang duaedu.net

## DNS

Server hiện tại: `103.176.25.165` (đối chiếu ngày 14/10/2026).

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 103.176.25.165 |
| CNAME | www | duaedu.net |

Xóa bản ghi parking/URL Redirect và A/AAAA xung đột cho hai hostname này. Nếu sử dụng proxy DNS, để DNS-only trong lúc xác minh và cấp certificate.

## Chuẩn bị HTTPS trên server

Reverse proxy là `duadata-nginx`; cấu hình tại `/home/ubuntu/Duadata/nginx.conf`. Sao lưu file trước khi sửa. Thêm nội dung `docker/duaedu.net-http.conf` vào cấu hình proxy, kiểm tra `docker exec duadata-nginx nginx -t`, rồi reload. Giữ nguyên các server block hiện có.

Sau khi DNS đã trỏ đúng và cổng 80 truy cập được:

```bash
docker compose -f /home/ubuntu/Duadata/docker-compose.yml run --rm --no-deps --entrypoint certbot certbot certonly --webroot -w /var/www/certbot --cert-name duaedu.net -d duaedu.net -d www.duaedu.net
```

Thay block HTTP tạm bằng nội dung `docker/duaedu.net.conf`; chạy nginx -t trước khi reload. Không thêm block HTTPS trước khi certificate tồn tại.

## Google OAuth và chuyển origin

Trong Google Cloud Console của OAuth client đang dùng, thêm authorized JavaScript origin `https://duaedu.net` nếu ứng dụng dùng trường này; thêm authorized redirect URI `https://duaedu.net/api/auth/google/callback`. Nếu consent screen yêu cầu authorized domain, thêm `duaedu.net`.

Sau khi HTTPS và callback sẵn sàng, đổi duy nhất `APP_ORIGIN` trong `.env.auth.local` thành `https://duaedu.net`; giữ nguyên secret và volume dữ liệu.

```bash
docker compose -f compose.production.yaml up -d --no-deps auth
```

Kiểm tra `/health`, `/api/health`, đăng nhập Google, route bài học và lưu tiến độ. Cookie được giới hạn theo hostname, nên người dùng cần đăng nhập lại trên domain mới. Auth hiện chỉ hỗ trợ một APP_ORIGIN; khi chuyển xong nên đổi HTTPS server block cũ của learn.duadata.net thành redirect 301 tới https://duaedu.net$request_uri để tránh lỗi origin trên domain cũ. Giữ challenge HTTP cho certificate cũ nếu còn gia hạn.

## Gia hạn

Bổ sung certificate mới vào lịch gia hạn của server; script cron hiện tại chỉ renew cert-name learn.duadata.net. Lệnh cho domain mới:

```bash
docker compose -f /home/ubuntu/Duadata/docker-compose.yml run --rm --no-deps --entrypoint certbot certbot renew --cert-name duaedu.net --quiet
docker exec duadata-nginx nginx -t
docker exec duadata-nginx nginx -s reload
```

Rollback: khôi phục cấu hình proxy đã sao lưu và APP_ORIGIN cũ, rồi recreate auth; không xóa volume auth-data.
