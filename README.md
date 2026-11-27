# Python Lab

Ứng dụng học Python bằng tiếng Việt với bài học ngắn, trình soạn thảo trực tiếp, chạy code và chấm test tự động ngay trong trình duyệt.

## Điều hướng

Navbar ưu tiên cụm học: **Tự học** (`/theory`), **Thực hành** (`/practice`), **Lộ trình** (`/roadmap`), **Học thêm** (E-learning, Tài nguyên, Việc học của tôi). Cụm phụ bên phải gồm **BXH** (`/leaderboard`), **Vườn DUA** (`/garden`) và **Đố vui** (`/arena`), đều mở trực tiếp. Nút **Lớp học Zoom** vẫn hiện riêng trên desktop và ở hàng riêng trên điện thoại. Menu Học thêm hỗ trợ bàn phím và Escape.

## Chạy ứng dụng

Cần Node.js 20.19+ hoặc 22.12+.

```bash
npm install
npm run dev
```

Mở địa chỉ local mà Vite in ra trên terminal. Build production bằng `npm run build`; kiểm tra lint bằng `npm run lint`.

## Thực hành

Chọn bài ở thanh bên, sửa code mẫu, rồi chọn **Chạy thử** hoặc **Kiểm tra bài**. Code và tiến độ được đồng bộ theo tài khoản lên auth service; bản nháp chưa đồng bộ được giữ trong local storage. Python được thực thi phía client bằng Pyodide; lần đầu chạy cần kết nối mạng để tải runtime từ jsDelivr.

## Cập nhật ngân hàng Quiz nhanh

Các bài chấm điểm lấy câu hỏi từ SQLite của auth service. Hai bài tự đánh giá được quản lý trong mã nguồn. Dữ liệu mẫu chỉ được nạp cho những mã bài chưa có trong database. Dùng Node.js 24 như auth service để chạy lệnh xuất và nhập.

```bash
node server/quiz-bank-cli.mjs export ./data/auth.sqlite sql-fundamentals > quiz.json
# Sửa quiz.json và tăng version, sau đó nhập lại
node server/quiz-bank-cli.mjs import ./data/auth.sqlite quiz.json
```

Dùng đúng đường dẫn `AUTH_DATABASE_PATH` của auth service nếu đã cấu hình. Mỗi bộ cần 10 câu, mỗi câu có bốn lựa chọn, chỉ số `correct` từ 0 đến 3 và phần `explanation`. Câu hỏi có thể kèm `context` dạng `code` (trường `text`, tùy chọn `tables`), `table` (`columns`, `rows` và tùy chọn `title`) hoặc `chart` (`title`, `points` với `label` và `value`). Tệp nhập có thể chứa một bộ hoặc một mảng các bộ. Thay đổi có hiệu lực ngay cho lượt ghi danh mới, còn bài đang làm giữ phiên bản đã ghi danh.

## Bài học hiện có

- Hàm và giá trị trả về
- Điều kiện `if`
- Vòng lặp qua danh sách
- Các phương thức xử lý chuỗi

### Learning routes

- `/theory/statistics`: 15 expanded statistics articles with native MathML formulas, symbol/assumption explanations, SVG illustrations (interactive where useful), worked calculations, exercises and runnable Python examples. Editorial notes: `docs/statistics-editorial-sources.md`.

- `/theory/da101`: 16 Vietnamese Data Analytics Fundamentals articles in five groups (3/4/3/4/2), with business examples, exercises, role/KPI tables, interactive revenue decomposition and a revenue decline case study. Editorial notes: `docs/da101-editorial-sources.md`.

- `/theory`: visual learning library with subject filters, search, grouped course cards and account progress.
- `/theory/python` and `/theory/sql`: individual theory lessons.
- `/practice/python` and `/practice/sql`: the only available practice labs.
- `/theory/ai`: 20 Vietnamese AI reading lessons in five groups (6 foundations, 4 working methods, 4 analysis applications, 2 quality/responsibility, 4 workflows), with a tool comparison table. Power BI remains a theory subject. Editorial sources are maintained in `docs/ai-editorial-sources.md`.
- `/theory/google-sheets`: 14 Vietnamese Google Sheets lessons in four groups, with formulas, downloadable sample CSVs, exercises and a sales analysis case study. `/theory/excel` redirects to this series. Editorial sources: `docs/google-sheets-editorial-sources.md`.
- Legacy `/practice/ai`, `/practice/power-bi`, and `/practice/excel` links redirect in the client to `/practice/sql`.
- `/` opens the DataLab homepage with links to learning, practice, certification and roadmaps; `/theory` opens the learning library; `/practice` defaults to Python.

