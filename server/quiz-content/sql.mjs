import { DatabaseSync } from 'node:sqlite'
import { q, code, set, variants } from './helpers.mjs'

const db = new DatabaseSync(':memory:')
db.exec(`
CREATE TABLE orders(id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER, status TEXT, day TEXT);
INSERT INTO orders VALUES
 (1,'An',80,'paid','2026-01-01'),(2,'An',120,'paid','2026-01-03'),(3,'Bình',100,'paid','2026-01-03'),
 (4,'Bình',40,'cancel','2026-02-01'),(5,'Chi',NULL,'paid','2026-02-02'),(6,'Chi',100,'paid','2026-02-04');
CREATE TABLE clients(name TEXT PRIMARY KEY);
INSERT INTO clients VALUES ('An'),('Bình'),('Chi'),('Dung');
CREATE TABLE items(order_id INTEGER, product TEXT);
INSERT INTO items VALUES (1,'Trà'),(1,'Bánh'),(2,'Trà'),(3,'Bánh'),(6,'Trà'),(6,'Sữa');
`)
const o = (sql, answer, wrong, explain) => {
  const statement = db.prepare(sql)
  const raw = statement.all().map(row => Object.values(row).map(value => value === null ? 'NULL' : String(value)).join(' | ')).join('; ')
  if (raw !== String(answer)) throw new Error(`Sai đáp án SQL: ${sql} → ${raw}`)
  const tables = Object.entries(fixtures)
    .filter(([name]) => new RegExp(`\\b${name}\\b`).test(sql))
    .map(([, table]) => table)
  return q('Chạy truy vấn này trong SQLite. Kết quả là gì?', answer, wrong, explain, { ...code(sql), tables })
}
const fixtures = Object.fromEntries(['orders', 'clients', 'items'].map(name => {
  const query = db.prepare(`SELECT * FROM ${name}`)
  return [name, {
    title: name,
    columns: query.columns().map(column => column.name),
    rows: query.all().map(row => Object.values(row).map(value => value ?? 'NULL')),
  }]
}))
const choose = (prompt, answer, differences, explanation, snippet) => q(prompt, answer, differences, explanation, snippet && code(snippet))
const basic = 'Cơ bản', middle = 'Trung bình', high = 'Nâng cao'

