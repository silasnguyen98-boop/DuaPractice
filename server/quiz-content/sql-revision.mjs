import { items } from './helpers.mjs'

export const sqlRevision = {
'sql-fundamentals': {
  prompts: ['Sau khi lọc trạng thái paid, COUNT(*) đếm bao nhiêu đơn?', 'Có bao nhiêu tên khách khác nhau trong kết quả COUNT(DISTINCT)?', 'Hai mã đơn đầu theo thứ tự id tăng dần là gì?'],
  add: items(`
Cần cột tên khách và tiền đơn, chỉ hiện đơn đã thanh toán. Truy vấn nào đúng?|SELECT customer, amount FROM orders WHERE status='paid'|SELECT customer, amount FROM orders ORDER BY status='paid'|SELECT customer, amount WHERE status='paid' FROM orders|SELECT status, amount FROM orders WHERE status='paid'|SELECT chọn cột đầu ra, FROM chọn nguồn và WHERE lọc dòng.
Viết SELECT DISTINCT customer, status. Hai dòng cùng khách nhưng khác trạng thái có còn xuất hiện riêng không?|Có, DISTINCT áp dụng trên cặp customer và status|Không, DISTINCT chỉ áp dụng cho cột đầu|Không, DISTINCT luôn giữ một dòng cho mỗi khách|Có, nhưng chỉ khi có ORDER BY|DISTINCT giữ mỗi tổ hợp cột đầu ra một lần.
Muốn lấy mã đơn và cột tính amount * 0.9 tên net_amount, không thay dữ liệu nguồn. Dùng gì?|SELECT id, amount * 0.9 AS net_amount FROM orders|SELECT id, net_amount * 0.9 AS amount FROM orders|UPDATE orders SET amount = amount * 0.9|SELECT id, amount FROM orders WHERE amount * 0.9|Phép tính và bí danh trong SELECT tạo giá trị đầu ra mà không sửa bảng.
`),
},
'sql-filter-sort': {
  prompts: ['Có bao nhiêu đơn có số tiền từ 100 trở lên?', 'Nếu hai đơn đều có giá 100, LIMIT lấy mã nào sau khi sắp tăng dần?', 'Có bao nhiêu đơn thỏa đồng thời paid và số tiền dưới 100?', 'Bộ lọc IN giữ lại bao nhiêu đơn của An hoặc Chi?', 'Mã đơn nào nằm trong khoảng BETWEEN 2 AND 4?'],
  add: items(`
Muốn lấy đơn paid từ 200 trở lên hoặc tất cả đơn refund. Biểu thức nào đúng?|status='refund' OR (status='paid' AND amount>=200)|status IN ('paid','refund') AND amount>=200|status='refund' AND status='paid' OR amount>=200|status IN ('paid','refund') OR amount>=200|Điều kiện tiền chỉ áp cho nhánh paid.
Tên bắt đầu bằng An và có thể có ký tự nối sau, chẳng hạn An, Anh, An Bình. Mẫu LIKE nào phù hợp?|LIKE 'An%'|LIKE '%An'|LIKE 'An_'|LIKE '%An%'|Phần trăm có thể khớp không hoặc nhiều ký tự sau tiền tố.
Muốn xếp các đơn theo tiền giảm dần, khi bằng tiền lấy mã nhỏ hơn đứng trước. Viết gì?|ORDER BY amount DESC, id ASC|ORDER BY id ASC, amount DESC|ORDER BY amount ASC, id DESC|ORDER BY amount DESC, id DESC|Khóa đầu quyết định thứ tự chính, khóa sau dùng khi bằng tiền.
Sau khi sắp theo id tăng, muốn trang thứ hai gồm dòng 4 đến 6. Trong SQLite dùng gì?|LIMIT 3 OFFSET 3|LIMIT 6 OFFSET 3|LIMIT 3 OFFSET 4|LIMIT 4 OFFSET 3|Bỏ qua ba dòng đầu rồi lấy đúng ba dòng tiếp theo.
Muốn lấy cả đơn có amount khác 100 lẫn đơn chưa biết amount. Mệnh đề nào đúng?|WHERE amount <> 100 OR amount IS NULL|WHERE amount <> 100|WHERE amount NOT IN (100, NULL)|WHERE amount <> 100 AND amount IS NULL|So sánh với 100 không giữ NULL. Cần một nhánh IS NULL riêng.
`),
},
'sql-aggregation': {
  prompts: ['COUNT(*) của toàn bộ bảng đơn bằng bao nhiêu?', 'Tổng giá trị đơn của An bằng bao nhiêu?', 'AVG tính thế nào với hai đơn của Chi, một đơn chưa có số tiền?', 'Sau HAVING, còn bao nhiêu nhóm khách có tổng ít nhất 140?', 'Có bao nhiêu mức tiền khác nhau khi tính cả đơn paid và cancel?'],
  add: items(`
Mỗi đơn có một dòng. Muốn tổng tiền hoàn và tổng tiền đã trả trên cùng một hàng, dùng cách nào?|Hai SUM(CASE ...) với hai điều kiện trạng thái|GROUP BY status và kỳ vọng chỉ một dòng|COUNT(amount) cho cả hai tổng|SUM(DISTINCT amount) một lần|Tổng có điều kiện tính từng cột từ tập dòng chung.
Ba cửa hàng có số đơn 12, 12 và 19. MAX của số đơn trừ MIN bằng bao nhiêu?|7|12|19|31|Hiệu giữa lớn nhất và nhỏ nhất là 19 − 12.
Bảng gồm ba đơn 100, 100, 80. SUM(DISTINCT amount) trả gì?|180|280|200|100|DISTINCT giữ hai mức tiền khác nhau 100 và 80 trước khi cộng.
Báo cáo cần một dòng cho mỗi cặp cửa hàng và ngày. Chọn GROUP BY nào?|GROUP BY store_id, day|GROUP BY store_id|GROUP BY day|GROUP BY amount, day|Khóa nhóm phải chứa cả hai chiều muốn giữ trong kết quả.
Muốn tỷ lệ doanh thu hoàn trên doanh thu gốc của cả tháng. Tính gì?|SUM(refund_amount) / SUM(gross_amount), ép kiểu số thập phân nếu cần|AVG(refund_amount / gross_amount)|SUM(refund_amount / gross_amount)|SUM(refund_amount) / COUNT(*)|Tỷ lệ tổng cân theo quy mô giao dịch và dùng tổng doanh thu làm nền.
`),
},
'sql-join': {
  prompts: ['INNER JOIN tạo bao nhiêu dòng khi ghép khách với các đơn khớp?', 'LEFT JOIN rồi chỉ giữ khách Dung chưa có đơn còn bao nhiêu dòng?', 'Nối đơn với bảng mặt hàng tạo bao nhiêu cặp khớp?', 'Sau khi nối các dòng mặt hàng, có bao nhiêu mã đơn khác nhau?', 'Đặt điều kiện paid trong WHERE sau LEFT JOIN còn bao nhiêu dòng?'],
  add: items(`
Bảng đơn có mã 1, 2, 3. Bảng giao có mã 2, 3, 4. Nếu FULL OUTER JOIN theo mã, có bao nhiêu mã có mặt ở đúng một bảng?|2|1|3|4|Mã 1 chỉ có ở đơn, mã 4 chỉ có ở giao. Hai mã còn lại khớp.
Ba vùng cần ghép với bốn ngày để tạo lịch báo cáo đầy đủ. CROSS JOIN cho bao nhiêu dòng?|12|7|4|3|Mỗi vùng ghép với mọi ngày, nên số dòng bằng tích.
Bảng lương gồm employee_id và manager_id, cả hai trỏ mã nhân viên. Muốn hiện tên người quản lý và giữ cả người chưa có quản lý, nối thế nào?|LEFT JOIN bảng nhân viên với chính nó theo manager_id = employee_id của bản quản lý|INNER JOIN theo hai employee_id bằng nhau|CROSS JOIN rồi nhóm theo phòng ban|LEFT JOIN theo manager_id ở cả hai bản bảng|Self join theo hai vai trò nhân viên và quản lý, hướng trái giữ người chưa có quản lý.
Hai chi nhánh dùng lại mã sản phẩm và có giá riêng. Điều kiện nối với bảng giá cần gì?|Cùng mã sản phẩm và cùng mã chi nhánh|Chỉ cùng mã sản phẩm|Chỉ mã chi nhánh, rồi chọn giá lớn nhất|Mã sản phẩm hoặc mã chi nhánh trùng|Cặp khóa mới xác định duy nhất giá cần tìm.
Cần liệt kê mặt hàng không có bản ghi khớp ở bảng tồn, bảng tồn có thể chứa mã NULL. Cấu trúc nào trực tiếp?|WHERE NOT EXISTS với điều kiện nối mặt hàng|INNER JOIN với bảng tồn|WHERE item_id NOT IN (SELECT item_id FROM stock)|LEFT JOIN rồi WHERE stock.item_id IS NOT NULL|NOT EXISTS chỉ kiểm tra có dòng khớp nên không bị giá trị NULL ở nhóm khác làm sai lệch.
`),
},
'sql-null': {
  prompts: ['Có bao nhiêu đơn chưa nhập số tiền?', 'Sau khi thay số tiền thiếu bằng 0, tổng tiền của sáu đơn là bao nhiêu?', 'So sánh amount = NULL trong WHERE giữ bao nhiêu đơn?'],
  add: items(`
Có ba giá trị 10, NULL và 20. AVG(COALESCE(amount,0)) khác AVG(amount) ra sao?|10 so với 15|15 so với 10|Cả hai bằng 15|Cả hai bằng 10|COALESCE đưa số 0 vào mẫu số trước khi tính. AVG gốc chỉ chia cho hai giá trị hiện diện.
Muốn chia doanh thu cho số đơn và trả NULL nếu số đơn bằng 0. Viết biểu thức nào?|revenue / NULLIF(order_count, 0)|revenue / COALESCE(order_count, 0)|revenue / NULLIF(0, order_count)|revenue / COALESCE(order_count, 1)|NULLIF biến mẫu số 0 thành NULL để phép chia trả NULL.
Cột giá gồm ba dòng NULL, 0 và 15. COUNT(price) và COUNT(DISTINCT price) lần lượt trả gì?|2 và 2|3 và 2|2 và 3|1 và 1|Giá 0 là giá trị hiện diện. NULL bị bỏ qua trong cả hai phép đếm cột.
`),
},
'sql-cte': {
  prompts: ['Sau khi tính tổng từng khách trong CTE, bao nhiêu khách vượt 140?', 'Có bao nhiêu đơn cao hơn mức trung bình mà truy vấn con tính được?', 'EXISTS tìm được bao nhiêu khách có ít nhất một đơn?', 'Truy vấn ngoài đếm bao nhiêu mã đã được CTE giữ lại?', 'Khi nào truy vấn con được gọi là tương quan?'],
  add: items(`
Cần dùng cùng một tập đơn đã lọc trong hai nhánh UNION ALL của một câu truy vấn. Cách nào giúp tránh viết điều kiện hai lần?|Khai báo CTE một lần và tham chiếu ở cả hai nhánh|Tạo hai CTE giống hệt nhau|Thay mọi WHERE bằng ORDER BY|Dùng GROUP BY ở cuối UNION ALL|CTE cho tên một tập trung gian có thể tái sử dụng trong câu lệnh.
Đặt một CTE với WITH t AS (...), chạy SELECT và kết thúc bằng dấu chấm phẩy. Câu SELECT riêng sau đó có tự thấy t không?|Không, t chỉ có phạm vi của câu lệnh đã khai báo|Có, t trở thành bảng thường|Có, nếu t chứa COUNT|Chỉ thấy nếu SELECT trước có LIMIT|CTE không tự tồn tại qua câu lệnh khác.
Truy vấn dùng amount = (SELECT amount FROM ...) nhưng đề bài cần giữ mọi giá trị của nhiều dòng. Toán tử nào biểu đạt đúng thuộc tập?|IN|=|BETWEEN|LIKE|IN kiểm tra lượng tiền có thuộc bất kỳ giá trị nào của truy vấn con.
CTE đệ quy bắt đầu bằng n=1, phần đệ quy thêm n+1 khi n<4. Không có nhánh khác. Dãy sinh ra gồm gì?|1, 2, 3, 4|1, 2, 3|2, 3, 4|1, 2, 3, 4, 5|Nhánh tạo từ 3 sinh ra 4. Tại dòng 4 điều kiện không còn đúng.
Cần tìm đơn mới nhất cho từng khách, kể cả nếu khách khác có ngày mới hơn. Truy vấn lấy MAX(day) nên lọc theo gì?|Mã khách của dòng ngoài|Ngày lớn nhất trên toàn bảng|Trạng thái bất kỳ của một khách|Số đơn trên toàn kỳ|So sánh với cực đại theo từng khách, giữ đúng nhóm của dòng đang kiểm tra.
`),
},
'sql-window': {
  prompts: ['Đơn 1 đứng hạng bao nhiêu khi hai đơn 100 đồng hạng?', 'Tổng tiền lũy kế đến đơn 2 là bao nhiêu?', 'Đơn 2 đứng số mấy khi đếm lại theo mỗi khách?', 'LAG đọc số tiền nào khi đang xét đơn 2?', 'Cộng các giá trị COUNT(*) cửa sổ ghi trên từng dòng được bao nhiêu?'],
  add: items(`
Ba đơn có giá lần lượt 12, 18, 30. AVG trên cửa sổ ROWS BETWEEN 1 PRECEDING AND CURRENT ROW ở đơn cuối bằng bao nhiêu?|24|20|30|48|Khung tại dòng cuối chỉ giữ hai dòng 18 và 30.
Muốn từng đơn hiện tỷ trọng trong tổng tiền của đúng khách mà vẫn giữ từng dòng. Mẫu số dùng gì?|SUM(amount) OVER (PARTITION BY customer)|SUM(amount) OVER (ORDER BY day)|SUM(amount) trên tất cả khách|COUNT(*) OVER (PARTITION BY customer)|Cửa sổ theo khách không cần ORDER BY khi cần tổng toàn bộ nhóm.
Để ROW_NUMBER luôn chọn cùng một đơn mới nhất khi hai đơn có cùng ngày, thêm gì?|Một khóa duy nhất như id vào ORDER BY của cửa sổ|Chỉ thêm thứ tự ở SELECT ngoài|Xóa PARTITION BY|Thay ngày bằng tên khách ở ORDER BY|Khóa phá hòa phải nằm trong thứ tự quyết định số dòng.
Ba giá trị theo id là 10, 20, 30. LAST_VALUE với khung ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW cho dòng đầu bao nhiêu?|10|30|20|NULL|LAST_VALUE của khung có cận kết thúc tại dòng đầu chỉ thấy giá trị 10.
Muốn lọc chỉ top 2 của từng vùng sau khi tính ROW_NUMBER trong SQLite. Dùng cách nào?|Tính ROW_NUMBER trong CTE hoặc truy vấn con rồi WHERE rn<=2 ở ngoài|WHERE ROW_NUMBER()<=2 trong cùng SELECT|LIMIT 2 sau cùng để lấy 2 mỗi vùng|GROUP BY rn trước khi chạy hàm cửa sổ|Lọc ở truy vấn ngoài diễn ra sau khi giá trị cửa sổ đã được tính.
`),
},
'sql-dates': {
  prompts: ['Khoảng nửa mở lấy được bao nhiêu đơn trong tháng 1?', 'strftime với mẫu %m trả chuỗi nào cho ngày của đơn 6?', 'Lùi một ngày từ mốc 01/02/2026 ra ngày nào?', 'Hai mốc 01/01 và 03/01 cách nhau bao nhiêu ngày?', 'Cột có giây lẻ. Khoảng nào lấy trọn ngày 01/02?'],
  add: items(`
Khóa nhóm nào giữ riêng tháng Một của hai năm khi dữ liệu là ngày hợp lệ trong SQLite?|strftime('%Y-%m', day)|strftime('%m', day)|strftime('%d', day)|strftime('%Y', day)|Mã năm và tháng cùng xuất hiện nên hai tháng thuộc hai năm khác nhau không nhập lại.
Trong SQLite, date('2026-02-16','start of month','+1 month','-1 day') trả gì?|2026-02-28|2026-02-16|2026-03-01|2026-02-01|Về đầu tháng 2, sang đầu tháng 3 rồi lùi một ngày.
Nguồn dùng timestamp UTC, báo cáo gom ngày Việt Nam UTC+7. Sự kiện 20:30 UTC ngày 10/5 thuộc ngày nào tại Việt Nam?|11/5|10/5|9/5|12/5|Cộng 7 giờ thành 03:30 của ngày tiếp theo.
Cột ngày dạng chuỗi DD/MM/YYYY bị ORDER BY ngày sai qua nhiều tháng. Giải pháp nào ổn định?|Chuyển thành kiểu ngày hoặc chuỗi ISO YYYY-MM-DD trước khi sắp xếp|Giữ nguyên và đổi ASC thành DESC|Sắp theo phần DD rồi đến MM|Đổi mọi dấu gạch chéo thành dấu gạch ngang|Chuỗi định dạng ISO sắp theo năm, tháng rồi ngày và khớp thứ tự thời gian.
Muốn báo cáo cả ngày không có giao dịch nhưng vẫn hiện số đơn 0. Chọn nguồn trục ngày nào?|Bảng lịch đầy đủ LEFT JOIN với bảng đơn tổng hợp|Bảng đơn INNER JOIN với bảng lịch|SELECT DISTINCT timestamp từ đơn|Chỉ lấy ngày có tổng lớn hơn 0|Bảng lịch cung cấp các ngày bị thiếu ở bảng giao dịch.
`),
},
'sql-debugging': {
  add: items(`
Báo cáo lấy tổng tiền sau UNION, hai cửa hàng có một dòng giống hệt nhau vì chưa chọn mã cửa hàng. Muốn giữ cả hai dòng, sửa thành gì?|UNION ALL|UNION thêm DISTINCT|GROUP BY amount|Thêm WHERE amount IS NOT NULL|UNION khử dòng giống hệt, UNION ALL giữ các bản ghi từ hai nguồn.
Một tỷ lệ trả 0 dù tử số 7 và mẫu số 20 trong SQLite. Cách nào sửa khi cả hai cột là số nguyên?|CAST(numerator AS REAL) / denominator|CAST(numerator / denominator AS REAL)|ROUND(numerator / denominator, 2)|CAST(denominator AS INTEGER) trước phép chia|Ép kiểu sau phép chia không phục hồi phần thập phân đã mất.
COUNT(*) giảm khi thêm điều kiện WHERE tags <> 'vip' vì các đơn tags NULL cũng mất. Giữ chúng thế nào?|WHERE tags <> 'vip' OR tags IS NULL|WHERE tags NOT IN ('vip', NULL)|WHERE tags <> 'vip' AND tags IS NULL|WHERE tags != NULL|So sánh với NULL cho giá trị không xác định. Thêm nhánh IS NULL đúng ý định.
Dùng phép nối order_id nhưng số dòng chỉ đúng khi lọc một ngày. Cùng order_id có thể xuất hiện ở nhiều hệ thống nguồn. Sửa khóa nối nào?|Ghép source_system cùng với order_id|Ghép thêm ngày tải file mà bỏ source_system|Dùng số tiền làm khóa phụ|Đặt DISTINCT trên tất cả tổng sau khi nối|Khóa ghép phải định danh cùng một thực thể ở cả hai phía.
Báo cáo chạy WHERE order_date = '2026-06-30' trên cột chứa timestamp đầy đủ. Một đơn lúc 12:15 không xuất hiện. Cách sửa giữ được đơn phút lẻ?|Lọc từ đầu 30/6 đến trước đầu 1/7 trong cùng múi giờ|Thay giá trị so sánh thành đúng 12:00|Dùng cận lớn hơn đầu 30/6 để bỏ nửa đêm|Chỉ lọc khi phần giây bằng 00|Khoảng ngày bao trùm cả phần giờ và tránh tràn sang ngày kế tiếp.
`),
},
'sql-output-challenge': {
  prompts: ['Sau khi cộng đơn paid theo khách, những khách nào có tổng đúng 100?', 'Bao nhiêu đơn có ít nhất một dòng mặt hàng trong truy vấn EXISTS?', 'Tổng tiền các đơn có món Trà bằng bao nhiêu?', 'Có bao nhiêu đơn lọt vào hạng nhỏ hơn 2?', 'Có bao nhiêu khách có đúng hai đơn với amount khác NULL?'],
  add: items(`
Một truy vấn SELECT COUNT(*) trên bảng sinh từ SELECT 1 UNION SELECT 1 UNION SELECT 2. Kết quả nào đúng?|2|3|4|1|UNION hợp tập và khử dòng trùng, nên còn giá trị 1 và 2.
Ba dòng có qty là 0, 2, 5. SELECT SUM(CASE WHEN qty>=2 THEN qty ELSE 1 END) trả gì?|8|7|3|2|Nhánh ELSE cho dòng đầu là 1, hai dòng còn lại đóng góp 2 và 5.
Có ba đơn 1, 2, 3 và hai dòng giao mang mã 1, 1. LEFT JOIN theo mã rồi GROUP BY mã đơn, COUNT(giao.order_id) tạo dãy nào theo mã tăng dần?|2, 0, 0|2, 1, 1|1, 0, 0|2, 0|Mã 1 có hai bản ghi khớp. COUNT(cột) bỏ NULL ở hai đơn còn lại.
Một CTE dùng ROW_NUMBER theo ngày giảm dần trong từng vùng. Bắc có ba đơn, Nam có một. WHERE rn=2 bên ngoài giữ bao nhiêu dòng?|1|2|3|4|Chỉ vùng Bắc có dòng đứng thứ hai trong cửa sổ của mình.
Trong SQLite, nhóm rỗng sau WHERE cho SELECT COUNT(*), SUM(amount) không có GROUP BY. Kết quả là gì?|Một dòng gồm 0 và NULL|Không có dòng nào|Một dòng gồm 0 và 0|Một dòng gồm NULL và NULL|Tổng hợp không nhóm vẫn có một dòng. COUNT của tập rỗng là 0, SUM của tập rỗng là NULL.
`),
},
}