Navigation uses browser history, supports Back/Forward and opening links in new tabs.
For production hosting, serve `dist/index.html` for application routes that do not match a static file (SPA fallback). This allows direct links and page refreshes on nested routes. Keep `/assets/*` served as static files. Vite dev and preview provide this fallback automatically.

## Chạy bằng Docker

Cần Docker và Docker Compose.

```bash
docker compose up -d --build
```

Mở http://localhost:8080. Container build frontend rồi phục vụ bằng Nginx; các route `/theory/sql`, `/practice/python` và `/certification/sql` có thể mở trực tiếp hoặc tải lại trang.

Đổi cổng nếu cần:

```bash
HTTP_PORT=3000 docker compose up -d --build
```

Xem log và dừng ứng dụng:

```bash
docker compose logs -f web
docker compose down
```

Nếu dùng Docker trực tiếp:

```bash
docker build -t dua-datalab:local .
docker run --rm -p 8080:8080 dua-datalab:local
```

Health check: `http://localhost:8080/health`. Python vẫn chạy trong trình duyệt và cần mạng để tải Pyodide/thư viện lần đầu. Code và tiến độ học theo tài khoản được lưu trong SQLite volume của auth service.

### Production

Cấu hình production dùng project `dua-datalab-prod`, image `dua-datalab:production` và mặc định cổng 8080:

```bash
docker compose -f compose.production.yaml up -d --build
```

Đợt triển khai bộ chọn hệ SQL dùng thêm `compose.sql-dialects.yaml`. Tệp local `.env.mysql-lab.local` cần đặt hai giá trị hex bí mật `MYSQL_LAB_ROOT_PASSWORD` và `MYSQL_LAB_PASSWORD`. MySQL chỉ chạy trên mạng nội bộ với ba bộ dữ liệu mẫu, không mở cổng ra ngoài. Khi khởi động hoặc dựng lại production có MySQL, dùng:

```bash
docker compose --env-file .env.mysql-lab.local -f compose.production.yaml -f compose.sql-dialects.yaml up -d --build
```

Có thể đặt `HTTP_PORT` để đổi cổng. Quản lý bản production:

```bash
docker compose -f compose.production.yaml ps
docker compose -f compose.production.yaml logs -f web
docker compose -f compose.production.yaml down
```

Tài khoản Google mới và tài khoản cũ sau migration đều có role `guest`. Sau khi đăng nhập Google, `guest` dùng được thực hành Python cơ bản và SQL cơ bản (chạy bài, chấm bài, lưu tiến độ), lộ trình, AI và các kết quả yêu cầu đăng nhập. Các khóa thực hành khác và hướng dẫn chứng chỉ vẫn yêu cầu quyền riêng. Sau khi người dùng đăng nhập ít nhất một lần, quản trị viên có thể đổi role trong SQLite volume:

```bash
docker compose -f compose.production.yaml exec auth node server/set-role.mjs learner@example.com student
docker compose -f compose.production.yaml exec auth node server/set-role.mjs admin@example.com admin
```

Chỉ người có quyền quản trị Docker trên production mới nên chạy lệnh này. Role được kiểm tra từ database tại mỗi lần yêu cầu quyền.

### Domain production

Ứng dụng đang phục vụ tại https://learn.duadata.net. Cấu hình `compose.production.yaml` kết nối network ngoài `duadata_duadata-net` của reverse proxy hiện có trên server. Trên server mới, cần tạo/cấu hình network tương ứng trước khi dùng cấu hình này.

Server block mẫu nằm trong `docker/learn.duadata.net.conf`, được thêm vào `/home/ubuntu/Duadata/nginx.conf`. Certificate riêng được quản lý bằng Certbot của project Duadata; cron `/etc/cron.d/dua-datalab-certbot` chạy script `docker/renew-learn-certificate.sh` hai lần mỗi ngày để gia hạn và reload Nginx.

### Trang quản trị

Truy cập `/admin` bằng tài khoản có role `admin`. Menu tài khoản chỉ hiện **Trang admin** cho quản trị viên. Trang quản trị hiển thị tổng quan số tài khoản theo role và dùng chung cookie đăng nhập với trang học; đăng xuất đồng bộ giữa các tab. API `/api/admin/overview` và bundle trang quản trị đều kiểm tra role trên server. Khi quyền thay đổi, phiên hiện tại nhận role mới mà không cần đăng nhập lại.

Trang admin dùng menu chức năng bên trái và vùng nội dung riêng: Tổng quan (`/admin`), Ghi danh lớp học (`/admin?tab=enrollments`), Người dùng (`/admin?tab=users`) và Tài khoản quản trị (`/admin?tab=account`). Trên điện thoại, menu chuyển thành thanh ngang. URL giữ mục đang chọn khi tải lại và hỗ trợ Back/Forward.