export const sqlSets = [
  set('sql-fundamentals', 'SQL Fundamentals', basic, 'Cú pháp SELECT và thứ tự xử lý truy vấn.', [
    ...variants(
      i => o(`SELECT COUNT(*) FROM orders WHERE status='${i ? 'cancel' : 'paid'}'`, i ? 1 : 5, i ? [0,2,6] : [4,6,3], 'WHERE lọc các dòng trước khi COUNT(*) đếm.'),
      i => o(`SELECT COUNT(DISTINCT ${i ? 'status' : 'customer'}) FROM orders`, i ? 2 : 3, i ? [1,3,6] : [2,5,6], 'DISTINCT nằm trong COUNT nên đếm giá trị khác nhau của đúng cột.'),
      i => o(`SELECT id FROM orders ORDER BY id ${i ? 'DESC' : 'ASC'} LIMIT 2`, i ? '6; 5' : '1; 2', i ? ['5; 6','6; 4','1; 2'] : ['2; 1','6; 5','1; 3'], 'ORDER BY quyết định thứ tự trước khi LIMIT giữ hai dòng đầu.'),
    ),
    choose('Đã nhóm theo customer và đặt SUM(amount) là total. Muốn chỉ giữ nhóm có total hơn 100, mệnh đề nào hợp lý?', 'HAVING SUM(amount) > 100', ['WHERE SUM(amount) > 100','GROUP BY SUM(amount) > 100','ORDER BY total > 100'], 'HAVING lọc sau khi phép tổng hợp của nhóm đã được tính.'),
    choose('SELECT chỉ có customer và SUM(amount). Thành phần nào tạo một nhóm cho mỗi khách?', 'GROUP BY customer', ['ORDER BY customer','DISTINCT amount','WHERE customer IS NOT NULL'], 'GROUP BY định nghĩa cấp tổng hợp; sắp xếp chỉ đổi vị trí các dòng.'),
    choose('Tên cột kết quả đổi thành revenue bằng AS. Cột amount trong bảng gốc ra sao?', 'Vẫn tên amount', ['Đổi thành revenue','Có thêm cột revenue','Mất tên ở các truy vấn sau'], 'AS đặt tên cho đầu ra của câu truy vấn hiện tại.'),
    choose('Muốn lọc các dòng paid rồi mới nhóm khách. Vị trí đúng trong câu SQL là gì?', 'WHERE status trước GROUP BY', ['WHERE status sau GROUP BY','HAVING status trước WHERE','ORDER BY status trước GROUP BY'], 'Cú pháp và mục đích đều đặt WHERE trước GROUP BY.'),
  ]),
  set('sql-filter-sort', 'Filtering & Sorting', basic, 'Kết hợp điều kiện, sắp thứ tự và lấy dòng đầu.', variants(
    i => o(`SELECT COUNT(*) FROM orders WHERE amount ${i ? '>' : '>='} 100`, i ? 1 : 3, i ? [0,2,3] : [1,2,4], 'Chỉ >= lấy cả hai đơn có amount đúng 100.'),
    i => o(`SELECT id FROM orders WHERE amount=100 ORDER BY id ${i ? 'DESC' : 'ASC'} LIMIT 1`, i ? 6 : 3, [1,2,4], 'Hai đơn bằng tiền được tách theo hướng sắp xếp id.'),
    i => o(`SELECT COUNT(*) FROM orders WHERE status='paid' AND amount ${i ? '> 100' : '< 100'}`, 1, [0,2,3], 'AND đòi cả hai điều kiện; giá trị NULL không thỏa phép so sánh.'),
    i => o(`SELECT COUNT(*) FROM orders WHERE customer IN (${i ? "'An','Chi','Bình'" : "'An','Chi'"})`, i ? 6 : 4, i ? [2,3,5] : [2,3,6], 'IN khớp với bất kỳ giá trị nào trong danh sách.'),
    i => o(`SELECT id FROM orders WHERE id BETWEEN ${i ? '3 AND 5' : '2 AND 4'} ORDER BY id`, i ? '3; 4; 5' : '2; 3; 4', i ? ['3; 4','4; 5','2; 3; 4'] : ['2; 3','3; 4','1; 2; 3'], 'BETWEEN giữ cả hai đầu mút.'),
  )),
  set('sql-aggregation', 'SQL Aggregation', basic, 'Giải đúng bài đếm, tổng, trung bình và nhóm.', variants(
    i => o(`SELECT COUNT(${i ? 'amount' : '*'}) FROM orders`, i ? 5 : 6, i ? [3,4,6] : [3,4,5], 'COUNT(cột) bỏ NULL, COUNT(*) đếm dòng.'),
    i => o(`SELECT SUM(amount) FROM orders WHERE customer='${i ? 'Bình' : 'An'}'`, i ? 140 : 200, i ? [100,120,240] : [120,140,220], 'Cộng tiền của hai đơn thuộc đúng khách.'),
    i => o(`SELECT AVG(amount) FROM orders WHERE customer='${i ? 'Bình' : 'Chi'}'`, i ? 70 : 100, i ? [40,60,100] : [0,50,200], 'AVG bỏ NULL rồi lấy tổng chia số giá trị có mặt.'),
    i => o(`SELECT COUNT(*) FROM (SELECT customer FROM orders GROUP BY customer HAVING SUM(amount) ${i ? '> 140' : '>= 140'})`, i ? 1 : 2, [0,3,4], 'Tổng theo khách lần lượt là 200, 140, 100. HAVING lọc các nhóm.'),
    i => o(`SELECT COUNT(DISTINCT amount) FROM orders WHERE status ${i ? "= 'paid'" : "IN ('paid','cancel')"}`, i ? 3 : 4, i ? [2,4,5] : [2,3,5], 'Giá 100 lặp và NULL bỏ qua. Đơn hủy thêm giá 40 khi được tính.'),
  )),
  set('sql-join', 'SQL JOIN', middle, 'Theo dõi số dòng, khóa trùng và dòng không khớp.', variants(
    i => o(`SELECT COUNT(*) FROM clients c ${i ? 'LEFT' : 'INNER'} JOIN orders o ON c.name=o.customer`, i ? 7 : 6, i ? [4,6,8] : [3,4,7], 'Mỗi cặp khớp cho một dòng. LEFT JOIN thêm Dung chưa có đơn.'),
    i => o(`SELECT COUNT(${i ? 'o.id' : '*'}) FROM clients c LEFT JOIN orders o ON c.name=o.customer WHERE c.name='Dung'`, i ? 0 : 1, i ? [1,2,4] : [0,2,4], 'Dòng Dung được giữ nhưng mã đơn là NULL.'),
    i => o(`SELECT COUNT(*) FROM orders o ${i ? 'LEFT' : 'INNER'} JOIN items i ON o.id=i.order_id`, i ? 8 : 6, i ? [4,6,7] : [4,7,8], 'Có sáu cặp khớp. LEFT JOIN còn giữ hai đơn 4 và 5 không có món.'),
    i => o(`SELECT COUNT(DISTINCT o.id) FROM orders o ${i ? 'LEFT' : 'INNER'} JOIN items i ON o.id=i.order_id`, i ? 6 : 4, i ? [4,7,8] : [3,6,8], 'Đếm DISTINCT theo mã đơn, không theo số cặp ghép.'),
    i => o(`SELECT COUNT(*) FROM clients c LEFT JOIN orders o ON c.name=o.customer ${i ? "AND o.status='paid'" : "WHERE o.status='paid'"}`, i ? 6 : 5, i ? [4,5,7] : [4,6,7], 'Điều kiện trong ON giữ khách không có đơn paid dưới dạng NULL; WHERE loại dòng NULL.'),
  )),
  set('sql-null', 'NULL trong SQL', middle, 'So sánh NULL, giá trị thay thế và hành vi hàm tổng hợp.', [
    ...variants(
      i => o(`SELECT COUNT(*) FROM orders WHERE amount IS ${i ? 'NOT ' : ''}NULL`, i ? 5 : 1, [0,2,6], 'IS NULL và IS NOT NULL kiểm tra biểu diễn giá trị thiếu.'),
      i => o(`SELECT SUM(COALESCE(amount,${i ? 20 : 0})) FROM orders`, i ? 460 : 440, i ? [420,440,480] : [400,420,460], 'COALESCE thay đúng một amount NULL bằng giá trị dự phòng.'),
      i => o(`SELECT COUNT(*) FROM orders WHERE amount ${i ? '<>' : '='} NULL`, 0, [1,5,6], 'So sánh thông thường với NULL cho UNKNOWN, nên WHERE không giữ dòng nào.'),
    ),
    choose('Trong SQL Server, hàm nào thay NULL bằng 0 với cú pháp nhận đúng hai đối số?', 'ISNULL(amount, 0)', ['NULLIF(amount, 0)','ISNULL(0, amount)','NULLIF(0, amount)'], 'ISNULL trên SQL Server trả đối số thứ hai khi đối số đầu NULL. NULLIF thực hiện quy tắc khác.'),
    choose('Cần lấy email, nếu thiếu lấy số điện thoại, nếu cả hai thiếu thì ghi “Chưa có”. Dùng biểu thức nào theo thứ tự đó?', "COALESCE(email, phone, 'Chưa có')", ["COALESCE(phone, email, 'Chưa có')","NULLIF(email, phone)","COALESCE('Chưa có', phone, email)"], 'COALESCE trả đối số khác NULL đầu tiên theo thứ tự.'),
    choose('SUM chạy trên một nhóm mà tất cả giá trị đều NULL. Mặc định kết quả là gì?', 'NULL', ['0','1','Lỗi kiểu dữ liệu'], 'SUM bỏ giá trị NULL, và khi không có giá trị đầu vào hợp lệ nó trả NULL.'),
    choose('Điều kiện customer NOT IN một danh sách có NULL có thể loại cả các mã không khớp. Viết gì để diễn đạt “không có dòng khớp” an toàn hơn?', 'NOT EXISTS với điều kiện nối', ['NOT IN có thêm DISTINCT','NOT IN đặt NULL cuối danh sách','IN có thêm GROUP BY'], 'NOT EXISTS kiểm tra sự tồn tại của dòng khớp, tránh trường hợp so sánh với NULL trong NOT IN.'),
  ]),
  set('sql-cte', 'Subquery & CTE', middle, 'Tách bước truy vấn và theo dõi kết quả trung gian.', variants(
    i => o(`WITH t AS (SELECT customer, SUM(amount) total FROM orders GROUP BY customer) SELECT COUNT(*) FROM t WHERE total ${i ? '>=' : '>'} 140`, i ? 2 : 1, [0,3,4], 'CTE đưa ra tổng 200, 140 và 100. So sánh lọc trên giá trị đã tổng hợp.'),
    i => o(`SELECT COUNT(*) FROM orders WHERE amount ${i ? '>=' : '>'} (SELECT AVG(amount) FROM orders WHERE amount IS NOT NULL AND id<>4)`, i ? 3 : 1, [0,2,4], 'Trung bình của 80,120,100,100 là 100. >= giữ cả hai đơn bằng 100.'),
    i => o(`SELECT COUNT(*) FROM clients c WHERE ${i ? 'NOT ' : ''}EXISTS (SELECT 1 FROM orders o WHERE o.customer=c.name)`, i ? 1 : 3, [0,2,4], 'EXISTS chỉ xét có ít nhất một đơn khớp; NOT EXISTS giữ Dung.'),
    i => o(`WITH t AS (SELECT id FROM orders WHERE id > ${i ? 4 : 2}) SELECT COUNT(*) FROM t`, i ? 2 : 4, [1,3,6], 'Truy vấn ngoài đếm đúng tập dòng mà CTE trả về.'),
    i => choose(i ? 'Chỉ cần biết mỗi khách có đơn hay không, không muốn nhân số dòng khi có nhiều đơn. Cách nào phù hợp?' : 'Cần truy vấn phụ kiểm tra từng khách ở bảng ngoài. Điều gì khiến truy vấn phụ tương quan?', i ? 'EXISTS với điều kiện theo customer' : 'Tham chiếu mã khách của truy vấn ngoài', i ? ['LEFT JOIN trực tiếp tới từng đơn','CROSS JOIN tới orders','IN trên một danh sách ngày'] : ['Dùng GROUP BY trong truy vấn phụ','Khai báo CTE bên ngoài','Đổi tên cột bằng AS'], i ? 'EXISTS sinh kết quả đúng/sai cho mỗi khách, nên không nhân dòng.' : 'Truy vấn phụ tương quan tham chiếu giá trị của dòng ở truy vấn ngoài.'),
  )),
  set('sql-window', 'Window Functions', high, 'Xếp hạng, tổng lũy kế và giá trị liền kề.', variants(
    i => o(`WITH t AS (SELECT id,${i ? 'DENSE_RANK' : 'RANK'}() OVER (ORDER BY amount DESC) n FROM orders WHERE amount IS NOT NULL) SELECT n FROM t WHERE id=1`, i ? 3 : 4, [1,2,5], '120 đứng đầu, hai đơn 100 đồng hạng. RANK nhảy một hạng, DENSE_RANK không nhảy.'),
    i => o(`WITH t AS (SELECT id,SUM(amount) OVER (ORDER BY id ROWS UNBOUNDED PRECEDING) n FROM orders) SELECT n FROM t WHERE id=${i ? 3 : 2}`, i ? 300 : 200, [80,120,440], 'Tổng lũy kế tính từ dòng đầu theo id đến đúng dòng đang xét.'),
    i => o(`WITH t AS (SELECT id,ROW_NUMBER() OVER (PARTITION BY customer ORDER BY id ${i ? 'DESC' : 'ASC'}) n FROM orders) SELECT n FROM t WHERE id=2`, i ? 1 : 2, [0,3,4], 'PARTITION BY bắt đầu lại cho từng khách; thứ tự id quyết định hạng của đơn 2.'),
    i => o(`WITH t AS (SELECT id,${i ? 'LEAD' : 'LAG'}(amount) OVER (ORDER BY id) n FROM orders) SELECT n FROM t WHERE id=2`, i ? 100 : 80, [40,120,200], 'LAG đọc dòng trước và LEAD đọc dòng sau theo thứ tự cửa sổ.'),
    i => o(`SELECT SUM(n) FROM (SELECT COUNT(*) OVER (${i ? 'PARTITION BY status' : 'PARTITION BY customer'}) n FROM orders)`, i ? 26 : 12, [6,18,36], 'Giá trị đếm cửa sổ lặp trên từng dòng. Theo khách có ba nhóm hai dòng; theo trạng thái có nhóm năm và nhóm một.'),
  )),
  set('sql-dates', 'Date & Time Functions', middle, 'Lọc khoảng ngày an toàn, nhóm kỳ và đọc mốc thời gian.', variants(
    i => o(`SELECT COUNT(*) FROM orders WHERE day >= '2026-0${i ? 2 : 1}-01' AND day < '2026-0${i ? 3 : 2}-01'`, 3, [2,4,6], 'Khoảng nửa mở giữ đủ ngày đầu tháng và loại ngày đầu tháng sau.'),
    i => o(`SELECT strftime('%${i ? 'd' : 'm'}',day) FROM orders WHERE id=6`, i ? '04' : '02', i ? ['02','06','26'] : ['04','06','26'], '%m là tháng, %d là ngày trong tháng.'),
    i => o(`SELECT date('2026-02-01','${i ? '+1' : '-1'} day')`, i ? '2026-02-02' : '2026-01-31', i ? ['2026-01-31','2026-02-01','2026-03-01'] : ['2026-02-01','2026-02-02','2026-01-30'], 'date áp dụng phép cộng hoặc trừ ngày, kể cả khi đi qua ranh giới tháng.'),
    i => o(`SELECT CAST(julianday('2026-01-0${i ? 5 : 3}') - julianday('2026-01-01') AS INTEGER)`, i ? 4 : 2, i ? [3,5,6] : [1,3,4], 'Hiệu hai ngày đo số ngày đã trôi qua; không cộng thêm một cho ngày đầu.'),
    i => choose(i ? 'Cần nhóm ngày của nhiều năm theo tháng nhưng giữ riêng từng năm. Khóa nhóm nào phù hợp?' : 'Cột chứa cả giây lẻ. Muốn lấy trọn ngày 01-02 theo giờ lưu trữ. Điều kiện nào đáng tin cậy?', i ? "strftime('%Y-%m', day)" : "ts >= '2026-02-01' AND ts < '2026-02-02'", i ? ["strftime('%m', day)","strftime('%d', day)","strftime('%Y', day)"] : ["ts = '2026-02-01'","ts <= '2026-02-01 23:59:59'","ts > '2026-02-01' AND ts <= '2026-02-02'"], 'Giữ đủ đơn vị thời gian cần nhóm hoặc dùng mốc đầu kỳ kế tiếp để tránh bỏ sót giá trị lẻ.'),
  )),
  set('sql-debugging', 'SQL Debugging', high, 'Sửa lỗi lọc, nhân dòng và hiểu đúng cấp dữ liệu.', variants(
    i => choose(i ? 'Đếm số đơn theo khách nhưng COUNT(*) cho khách chưa mua bằng 1 sau LEFT JOIN. Đổi gì?' : 'Lọc đơn paid trong WHERE khiến LEFT JOIN mất khách chưa mua. Đổi gì?', i ? 'COUNT(o.id)' : "Đưa o.status='paid' vào ON", i ? ['COUNT(c.name)','COUNT(DISTINCT c.name)','SUM(1)'] : ['Đổi sang INNER JOIN','Thêm DISTINCT','Chuyển điều kiện sang ORDER BY'], i ? 'Mã đơn NULL ở dòng không khớp nên không bị đếm.' : 'ON định nghĩa cặp khớp; LEFT JOIN vẫn giữ khách bên trái.'),
    i => choose(i ? 'Hai đơn cùng giá trị. SUM(DISTINCT total) bị thiếu sau khi nối món. Cách sửa?' : 'Chỉ muốn biết đơn nào có món thuộc nhóm Trà. JOIN làm mã đơn trùng. Cách tránh nhân dòng?', i ? 'Khôi phục một dòng mỗi order_id rồi SUM(total)' : 'Dùng EXISTS theo order_id và nhóm món', i ? ['SUM(DISTINCT total) với ROUND','AVG(total) nhân số dòng món','Giữ JOIN rồi thêm ORDER BY total'] : ['LEFT JOIN rồi SUM(total)','JOIN rồi COUNT(*)','CROSS JOIN rồi GROUP BY tên món'], 'Cấp cần giữ là một dòng mỗi đơn. Cách viết phải phản ánh cấp đó.'),
    i => choose(i ? 'Hai trạng thái phải là paid hoặc shipped, và cả hai đều phải có amount từ 100. Biểu thức nào giữ đúng?' : 'Chỉ muốn giữ mã khách không khớp, truy vấn phụ có thể chứa NULL. Cách nào ổn định?', i ? "amount>=100 AND status IN ('paid','shipped')" : 'NOT EXISTS với điều kiện khớp mã', i ? ["amount>=100 AND status='paid' OR status='shipped'","amount>100 AND status IN ('paid','shipped')","amount>=100 OR status IN ('paid','shipped')"] : ['NOT IN trên truy vấn phụ gốc','NOT IN sau DISTINCT','IN với điều kiện mã không bằng'], 'Điều kiện lọc cần nhóm đúng theo ý định và xử lý NULL tường minh.'),
    i => choose(i ? 'Chạy LIMIT 10 nhiều lần trùng dữ liệu nhưng hệ thống không cam kết thứ tự. Sửa gì?' : 'Phân trang theo amount bị lặp khi nhiều đơn bằng giá. Thêm gì để thứ tự xác định?', i ? 'ORDER BY khóa duy nhất trước LIMIT' : 'Thêm order_id làm khóa sắp xếp phụ', i ? ['Tăng LIMIT lên 11','DISTINCT trên một cột tùy ý','Đưa LIMIT ra CTE không sắp xếp'] : ['Đảo ASC sang DESC','Chỉ thêm WHERE amount IS NOT NULL','Dùng OFFSET lớn hơn'], 'Thứ tự hoàn toàn xác định cần một khóa phân biệt các dòng còn bằng nhau.'),
    i => choose(i ? 'Báo cáo đến hết ngày 31, mã cũ so <= 23:59:59 và bỏ các dấu thời gian có mili giây. Sửa gì?' : 'Báo cáo tháng dùng tên tháng, gộp tháng Một của hai năm. Sửa gì?', i ? 'Dùng dấu < với đầu ngày 01 tiếp theo' : 'Nhóm theo cả năm và tháng', i ? ['Dùng dấu <= với đầu ngày 01','Đưa mọi dấu thời gian về 23:59:59','Tăng phút lên 60'] : ['Sắp theo tên tháng','Nhóm theo số ngày trong tháng','Chỉ nhóm theo quý'], 'Khóa thời gian phải giữ độ chi tiết cần thiết và dùng ranh giới rõ.'),
  )),
  set('sql-output-challenge', 'SQL Output Challenge', high, 'Dự đoán đầu ra của truy vấn nhiều bước.', variants(
    i => o(`WITH p AS (SELECT customer,SUM(amount) s FROM orders WHERE status='paid' GROUP BY customer) SELECT customer FROM p WHERE s ${i ? '>' : '='} 100 ORDER BY customer`, i ? 'An' : 'Bình; Chi', i ? ['Bình','Chi','An; Chi'] : ['An','Bình','An; Bình'], 'Sau lọc paid, tổng của An là 200, Bình và Chi là 100.'),
    i => o(`SELECT COUNT(*) FROM orders o WHERE ${i ? 'NOT ' : ''}EXISTS (SELECT 1 FROM items i WHERE i.order_id=o.id)`, i ? 2 : 4, [0,5,6], 'Chỉ bốn mã đơn có món, dù bảng items có sáu dòng.'),
    i => o(`SELECT SUM(amount) FROM orders WHERE id IN (SELECT order_id FROM items WHERE product='${i ? 'Bánh' : 'Trà'}')`, i ? 180 : 300, i ? [80,100,300] : [100,180,400], 'IN chọn mã đơn khớp một lần. Trà có đơn 1, 2, 6; Bánh có đơn 1, 3.'),
    i => o(`WITH t AS (SELECT id,RANK() OVER (ORDER BY amount DESC) r FROM orders WHERE amount IS NOT NULL) SELECT COUNT(*) FROM t WHERE r ${i ? '<=' : '<'} 2`, i ? 3 : 1, [0,2,4], '120 có hạng 1; hai đơn 100 cùng hạng 2.'),
    i => o(`SELECT COUNT(*) FROM (SELECT customer FROM orders GROUP BY customer HAVING COUNT(amount) ${i ? '= 1' : '= 2'})`, i ? 1 : 2, [0,3,6], 'Chi chỉ có một amount có giá trị; An và Bình có hai.'),
  )),
]
db.close()