Trang admin có danh sách người dùng (50 tài khoản/trang), tìm kiếm theo tên/email và đổi role `guest` (Free), `plus` (Plus), `student` (Pro), `admin`. Các API `GET /api/admin/users` và `PATCH /api/admin/users/:id/role` yêu cầu role admin hiện tại; thao tác đổi role yêu cầu cùng origin. Không thể hạ quyền quản trị viên cuối cùng. Role mới có hiệu lực ngay trên các yêu cầu server tiếp theo của phiên đăng nhập hiện tại.

### Ghi danh lớp học

Mỗi lớp có một chế độ lưu trong SQLite `course_policies`: **Ghi danh là học được** (`open`) hoặc **Cần admin duyệt** (`approval`). Mặc định các lớp học và thực hành Python/SQL cơ bản mở ngay sau ghi danh; bốn lớp thực hành đang giới hạn và PL-300 cần duyệt. Admin đổi chế độ tại `/admin?tab=enrollments` qua `PATCH /api/admin/course-policy`.

Học phí lưu riêng với chế độ ghi danh: `pricing` là `free`, `members`, `paid` và `priceVnd` là số nguyên VNĐ. Admin cập nhật tại mục Ghi danh lớp học; API kiểm tra giá có phí từ 1 đến 1.000.000.000 VNĐ. Nhãn giá xuất hiện trên thẻ lớp và trang ghi danh. Các lớp mở hiện tại mặc định miễn phí; lớp chưa xác định học phí hiển thị “Học phí đang cập nhật”. Đây là thông tin học phí; việc vào học vẫn theo chế độ ghi danh/duyệt hiện có.

`GET /api/learning/courses` trả danh mục và chế độ công khai, không có thông tin học viên. `GET/PUT /api/learning/enrollments` lưu ghi danh theo tài khoản, một dòng mỗi tài khoản/lớp. Lớp mở tạo trạng thái `approved`; lớp cần duyệt tạo `pending`. Admin dùng `PATCH /api/admin/enrollments` để chuyển sang `approved` hoặc `rejected`. Quyết định lưu người duyệt và thời gian. Đổi sang lớp mở sẽ duyệt các yêu cầu đang chờ; trạng thái từ chối giữ nguyên. Đổi sang cần duyệt không thu hồi người đã được học. Các lượt ghi danh trước cập nhật giữ trạng thái được học; tài khoản và tiến độ cũ được giữ nguyên.

Với ghi danh đang chờ duyệt (`pending`), giao diện xác nhận đã nhận yêu cầu và hướng dẫn học viên [liên hệ DUA Edu qua Facebook](https://www.facebook.com/profile.php?id=61568059236647), gửi tên lớp và email đã ghi danh để được kiểm tra, duyệt vào học. Thông báo dùng chung ở nút ghi danh, trang chờ duyệt và Việc học của tôi; biến mất khi được duyệt.

Chưa có quyền học thì chỉ thấy trang ghi danh, kể cả khi mở link bài cụ thể. Đăng nhập sau thao tác Ghi danh sẽ tiếp tục yêu cầu trong tối đa 15 phút và giữ URL bài; mở link hoặc đăng nhập thông thường không tự ghi danh. Client kiểm tra lại khi quay lại tab, có mạng, bấm kiểm tra hoặc mỗi 30 giây. Server kiểm tra quyền riêng từng lớp trước khi lưu tiến độ, cho phép thao tác và chạy SQL Server; ghi danh không nâng role. Mọi tài khoản, kể cả admin, phải ghi danh và được học trước khi mở nội dung lớp. Trang quản trị vẫn kiểm tra role admin riêng.

Admin xem số người ghi danh, số đang chờ/được học, tên/email, ngày ghi danh, hoạt động gần nhất và số bài hoàn thành qua `GET /api/admin/enrollments`. Có lọc trạng thái, tìm kiếm và phân trang 50 người. Danh mục `server/course-catalog.json` sinh từ `learningCourses` khi build; mặc định chỉ áp dụng cho lớp chưa có cấu hình, không ghi đè thiết lập admin.

Kiểm thử: Node 24 chạy `node --test server/course-access.test.mjs server/course-enrollments.test.mjs server/auth.test.mjs server/sql-advanced.test.mjs`; giao diện chạy `npx playwright test tests/course-access.spec.ts`.

### Tutorial chứng chỉ SQL

Các liên kết hướng dẫn trong danh sách chứng chỉ mở trang có URL riêng. Tutorial SQL tại `/certification/sql/guide/hackerrank-sql` gồm 16 bài chuyển từ Notion DUA Edu × GenZ làm data, với lý thuyết, SQL, bảng kết quả và bài tập HackerRank. Truy cập bài cụ thể qua `?lesson=basic-1` hoặc `?lesson=intermediate-3`; hỗ trợ tải lại và lịch sử trình duyệt. Nguồn và ghi chú biên tập nằm trong `docs/hackerrank-tutorial-source.md`.

Hướng dẫn HackerRank SQL yêu cầu đăng nhập và email thuộc danh sách học viên của lớp HackerRank qua API DUA Edu. PL-300 dùng chế độ ghi danh/duyệt của lớp `certification/power-bi`. Các hướng dẫn chưa nằm trong danh mục lớp vẫn dùng quyền `student` và `admin`; người chưa đăng nhập hoặc role `guest` nhìn thấy thông báo khóa với CTA **Trở thành học viên DUA Edu** dẫn đến `https://duadata.net/courses`. Phân quyền được kiểm tra trên giao diện, API thao tác `certificate-guide` và route Nginx.

Danh sách email cho HackerRank được đối chiếu trên server từ `https://duadata.net/api/students?slug=tu-hoc-thang-10-hoc-sql-qua-chung-chi-quoc-te-tren-hackerrank`, chuẩn hóa khoảng trắng và chữ hoa/thường, cache tối đa 30 giây. Không gửi danh sách học viên xuống trình duyệt. Role admin không bỏ qua điều kiện email. Khi API lỗi hoặc dữ liệu không hợp lệ, quyền HackerRank bị khóa mà người dùng vẫn giữ phiên đăng nhập. Route tutorial và bundle `HackerRankSqlGuide` đều được bảo vệ trên Nginx.

### Việc học của tôi

`/my-learning` hiển thị tiến độ theo môn, trạng thái từng bài và nút tiếp tục học. Tiến độ lý thuyết được ghi nhận bằng nút **Đánh dấu đã học xong**; bài Python/SQL hoàn thành khi vượt qua kiểm tra. Code thực hành và bài đang học được lưu theo tài khoản trong bảng SQLite `learning_progress` của auth service qua `GET/PUT /api/learning/progress`. Cần triển khai cả frontend và auth service để dùng tính năng này.

Lần đăng nhập đầu sau cập nhật tự chuyển code/tiến độ Python và SQL cũ của tài khoản trên trình duyệt lên server. Bản nháp chưa đồng bộ được giữ trong localStorage và thử lại khi có mạng, khi quay lại cửa sổ hoặc bấm **Thử đồng bộ lại**. Tiến độ chặng lộ trình tự đánh dấu vẫn lưu trên thiết bị; số bài liên quan hoàn thành hiển thị từ tiến độ tài khoản.

Kiểm thử API cần Node.js 24 (hỗ trợ `node:sqlite`): `node --test server/auth.test.mjs server/enrollment.test.mjs server/progress.test.mjs`. Kiểm thử giao diện: `npx playwright test tests/progress.spec.ts`.

### Hướng dẫn PL-300

Hướng dẫn tại `/certification/power-bi/guide/power-bi` gồm 20 bài tiếng Việt, bám phạm vi Microsoft Learn áp dụng từ 20/04/2026, đối chiếu nguồn ngày 13/10/2026. Mỗi bài có khái niệm, thao tác từng bước, kết quả đối chiếu, lỗi thường gặp và nguồn Microsoft. CSV/JSON mẫu tải tại `/datasets/pl300/`; các phép DAX/M được thực hành trong Power BI Desktop/service, không chạy trên DataLab. URL bài riêng dùng `?lesson=dax-fundamentals` hoặc ID trong sidebar. Các URL hướng dẫn PL-300 có prefix môn cũ được chuẩn hóa về Power BI.

Role `student`/`admin` truy cập được hướng dẫn, bundle và API ghi tiến độ PL-300; hoàn thành từng bài được đồng bộ vào **Việc học của tôi**. Xem ghi chú biên tập/giới hạn kiểm chứng tại `docs/pl300-editorial-sources.md`. Kiểm tra số liệu: `npm run check:pl300`; kiểm thử giao diện: `npx playwright test tests/pl300.spec.ts`.

Hướng dẫn PL-300 có 26 hình minh họa cho 20 bài: 21 ảnh thao tác Microsoft Learn đặt cạnh bước liên quan và 5 sơ đồ vector gắn với dữ liệu mẫu. Bấm **Mở ảnh lớn** để xem chi tiết. Nguồn và danh sách ảnh: `docs/pl300-image-sources.md`; tái tạo sơ đồ: `python3 scripts/generate-pl300-diagrams.py`.

### Thư viện lý thuyết

Menu **Lý thuyết** mở `/theory`: bộ lọc môn học, tìm kiếm, nhóm Học tư duy / Học công cụ / Giải case / Học nâng cao và thẻ có hình. Số bài lấy từ nội dung thật; bài đã hoàn thành và liên kết học tiếp dùng tiến độ tài khoản. Các đường dẫn `/theory/<môn>?lesson=<id>` vẫn mở bài trực tiếp. Power BI dẫn đến hướng dẫn PL-300, bài tập SQL/Python và PL-300 giữ quyền học viên hiện có.

Bộ lọc được lưu trong URL (`?subject=sql&group=cases&q=...`), hỗ trợ tải lại và Back/Forward. Bìa hiện dùng tên môn trên nền màu phẳng; các nhóm và thông tin bài học dùng chữ gọn. Bộ ảnh thử nghiệm trước đó được giữ tại `public/images/theory/*.webp` và `design/library-covers/`. Kiểm thử: `npx playwright test tests/theory-library.spec.ts`.

Nhóm Luyện tập nằm trong menu Thực hành. Các thẻ Giải case ở thư viện lý thuyết hiển thị **Đang cập nhật** và mở popup **Chương trình học đang cập nhật**.

- `/practice`: thư viện bài thực hành SQL/Python, gồm hai chương trình Python cơ bản và SQL cơ bản, có bộ lọc, tìm kiếm và tiến độ theo nhóm. Các đường dẫn `/practice/sql?lesson=...` và `/practice/python?lesson=...` mở trực tiếp bài thực hành, giữ yêu cầu quyền học viên.

- `/leaderboard`: BXH học viên đăng nhập, mỗi bài Học tập, thực hành hoặc hướng dẫn PL-300 trong danh mục hoàn thành được 10 XP, không tính lặp. Có lọc SQL/Python, đồng hạng và vị trí cá nhân ngoài top 100. API không trả email, user ID hoặc code. Danh mục chấm điểm `server/ranking-catalog.json` được tạo lại từ nội dung bài trong `npm run build`; cập nhật file này khi thêm bài trước khi build dịch vụ auth.


### Luyện tư duy với Python

`/practice/python-thinking` là khóa **150 bài tập luyện tư duy với Python**, độc lập với Python cơ bản và Python cho Data Analyst. 16 nhóm có số bài lần lượt: Basic Logic & Conditions (10), Number Problems (12), Loop & Accumulation (12), Pattern & Sequence (6), String Algorithms (12), Array Fundamentals (12), Searching Algorithms (8), Sorting Algorithms (8), Frequency Counting & Hash Map (12), Two Pointers (8), Sliding Window (8), Prefix Sum (8), Greedy Thinking (6), Edge Cases & Testing (8), Algorithm Efficiency (6), Mixed Problem Solving (14).

Mỗi bài yêu cầu viết hàm `solve(data)`, có ví dụ, gợi ý, lời giải, kiểm thử nhiều đầu vào và ghi chú độ phức tạp. Năm nhóm trọng tâm gồm tần suất, cửa sổ trượt, tổng tiền tố, trường hợp biên và hiệu quả thuật toán. Kiểm thử chấm kết quả; các yêu cầu về kỹ thuật và độ phức tạp cần học viên đối chiếu lời giải. Không tự động đo Big O hoặc cấm dùng hàm có sẵn.

Khóa dùng quyền học viên, lưu code/tiến độ riêng theo tài khoản, xuất hiện trong Việc học của tôi và được tính XP trong bộ lọc Python. Cần build lại cả web và auth để cập nhật danh mục bảng xếp hạng.

Kiểm chứng nội dung: `npm run check:python-thinking` (150 lời giải, 480 tình huống, không thay đổi đầu vào, starter chưa giải không vượt toàn bộ test). Kiểm thử giao diện: `npx playwright test tests/python-thinking.spec.ts`. API: Node 24 chạy `node --test server/progress.test.mjs server/leaderboard.test.mjs`.

### Thực hành trực quan hóa bằng Python

`/practice/python-visualization` có **100 bài trong 10 nhóm**, từ Matplotlib Fundamentals đến Seaborn và Business Chart Practice. Mỗi bài có biểu đồ tham chiếu thật, dữ liệu JSON tải về, editor Python, kết quả hình ảnh và tải PNG. Chấm bằng đối tượng biểu đồ thay vì so pixel; lưu tiến độ riêng và tính XP Python. Xem [phạm vi, nguồn, quy ước và hướng dẫn tái tạo](docs/python-visualization-course.md).

Kiểm chứng: `pip install -r scripts/requirements-visualization.txt`, sau đó `npm run check:python-visualization`. Kiểm thử web: `npx playwright test tests/python-visualization.spec.ts`. Build lại cả web/auth khi triển khai.

### SQL Cơ bản — thay thế thực hành SQL cũ

`/practice/sql` hiện dùng **120 bài trong 12 nhóm**, gồm SELECT, điều kiện, chuỗi/ngày, CASE/NULL, tổng hợp, GROUP BY/HAVING, các loại JOIN, subquery và bài tổng hợp. Dữ liệu bán hàng mô phỏng dùng VND; mỗi bài chấm trên 4 bộ dữ liệu. Lab SQLite hỗ trợ thêm các cú pháp được dùng trong khóa như TOP, LEFT/RIGHT, ISNULL, DATEADD/DATEDIFF. Xem [phạm vi cú pháp, tiến độ và kiểm chứng](docs/sql-basic-course.md).

Mã bài cũ đã được thay thế bằng mã mới, không chuyển hoàn thành sang bài mới. Lịch sử vẫn lưu trong database; danh mục XP hiện tại chỉ tính các bài mới. Build cả web/auth khi triển khai. Kiểm thử: `npx playwright test tests/sql-basic.spec.ts tests/practice-library.spec.ts`.

### SQL nâng cao — 120 bài

`/practice/sql-advanced` có **120 bài/12 nhóm**, độc lập với SQL Cơ bản: APPLY, subquery, CTE/recursive CTE, window, ROLLUP/CUBE, PIVOT, biến/bảng tạm, stored procedure/UDF, transaction, dynamic SQL và execution plan. Chạy native trên SQL Server Express trong database tạm riêng từng lượt, có chấm kết quả/đối tượng/trạng thái và lưu tiến độ/XP riêng.

Trước khi chạy Docker trên môi trường mới: `python3 scripts/init-sql-sandbox.py`. Cấu hình production bổ sung service `sqlsandbox` không publish cổng, giới hạn 2 CPU và 2300 MB RAM. Xem [thiết lập, phạm vi và kiểm chứng](docs/sql-advanced-course.md). SQL Cơ bản vẫn dùng SQLite.

### Lập trình python (cơ bản)

Khóa Học tập `/theory/python` có 8 chương: Làm quen với Python; Biến và kiểu dữ liệu; Toán tử; Xử lý chuỗi; Câu lệnh điều kiện; Vòng lặp; Cấu trúc dữ liệu; Hàm trong Python. Mỗi chương có giải thích, ví dụ chạy thử, kết quả đối chiếu. Nội dung ở `src/pythonFoundationTopics.json`, minh họa ở `src/pythonFoundationExamples.json`.

Khóa thay thế syllabus Python phân tích dữ liệu cũ trong Học tập; không thay đổi các khóa thực hành Python. Mã bài mới dùng prefix `python-zero-`, không tự chuyển hoàn thành của bài cũ. Lịch sử cũ vẫn giữ trong database; build lại web và auth để cập nhật danh mục XP.

### Python cho Dân Data Analyst (Cơ bản)

Khóa Học tập riêng tại `/theory/python-data-analyst`, với 8 chương: Python trong phân tích dữ liệu; NumPy cơ bản; Pandas cơ bản; Truy vấn và lọc dữ liệu; Làm sạch dữ liệu; Biến đổi và kết hợp dữ liệu; Phân tích dữ liệu khám phá; Trực quan hóa dữ liệu. Mỗi chương có ví dụ chạy thử, kết quả đối chiếu. Nội dung: `src/pythonAnalystTopics.json`. Khóa nền tảng `/theory/python` và thực hành `/practice/python-data-analyst` giữ riêng. Tiến độ dùng course `theory/python-data-analyst`, bài `python-da-basic-01` đến `08`; cần build web và auth.

Nguồn tham khảo: [pandas tutorials](https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html), [NumPy basics](https://numpy.org/doc/stable/user/absolute_beginners.html), [Seaborn tutorial](https://seaborn.pydata.org/tutorial.html). Ví dụ tự biên soạn với dữ liệu giả lập; không yêu cầu file ngoài. CSV dùng StringIO; Excel mẫu được tạo và đọc lại trong BytesIO bằng openpyxl. Runtime lý thuyết dùng các wheel Seaborn/openpyxl đã có trong public/python-wheels.

### Các bài Python được chia nhỏ

Hai khóa Python Học tập đều có 8 chương, mỗi chương gồm nhiều bài: nền tảng 33 bài (4/4/4/4/4/5/4/4), Data Analyst cơ bản 33 bài (3/4/4/4/4/6/4/4). Mỗi bài có một trọng tâm, ví dụ riêng, đầu ra mẫu; có nút Bài trước/Bài tiếp theo. Mã bài mới `py-zero-CC-LL` và `py-da-basic-CC-LL`; lịch sử hoàn thành các bài tổng hợp cũ vẫn được giữ nhưng không tự đánh dấu hoàn thành các bài nhỏ. Build web/auth để cập nhật danh mục XP.

### Lập trình Python (Trung cấp)

Khóa Học tập `/theory/python-intermediate` có 40 bài trong 8 chương (5/5/6/5/5/5/4/5), theo syllabus cấu trúc dữ liệu nâng cao, hàm nâng cao, OOP, exception/debugging, module/project, file/CSV/JSON/regex, iterator/generator và clean code/type hints/hiệu năng/unittest. Nội dung `src/pythonIntermediateTopics.json`; mỗi bài có giải thích, code mẫu, kết quả đối chiếu và nút trước/sau, không có phần Tự luyện.

Đầu ra: viết chương trình có cấu trúc, tái sử dụng code, xử lý dữ liệu từ file và debug lỗi thường gặp. Các ví dụ file dùng TemporaryDirectory; lệnh venv/pip, debugger tương tác và cấu trúc project được hướng dẫn cho máy riêng. Tiến độ course `theory/python-intermediate`, mã bài `py-intermediate-CC-LL`, độc lập với hai khóa Python khác; build web/auth để cập nhật XP.

Nguồn tham khảo: [Python classes](https://docs.python.org/3/tutorial/classes.html), [errors and exceptions](https://docs.python.org/3/tutorial/errors.html), [unittest](https://docs.python.org/3/library/unittest.html). Ví dụ được biên soạn riêng.

### Python cho Data Analyst (Trung cấp)

Khóa `/theory/python-data-analyst-intermediate` có 8 chương, 42 bài (6/5/5/6/5/6/5/4): pandas nâng cao, cleaning, transformation, thời gian, thống kê, kinh doanh, visualization, pipeline hoàn chỉnh. Nội dung ở `src/pythonAnalystIntermediateTopics.json`; mỗi bài có code riêng và kết quả đối chiếu, không có Tự luyện. Tiến độ/XP riêng theo course trên và mã `py-da-intermediate-CC-LL`.

Pivot/melt/reshaping được học cùng một bài; hypothesis testing đi cùng t-test/chi-square; EDA đi cùng kiểm chứng; storytelling đi cùng trình bày insight để đủ 42 bài đề xuất. Dữ liệu giả lập, thống kê nêu rõ giả định/giới hạn. Plotly chạy trong worker với wheel cục bộ và xuất HTML vào iframe sandbox allow-scripts; biểu đồ tải Plotly.js từ CDN. Build web/auth khi triển khai.

Nguồn tham khảo: [pandas windowing](https://pandas.pydata.org/docs/user_guide/window.html), [SciPy stats](https://docs.scipy.org/doc/scipy/reference/stats.html), [Plotly](https://plotly.com/python/).

### Python cho Data Analyst (Nâng cao)

Khóa `/theory/python-data-analyst-advanced` có 8 chương, 45 bài (5/5/6/6/5/6/6/6), phủ tối ưu pandas/NumPy, dữ liệu lớn, pipeline, thống kê/kiểm định, chuỗi thời gian, kinh doanh, mô hình đa biến và báo cáo tự động. Nội dung `src/pythonAnalystAdvancedTopics.json`. Mã bài `py-da-advanced-CC-LL`, tiến độ course riêng, không Tự luyện; build web/auth để cập nhật XP.

Ví dụ tự tạo dữ liệu; Pyodide hỗ trợ statsmodels/pyarrow/polars để chạy OLS, logistic, ARIMA, Parquet và Polars trên web. Dask/Streamlit và scheduling server có hướng dẫn/code cho máy riêng, còn demo web minh họa phép xử lý hoặc hàm lõi; không khởi động cluster/app/server thật. API extraction dùng payload giả lập, SQLite in-memory. Nêu assumptions và giới hạn khi diễn giải inference, causal claim, CLV và dự báo.

Nguồn tham khảo: [statsmodels](https://www.statsmodels.org/stable/user-guide.html), [Dask DataFrame](https://docs.dask.org/en/stable/dataframe.html), [Polars lazy](https://docs.pola.rs/user-guide/lazy/using/).

### Minh họa Python cơ bản

Khóa Lập trình python (cơ bản) có sơ đồ riêng cho cả 33 bài, mô tả giá trị, luồng thực thi, điều kiện, từng lượt lặp và đầu vào/đầu ra của hàm. Nội dung được viết lại với ví dụ gần gũi, giải nghĩa thuật ngữ ngay khi xuất hiện; giữ mã bài và tiến độ. Minh họa trong `src/PythonFoundationIllustration.tsx` dùng HTML/CSS và mũi tên SVG, đọc được trên desktop/mobile, không cần ảnh hay thư viện tải ngoài.

### SQL cơ bản cho người mới

Lớp `/theory/sql` gồm 36 bài con trong 7 nhóm, dữ liệu nội dung ở `src/sqlBeginnerTopics.json`. Mỗi bài có câu hỏi, giải thích ngắn với SQL trong dấu backtick để tô màu, một ví dụ chính và bảng dữ liệu chỉ chứa cột cần dùng. Các ID bài cũ được giữ để không mất liên kết và tiến độ; bài con mới có tiến độ riêng.

Minh họa được sinh bằng `node scripts/generate-sql-basic-visuals.mjs` khi Vite đang chạy ở cổng 4173 (hoặc cấu hình `SQL_VISUAL_BASE_URL`). Script chạy mọi bước bằng SQL runtime thật; `tests/sql-basic-visual.spec.ts` đối chiếu kết quả, kiểm tra màu cú pháp, điều hướng và màn hình nhỏ. Chạy build để đồng bộ danh mục 36 bài cho server.

Thông tin thẻ lớp tại Theory được quản lý ở `/admin?tab=theory-courses`. Bảng SQLite `theory_courses` lưu tên, mô tả, nhãn, cấp độ, thứ tự, trạng thái hiển thị và người/thời gian chỉnh sửa. Dữ liệu khởi tạo lấy từ `server/theory-catalog.json` (sinh khi build), chỉ chèn lớp chưa có và không ghi đè thay đổi của admin. `GET/PATCH /api/admin/theory-courses` yêu cầu quyền admin; PATCH kiểm tra same-origin và dữ liệu. API công khai `/api/learning/courses` trả `theoryCards` cho thư viện; tên lớp chính đồng bộ với ghi danh, My Learning và breadcrumb. Ẩn thẻ chỉ bỏ khỏi thư viện, không xóa bài, ghi danh hoặc thu hồi quyền học. Nội dung bài học vẫn quản lý trong source.

Lớp Toán ứng dụng cho Phân tích dữ liệu: `/theory/applied-math`, 12 nhóm × 3 bài = 36 bài. Chương trình ở `src/appliedMathCurriculum.ts`, bài tập/đáp án ở `src/appliedMathLessons.ts`. Mỗi bài gồm câu hỏi, đơn vị, kết quả số và lời giải; nhập đúng lưu hoàn thành vào `theory/applied-math`. Chấp nhận dấu phẩy hoặc chấm thập phân, không nhận dấu phân cách hàng nghìn. Bài tập minh họa dùng dữ liệu giả lập. Lớp thuộc Học tư duy, mặc định miễn phí và mở sau ghi danh; admin có thể sửa thông tin/học phí như các lớp khác.

### Gói tài khoản Plus

Thứ tự gói trên trang nâng cấp: **Free → Plus → Pro**. Admin có thể cấp Plus trong `/admin?tab=users` hoặc dùng `node server/set-role.mjs learner@example.com plus`. Plus mở các lớp tự học (`theory/`) và thực hành (`practice/`) sau khi ghi danh, kể cả lớp cần duyệt trước đây. Plus không mở nội dung chỉ dành cho admin, lớp đang cập nhật hay E-learning dành riêng cho Pro. Lớp Zoom vẫn cần ghi danh và duyệt riêng. Plus chưa có giá hoặc thời hạn tự động; thay đổi này không tự nâng cấp tài khoản hiện có.

Khi khởi động, server tự bổ sung Plus vào ràng buộc role của SQLite bằng migration trong transaction, giữ nguyên tài khoản, phiên đăng nhập, ghi danh và khóa ngoại.


Lớp thực hành **Thực hành SQL trên bộ dữ liệu Marketing** tại `/practice/sql-marketing`: 40 tình huống do tác giả cung cấp, 4 cấp độ, 11 bảng liên quan và ba bộ dữ liệu kiểm chứng trên SQL Server thật. Tự chọn bảng, khóa JOIN và cách truy vấn; có sơ đồ/từ điển dữ liệu, gợi ý, lời giải, chạy/chấm bài và lưu tiến độ riêng. Xem [quy ước và kiểm chứng](docs/sql-marketing.md). `npm run check:sql-marketing` kiểm tra 120 lượt native cùng đối soát doanh thu, attribution, giỏ hàng và bất thường theo ngày.
