import {createHash} from 'node:crypto'

export const cafeTeacherBankRevision = 'pillars-1000-v1'
export const cafeTeacherDurations = {1: 20000, 2: 25000, 3: 35000, 4: 45000, 5: 60000}

const families = []
function family(level, pillar, type, make) {
  families.push({level, pillar, type, make})
}

const tables = [
  ['invoices', 'invoice_id'], ['shipments', 'shipment_id'], ['reservations', 'reservation_id'],
  ['tickets', 'ticket_id'], ['payments', 'payment_id'], ['returns', 'return_id'],
  ['deliveries', 'delivery_id'], ['subscriptions', 'subscription_id'], ['applications', 'application_id'],
  ['appointments', 'appointment_id'], ['enrollments', 'enrollment_id'], ['transfers', 'transfer_id'],
  ['contracts', 'contract_id'], ['purchases', 'purchase_id'], ['sessions', 'session_id'],
  ['inspections', 'inspection_id'], ['refunds', 'refund_id'], ['reviews', 'review_id'],
  ['bookings', 'booking_id'], ['incidents', 'incident_id'],
]

family(1, 1, 'knowledge', i => {
  const [table, id] = tables[i % tables.length]
  return [
    `Mỗi Row trong ${table} phải có ${id} và mỗi mã chỉ được xuất hiện một lần. Khai báo nào vừa định danh Row vừa đáp ứng hai yêu cầu này?`,
    ['PRIMARY KEY', 'DEFAULT', 'INDEX', 'CHECK (1 = 1)'],
    'Primary Key định danh duy nhất từng Row và yêu cầu giá trị khác NULL.',
  ]
})
family(1, 1, 'knowledge', i => {
  const [table, id] = tables[i % tables.length]
  return [
    `Trong bảng notes, ${id} phải trỏ đến một mã có thật trong ${table}. Khai báo nào kiểm tra tham chiếu này?`,
    ['FOREIGN KEY', 'DEFAULT', 'NOT NULL', 'ORDER BY'],
    'Foreign Key kiểm tra giá trị tham chiếu theo khóa của bảng đích. NOT NULL chỉ kiểm tra có giá trị.',
  ]
})
family(1, 1, 'knowledge', i => {
  const [table] = tables[i % tables.length]
  const [field, correct, wrong, why] = [
    ['mã đối soát có thể bắt đầu bằng 0', 'VARCHAR', ['INTEGER', 'DATE', 'BOOLEAN'], 'VARCHAR giữ các ký tự 0 ở đầu mã.'],
    ['ngày xác nhận, chỉ lưu ngày lịch', 'DATE', ['TIME', 'INTEGER', 'BOOLEAN'], 'DATE lưu ngày lịch. TIME chỉ mô tả giờ trong ngày.'],
    ['số tiền cần lưu chính xác tới hai chữ số thập phân', 'DECIMAL(12,2)', ['INTEGER', 'DATE', 'BOOLEAN'], 'DECIMAL(12,2) lưu số thập phân chính xác với hai chữ số sau dấu thập phân.'],
    ['trạng thái đúng hoặc sai', 'BOOLEAN', ['DATE', 'TIME', 'DECIMAL(12,2)'], 'BOOLEAN biểu diễn trạng thái đúng hoặc sai trong PostgreSQL.'],
  ][i % 4]
  return [`Trong PostgreSQL, bảng ${table} cần lưu ${field}. Data Type nào phù hợp?`, [correct, ...wrong], why]
})
family(1, 2, 'syntax', i => {
  const [table, id] = tables[i % tables.length]
  const variants = [
    [`___ ${id} FROM ${table}`, 'SELECT', ['UPDATE', 'GROUP BY', 'INSERT'], 'SELECT xác định Column trong kết quả.'],
    [`SELECT ${id} ___ ${table}`, 'FROM', ['WHERE', 'AS', 'IN'], 'FROM xác định Table nguồn.'],
    [`SELECT ${id} ___ record_id FROM ${table}`, 'AS', ['IS', 'IN', 'AND'], 'AS đặt Alias cho Column kết quả.'],
    [`SELECT ${id} FROM ${table} ORDER BY ${id} LIMIT 3 ___ 2`, 'OFFSET', ['TOP', 'DISTINCT', 'HAVING'], 'OFFSET 2 bỏ qua hai Row đầu của kết quả đã sắp xếp.'],
    [`SELECT TOP (3) ${id} FROM ${table} ___ ${id}`, 'ORDER BY', ['WHERE', 'HAVING', 'LIMIT'], 'ORDER BY xác định ba Row đầu mà TOP lấy trong SQL Server.'],
  ]
  const [sql, correct, wrong, why] = variants[Math.floor(i / tables.length) % variants.length]
  const dialect = correct === 'ORDER BY' ? 'Trong SQL Server, điền' : 'Điền'
  return [`${dialect} vào chỗ trống để hoàn thành truy vấn: ${sql}.`, [correct, ...wrong], why]
})
family(1, 3, 'syntax', i => {
  const [table] = tables[i % tables.length]
  const value = i % 13 + 2
  const variants = [
    [`SELECT status FROM ${table} WHERE status ___ NULL`, 'IS', ['=', 'IN', 'LIKE'], 'IS NULL kiểm tra giá trị thiếu.'],
    [`SELECT amount FROM ${table} WHERE amount BETWEEN ${value} ___ ${value + 4}`, 'AND', ['OR', 'IN', 'TO'], 'BETWEEN dùng AND giữa hai đầu mút và giữ cả hai mốc.'],
    [`SELECT amount FROM ${table} ORDER BY amount ___`, 'DESC', ['DOWN', 'REVERSE', 'HIGH'], 'DESC sắp xếp từ lớn đến nhỏ.'],
    [`SELECT status FROM ${table} WHERE status ___ ('open', 'ready')`, 'IN', ['=', 'IS', 'BETWEEN'], 'IN kiểm tra một giá trị có nằm trong danh sách hay không.'],
    [`SELECT code FROM ${table} WHERE code ___ 'A%'`, 'LIKE', ['BETWEEN', 'IS', '<>'], 'LIKE dùng % để khớp với phần chuỗi theo sau chữ A.'],
  ]
  const [sql, correct, wrong, why] = variants[Math.floor(i / tables.length) % variants.length]
  const goal = ['tìm status còn thiếu', 'lọc amount trong khoảng đã cho', 'xếp amount giảm dần', 'lấy đúng hai status trong danh sách', 'tìm code mở đầu bằng A'][Math.floor(i / tables.length) % variants.length]
  return [`Để ${goal}, điền gì vào chỗ trống? ${sql}`, [correct, ...wrong], why]
})

function numeric(text, correct, distractors, explanation) {
  const choices = [...new Set([correct, ...distractors])].map(String)
  for (let delta = 1; choices.length < 4; delta++) {
    const alternative = String(correct + delta)
    if (!choices.includes(alternative)) choices.push(alternative)
  }
  return [text, choices.slice(0, 4), explanation]
}

family(2, 3, 'output', i => {
  const n = i % 19 + 1
  const data = [[1, n, 'ok'], [2, n + 1, 'hold'], [3, n - 1, 'ok'], [4, null, 'ok'], [5, n + 2, 'hold']]
  const conditions = [
    [`amount >= ${n} AND status = 'ok'`, ([, a, s]) => a !== null && a >= n && s === 'ok'],
    [`amount > ${n} OR status = 'ok'`, ([, a, s]) => (a !== null && a > n) || s === 'ok'],
    [`NOT (amount > ${n}) AND status = 'ok'`, ([, a, s]) => a !== null && !(a > n) && s === 'ok'],
    [`amount IS NULL OR amount IN (${n + 2}, ${n - 1})`, ([, a]) => a === null || [n + 2, n - 1].includes(a)],
  ]
  const [where, keep] = conditions[Math.floor(i / 19) % conditions.length]
  const result = data.filter(keep).map(([id]) => id).join(', ')
  const alternatives = ['1', '1, 3', '1, 3, 4', '3, 4, 5', '1, 2, 3, 4, 5'].filter(s => s !== result)
  return [`Bảng orders có các Row (id, amount, status): ${data.map(row => '(' + row.map(x => x ?? 'NULL').join(', ') + ')').join(', ')}. SELECT id FROM orders WHERE ${where} ORDER BY id trả các ID nào?`, [result, ...alternatives.slice(0, 3)], `Các ID ${result} thỏa toàn bộ biểu thức WHERE. WHERE chỉ giữ các Row có kết quả TRUE.`]
})
family(2, 4, 'selection', i => {
  const [table, id] = tables[i % tables.length]
  const limit = i % 11 + 2
  return [
    `Cần đếm số Row của từng status trong ${table} và chỉ giữ nhóm có ít nhất ${limit} Row. Phần nào đặt sau FROM ${table}?`,
    [`GROUP BY status HAVING COUNT(*) >= ${limit}`, `GROUP BY status HAVING COUNT(*) > ${limit}`, `WHERE COUNT(*) >= ${limit} GROUP BY status`, `GROUP BY ${id} HAVING COUNT(*) >= ${limit}`],
    'GROUP BY status tạo một nhóm mỗi status. HAVING lọc theo số Row trong nhóm và >= giữ cả nhóm đúng bằng ngưỡng.',
  ]
})
family(2, 5, 'selection', i => {
  const [table, id] = tables[i % tables.length]
  const [join, goal] = [['LEFT', 'giữ cả Row không khớp từ bảng bên trái'], ['RIGHT', 'giữ cả Row không khớp từ bảng bên phải'], ['INNER', 'chỉ lấy các cặp Row khớp'], ['FULL', 'giữ cả Row không khớp ở cả hai phía']][Math.floor(i / 20) % 4]
  return [
    `Trong PostgreSQL, ghép ${table} ở bên trái với audit_log ở bên phải theo ${id}. Cần ${goal}. Chọn JOIN nào?`,
    [join, ...['INNER', 'LEFT', 'RIGHT', 'FULL'].filter(x => x !== join)].map(x => `${x} JOIN`),
    `${join} JOIN phù hợp vì yêu cầu là ${goal}.`,
  ]
})
family(2, 6, 'error', i => {
  const [table] = tables[i % tables.length]
  const variants = [
    [`COALESCE('unknown', city)`, 'COALESCE(city, \'unknown\')', ['COALESCE(NULL, city)', 'NULLIF(city, \'unknown\')', 'UPPER(city)'], 'giữ city nếu có và chỉ dùng unknown khi city là NULL', 'COALESCE trả đối số đầu tiên khác NULL.'],
    [`LOWER(email)`, 'LOWER(TRIM(email))', ['UPPER(email)', 'TRIM(email)', 'COALESCE(email, \'\')'], 'đưa email về chữ thường và bỏ khoảng trắng ở hai đầu', 'TRIM xử lý khoảng trắng ở hai đầu. LOWER chuyển phần còn lại về chữ thường.'],
    [`ROUND(price, 0)`, 'ROUND(price, 2)', ['ABS(price)', 'ROUND(price, 1)', 'FLOOR(price)'], 'làm tròn price đến hai chữ số thập phân', 'Đối số thứ hai của ROUND là số chữ số sau dấu thập phân.'],
    [`ISNULL(0, amount)`, 'ISNULL(amount, 0)', ['ISNULL(amount, 1)', 'NULLIF(amount, 0)', 'ABS(amount)'], 'giữ amount nếu có và đặt 0 khi amount là NULL', 'Trong SQL Server, ISNULL dùng đối số thứ hai khi đối số thứ nhất là NULL.'],
  ]
  const [original, correct, wrong, goal, why] = variants[Math.floor(i / 20) % 4]
  return [`Trong SQL Server, báo cáo từ ${table} dùng ${original} để ${goal}. Cần sửa biểu thức thành gì?`, [correct, ...wrong], why]
})
family(2, 9, 'output', i => {
  const n = i % 29 + 1
  const a = [n, n, n + 1, n + 3]
  const b = [n, n + 2, n + 3, n + 3]
  const variants = [['UNION', 4], ['UNION ALL', 8], ['INTERSECT', 2], ['EXCEPT', 1]]
  const [op, count] = variants[Math.floor(i / 29) % 4]
  const why = {UNION: 'UNION giữ một Row cho mỗi giá trị khác nhau.', 'UNION ALL': 'UNION ALL giữ mọi Row từ hai phía, kể cả Row trùng.', INTERSECT: 'INTERSECT giữ mỗi giá trị có mặt ở cả hai phía một lần.', EXCEPT: 'EXCEPT giữ các giá trị chỉ có ở phía trái, mỗi giá trị một lần.'}
  return numeric(`A và B chỉ có Column code. A có [${a.join(', ')}], B có [${b.join(', ')}]. SELECT code FROM A ${op} SELECT code FROM B trả bao nhiêu Row?`, count, [1, 2, 4, 8], why[op])
})

family(3, 4, 'syntax', i => {
  const [table] = tables[i % 20]
  const minimum = Math.floor(i / 20) + 2
  return [
    `Cần tính tổng amount của các Row paid cho mỗi customer_id. Khách phải có ít nhất ${minimum} Row paid. Điền vào chỗ trống: SELECT customer_id, SUM(amount) FROM ${table} ___ HAVING COUNT(*) >= ${minimum}`,
    ["WHERE status = 'paid' GROUP BY customer_id", "GROUP BY customer_id WHERE status = 'paid'", "WHERE status = 'paid' ORDER BY customer_id", 'GROUP BY customer_id, status'],
    'WHERE lọc Row paid trước khi GROUP BY tạo nhóm. HAVING đếm các Row còn lại trong từng nhóm.',
  ]
})
family(3, 6, 'syntax', i => {
  const [table] = tables[i % 20]
  const date = String(2 + Math.floor(i / 20)).padStart(2, '0')
  return [
    `Trong PostgreSQL, cần gắn nhãn late cho Row có delivered_at sau ngày 2026-04-${date}, pending nếu ngày còn thiếu, và on_time cho trường hợp còn lại. Điền hai điều kiện theo đúng thứ tự: SELECT CASE WHEN ___ THEN 'pending' WHEN ___ THEN 'late' ELSE 'on_time' END FROM ${table}`,
    [`delivered_at IS NULL / delivered_at::date > DATE '2026-04-${date}'`, `delivered_at = NULL / delivered_at::date > DATE '2026-04-${date}'`, `delivered_at IS NOT NULL / delivered_at::date > DATE '2026-04-${date}'`, `delivered_at IS NULL / delivered_at::date >= DATE '2026-04-${date}'`],
    'IS NULL nhận diện ngày còn thiếu. Dấu > giữ đúng nghĩa sau ngày hẹn. CAST sang date khiến giờ trong cùng ngày không làm Row bị gắn nhãn late.',
  ]
})
family(3, 7, 'comparison', i => {
  const [table, id] = tables[i % 20]
  const condition = ["a.status = 'open'", 'a.amount > 0', 'a.closed_at IS NULL', 'a.attempts >= 2', 'a.reviewed_at IS NOT NULL'][Math.floor(i / 20) % 5]
  return [
    `Xét hai truy vấn lấy ${id} từ ${table} t. A dùng WHERE EXISTS (SELECT 1 FROM audit_log a WHERE a.${id} = t.${id} AND ${condition}). B đổi EXISTS thành NOT EXISTS. Một Row có cả log thỏa và log không thỏa điều kiện xuất hiện ở đâu?`,
    ['Chỉ ở A', 'Chỉ ở B', 'Ở cả A và B', 'Ở cả hai đều vắng mặt'],
    'EXISTS chỉ cần một Row thỏa toàn bộ điều kiện. NOT EXISTS yêu cầu không có bất kỳ Row nào thỏa.',
  ]
})
family(3, 9, 'comparison', i => {
  const n = i + 2
  const matching = i % 4 + 1
  const a = Array(matching + 1).fill(n).concat(n + 1)
  const b = Array(matching).fill(n).concat(n + 2)
  return [
    `Trong PostgreSQL, A có code [${a.join(', ')}], B có code [${b.join(', ')}]. So sánh số lần code ${n} xuất hiện với EXCEPT và EXCEPT ALL khi lấy A trừ B.`,
    ['EXCEPT: 0, EXCEPT ALL: 1', 'EXCEPT: 1, EXCEPT ALL: 0', `EXCEPT: 0, EXCEPT ALL: ${matching + 1}`, 'Cả hai đều trả 1'],
    `EXCEPT loại giá trị có mặt ở B. EXCEPT ALL trừ số bản sao, nên còn ${matching + 1} − ${matching} = 1.`,
  ]
})
family(3, 10, 'comparison', i => {
  const n = i + 1
  const a = i % 2 ? 'NULLIF(TRIM(code), \'\')' : "COALESCE(NULLIF(TRIM(code), ''), 'unknown')"
  const isEmpty = i % 3 !== 0
  const raw = isEmpty ? (i % 2 ? 'NULL' : "'   '") : `'  X${n}  '`
  const result = isEmpty ? (i % 2 ? 'NULL' : 'unknown') : 'X' + n
  const options = [result, ...['NULL', 'unknown', 'Chuỗi rỗng', 'X' + n].filter(s => s !== result).slice(0, 3)]
  return [`Kiểm tra Row nhập số ${n} có code = ${raw}. Bước A dùng TRIM(code). Bước B dùng ${a}. B trả về gì?`, options, 'TRIM bỏ khoảng trắng hai đầu. NULLIF chuyển chuỗi rỗng thành NULL. COALESCE, nếu có, đặt giá trị mặc định cho NULL.']
})
family(3, 8, 'syntax', i => {
  const [table, id] = tables[i % 20]
  const [metric, group] = [['amount', 'customer_id'], ['score', 'team_id'], ['duration', 'region_id'], ['quantity', 'product_id'], ['points', 'agent_id']][Math.floor(i / 20) % 5]
  return [
    `Trong ${table}, đánh số Row lại từ 1 cho từng ${group}. Ưu tiên ${metric} cao trước, nếu bằng nhau lấy ${id} nhỏ trước. Điền vào ROW_NUMBER() OVER (___).`,
    [`PARTITION BY ${group} ORDER BY ${metric} DESC, ${id} ASC`, `ORDER BY ${group}, ${metric} DESC, ${id} ASC`, `PARTITION BY ${group} ORDER BY ${metric} ASC, ${id} DESC`, `PARTITION BY ${metric} ORDER BY ${group}, ${id}`],
    'PARTITION BY tạo dãy số riêng mỗi nhóm. Hai điều kiện ORDER BY lần lượt xác định ưu tiên và cách xử lý đồng hạng.',
  ]
})

family(4, 5, 'error', i => {
  const [table, id] = tables[i % 20]
  const flag = ['approved', 'verified', 'visible', 'successful', 'eligible'][Math.floor(i / 20) % 5]
  return [
    `Báo cáo cần giữ mọi Row trong ${table}, chỉ đính kèm log có ${flag} = 1. Truy vấn LEFT JOIN audit_log a ON a.${id} = t.${id} WHERE a.${flag} = 1 làm mất Row có log không đạt. Sửa thế nào?`,
    [`Đưa a.${flag} = 1 vào ON và bỏ WHERE đó`, `Giữ WHERE và thêm OR a.${id} IS NULL`, 'Đổi sang INNER JOIN và giữ WHERE', 'Dùng DISTINCT sau SELECT và giữ WHERE'],
    'Đưa điều kiện vào ON để log không đạt không tạo cặp khớp. Khi không có log đạt, LEFT JOIN vẫn tạo Row với các Column phía log là NULL.',
  ]
})
family(4, 7, 'error', i => {
  const [table, id] = tables[i % 20]
  const category = ['manual', 'system', 'import', 'review', 'retry'][Math.floor(i / 20) % 5]
  return [
    `Muốn tìm Row trong ${table} t chưa có log loại ${category}. Query lọc bằng t.${id} NOT IN (SELECT ${id} FROM audit_log WHERE source = '${category}'), nhưng audit_log có ${id} là NULL. Sửa điều kiện nào?`,
    [`NOT EXISTS (SELECT 1 FROM audit_log a WHERE a.${id} = t.${id} AND a.source = '${category}')`, "NOT EXISTS (SELECT 1 FROM audit_log a WHERE a.source = '" + category + "')", `EXISTS (SELECT 1 FROM audit_log a WHERE a.${id} = t.${id} AND a.source = '${category}')`, `NOT EXISTS (SELECT 1 FROM audit_log a WHERE a.${id} = t.${id})`],
    'Correlated Subquery (truy vấn con tham chiếu Row bên ngoài) kiểm tra đúng mã và đúng loại log. Row có mã NULL không tạo kết quả khớp.',
  ]
})
family(4, 8, 'output', i => {
  const base = 2 + i
  const scores = i % 3 === 0 ? [base, base, base - 2, base - 3] : i % 3 === 1 ? [base, base - 1, base - 1, base - 3] : [base, base, base, base - 3]
  const mode = ['RANK', 'DENSE_RANK'][Math.floor(i / 3) % 2]
  const threshold = i % 4 < 2 ? 2 : 3
  const ranks = scores.map(score => mode === 'RANK' ? 1 + scores.filter(x => x > score).length : 1 + new Set(scores.filter(x => x > score)).size)
  const retained = ranks.filter(rank => rank <= threshold).length
  return numeric(`Sau khi GROUP BY sản phẩm, một nhóm có Revenue giảm dần [${scores.join(', ')}]. CTE tiếp theo tính ${mode}() OVER (PARTITION BY category_id ORDER BY revenue DESC) AS r. Truy vấn ngoài lọc r <= ${threshold}. Nhóm còn mấy sản phẩm?`, retained, [2, 3, 4, 1], `${mode} tạo các hạng [${ranks.join(', ')}]. Có ${retained} hạng không vượt quá ${threshold}.`)
})
family(4, 10, 'output', i => {
  const a = 2 + i
  const b = a + 1
  const increasing = i % 2 === 0
  const input = i % 3 === 0 ? [a, null, b, a] : i % 3 === 1 ? [b, a, b, null] : [a, b, null, null]
  const order = increasing ? [0, 1, 2, 3] : [3, 2, 1, 0]
  const seen = new Set()
  const ids = order.filter(k => {
    const fresh = !seen.has(input[k])
    seen.add(input[k])
    return fresh
  }).map(k => k + 1).sort()
  const correct = ids.join(', ')
  return [`Bảng imports có code theo id 1–4 lần lượt là [${input.map(x => x ?? 'NULL').join(', ')}]. CTE tính ROW_NUMBER() OVER (PARTITION BY code ORDER BY id ${increasing ? 'ASC' : 'DESC'}) AS rn. Lọc rn = 1 rồi sắp id tăng dần. Các ID nào còn lại?`, [correct, ...['1, 2, 3, 4', '1, 2, 3', '1, 3, 4', '2, 3, 4', '1, 2, 4'].filter(x => x !== correct).slice(0, 3)], `Mỗi code, gồm cả Partition dành cho NULL, giữ đúng một Row có id ${increasing ? 'nhỏ' : 'lớn'} nhất. Kết quả là ${correct}.`]
})
family(4, 12, 'error', i => {
  const [table] = tables[i % 20]
  const key = ['new', 'ready', 'closed', 'hold', 'open'][Math.floor(i / 20) % 5]
  return [
    `Trong SQL Server, cần PIVOT để có một Row mỗi region từ ${table}, tổng amount theo status, gồm Column [${key}]. Nguồn cho PIVOT đang chọn id, region, status, amount và tạo nhiều Row mỗi region. Sửa bước nào?`,
    ['Chỉ đưa region, status và amount vào nguồn của PIVOT', 'Đổi SUM(amount) thành MAX(amount)', 'Thêm id vào danh sách Column status cần PIVOT', 'Đổi ORDER BY region thành ORDER BY id'],
    'PIVOT nhóm theo các Column nguồn không dùng làm Column xoay hoặc giá trị Aggregate. Bỏ id giúp kết quả giữ đúng một Row mỗi region.',
  ]
})

family(5, 12, 'optimization', i => {
  const [table] = tables[i % 20]
  const month = String(1 + Math.floor(i / 20)).padStart(2, '0')
  const next = String(Number(month) + 1).padStart(2, '0')
  return [
    `Trong PostgreSQL, ${table} có B-tree Index trên (tenant_id, created_at), created_at là timestamp không kèm múi giờ. Execution Plan đọc nhiều Row với WHERE tenant_id = 8 AND TO_CHAR(created_at, 'YYYY-MM') = '2026-${month}'. Điều kiện nào giữ đúng kết quả và cho phép giới hạn vùng đọc theo cả hai Column của Index?`,
    [`tenant_id = 8 AND created_at >= TIMESTAMP '2026-${month}-01' AND created_at < TIMESTAMP '2026-${next}-01'`, `tenant_id = 8 AND created_at BETWEEN TIMESTAMP '2026-${month}-01' AND TIMESTAMP '2026-${next}-01'`, `created_at >= TIMESTAMP '2026-${month}-01' AND created_at < TIMESTAMP '2026-${next}-01'`, `tenant_id = 8 AND EXTRACT(MONTH FROM created_at) = ${Number(month)}`],
    'So sánh trực tiếp tenant_id và khoảng created_at phù hợp thứ tự Index. Mốc trên không bao gồm giúp loại đúng nửa đêm ngày đầu tháng sau.',
  ]
})
family(5, 12, 'optimization', i => {
  const [table, id] = tables[i % 20]
  const step = ['cập nhật tồn', 'cộng số dư', 'trừ số dư', 'chuyển quyền sở hữu', 'xác nhận ghi nhận'][Math.floor(i / 20) % 5]
  return [
    `Stored Procedure (thủ tục lưu sẵn) xử lý bước ${step} từ ${table}. Client có thể gửi lại cùng ${id} khi mất kết nối ngay sau COMMIT. Thiết kế nào ngăn áp dụng hai lần, kể cả khi hai bản gửi đến đồng thời?`,
    [`Ghi ${id} vào bảng có UNIQUE và chỉ áp dụng khi chèn thành công, trong cùng Transaction`, 'SELECT kiểm tra mã rồi cập nhật ở hai Transaction độc lập', 'COMMIT thay đổi trước rồi lưu mã ở Transaction khác', 'Mỗi lần retry tạo một mã xử lý ngẫu nhiên mới'],
    'UNIQUE phân xử các lần gửi cùng mã. Ghi dấu xử lý và cập nhật trong một Transaction để hai bước cùng COMMIT hoặc cùng ROLLBACK.',
  ]
})
family(5, 11, 'business', i => {
  const n = i + 3
  const revenue = n * 20
  const refund = n * 5
  const missing = n * 3
  return numeric(`Net Revenue tháng 5 tính theo thời điểm ghi nhận từng sự kiện. Đơn A ghi nhận ${revenue} triệu tháng 5 và hoàn ${refund} triệu tháng 6. Đơn B ghi nhận tháng 4, hoàn ${missing} triệu tháng 5. Bảng refund còn một Row gửi lại có cùng refund_id của đơn B. Tính Net Revenue tháng 5, đơn vị triệu.`, revenue - missing, [revenue - refund - missing, revenue - 2 * missing, revenue], `Chỉ cộng ${revenue} triệu ghi nhận tháng 5 và trừ ${missing} triệu hoàn trong tháng. Deduplicate (loại bản ghi trùng) theo refund_id trước khi trừ.`)
})
family(5, 11, 'business', i => {
  const n = i + 5
  const active = Math.floor(n / 3) + 1
  const repeat = i % 4 + 1
  return [
    `Cohort tháng 4 có ${n} khách mua lần đầu. Trong tháng 5, ${active} khách thuộc Cohort quay lại và mỗi người có ${repeat + 1} đơn. Có thêm ${repeat} khách mới tháng 5. Báo cáo Retention tháng kế tiếp theo khách dùng công thức nào?`,
    [`${active} / ${n}`, `${active * (repeat + 1)} / ${n}`, `${active + repeat} / ${n}`, `${active} / ${n + repeat}`],
    'Tử số là khách trong Cohort có ít nhất một đơn ở tháng kế tiếp. Mẫu số là toàn bộ khách trong Cohort gốc.',
  ]
})
family(5, 8, 'business', i => {
  const n = i + 8
  const p = i % 5 + 2
  return [
    `Dashboard Growth có Revenue tháng 1 là ${n} triệu và tháng 3 là ${n + p} triệu, tháng 2 không có giao dịch. KPI so sánh với tháng lịch ngay trước đó và quy định Growth là NULL nếu tháng trước bằng 0. Cách tính nào cho tháng 3?`,
    ['Tạo đủ tháng từ Calendar Table, điền 0 cho tháng 2, dùng LAG rồi bảo vệ mẫu số bằng NULLIF', 'Dùng LAG trực tiếp trên hai tháng có giao dịch rồi so tháng 3 với tháng 1', 'Điền Revenue tháng 1 vào tháng 2 trước khi dùng LAG', 'Dùng LAG trên giao dịch gốc rồi lấy AVG của từng tháng'],
    'Calendar Table (bảng lịch) giữ tháng 2 trong chuỗi. LAG đọc Revenue tháng 2 bằng 0 và NULLIF biến mẫu số đó thành NULL.',
  ]
})

family(1, 1, 'knowledge', i => {
  const [table, id] = tables[i % 20]
  const [goal, correct, wrong, why] = [
    ['một bản ghi riêng lẻ', 'Row', ['Column', 'Table', 'Database'], 'Mỗi Row biểu diễn một bản ghi.'],
    [`một trường như ${id}, có tên và Data Type`, 'Column', ['Row', 'Database', 'Index'], 'Column định nghĩa một trường dùng chung cho các Row của Table.'],
    ['đối tượng chứa các Row và Column đã khai báo', 'Table', ['Alias', 'Row', 'Transaction'], 'Table tổ chức các bản ghi theo những Column đã khai báo.'],
  ][Math.floor(i / 20) % 3]
  return [`Trong tài liệu về ${table}, thuật ngữ nào chỉ ${goal}?`, [correct, ...wrong], why]
})
family(1, 2, 'syntax', i => {
  const [table] = tables[i % 20]
  const field = ['status', 'region', 'category', 'source', 'channel'][Math.floor(i / 20) % 5]
  return [`Điền từ khóa để liệt kê mỗi giá trị ${field} một lần: SELECT ___ ${field} FROM ${table}.`, ['DISTINCT', 'ALL', 'COUNT', 'ORDER BY'], 'DISTINCT loại các Row trùng nhau trong kết quả đã chọn.']
})
family(2, 3, 'error', i => {
  const [table] = tables[i % 20]
  const n = Math.floor(i / 20) + 2
  return [
    `Từ ${table}, cần lấy các Row có amount từ ${n} tới ${n + 5}, gồm cả hai mốc. Query dùng WHERE amount > ${n} AND amount < ${n + 5}. Sửa thành gì?`,
    [`WHERE amount BETWEEN ${n} AND ${n + 5}`, `WHERE amount <= ${n} AND amount >= ${n + 5}`, `WHERE amount IN (${n}, ${n + 5})`, `WHERE amount >= ${n} OR amount <= ${n + 5}`],
    'BETWEEN giữ cả hai mốc lẫn mọi giá trị ở giữa. IN chỉ giữ đúng hai giá trị được liệt kê.',
  ]
})
family(2, 5, 'output', i => {
  const n = i + 2
  const rows = 1 + i % 6
  const columns = 2 + Math.floor(i / 6) % 5
  return numeric(`Table zones có ${rows} Row, bắt đầu từ zone_id ${n}. Table shifts có ${columns} Row, bắt đầu từ shift_id 1. SELECT zone_id, shift_id FROM zones CROSS JOIN shifts trả bao nhiêu Row?`, rows * columns, [rows + columns, rows, columns, rows * columns - 1], `CROSS JOIN tạo mỗi cặp zone và shift đúng một lần, nên có ${rows} × ${columns} Row.`)
})
family(3, 7, 'syntax', i => {
  const [table] = tables[i % 20]
  const field = ['customer_id', 'region_id', 'team_id', 'vendor_id', 'product_id'][Math.floor(i / 20) % 5]
  return [
    `Cần tính SUM(amount) theo ${field}, rồi dùng CTE để đếm số nhóm có tổng dương. Điền phần trước truy vấn chính: ___ SELECT COUNT(*) FROM totals WHERE total > 0.`,
    [`WITH totals AS (SELECT ${field}, SUM(amount) AS total FROM ${table} GROUP BY ${field})`, `WITH totals AS (SELECT SUM(amount) AS total FROM ${table})`, `WITH totals AS (SELECT ${field}, amount AS total FROM ${table})`, `WITH totals AS (SELECT ${field}, COUNT(*) AS total FROM ${table} GROUP BY ${field})`],
    'CTE tạo một Row cho mỗi nhóm có tổng amount. COUNT(*) ở truy vấn ngoài đếm các nhóm có tổng dương.',
  ]
})
family(4, 5, 'output', i => {
  const base = i + 10
  const managers = [[base, null], [base + 1, base], [base + 2, base], [base + 3, i % 2 ? base + 2 : null]]
  const indirect = managers.filter(([, m]) => managers.some(([id, parent]) => id === m && parent !== null)).length
  return numeric(`Table staff có (id, manager_id) là ${managers.map(([id, manager]) => `(${id}, ${manager ?? 'NULL'})`).join(', ')}. SELECT COUNT(*) FROM staff e JOIN staff m ON m.id = e.manager_id JOIN staff g ON g.id = m.manager_id trả bao nhiêu?`, indirect, [0, 1, 2, 3], 'Hai SELF JOIN lần lượt buộc nhân viên có quản lý trực tiếp và quản lý đó cũng có quản lý. INNER JOIN bỏ Row thiếu một trong hai cấp.')
})
family(4, 8, 'output', i => {
  const n = i + 3
  const isLead = i % 2 === 0
  const values = [n, null, n + 5, n + 7]
  const target = i % 3
  const other = target + (isLead ? 1 : -1)
  const neighbor = values[other]
  const correct = neighbor === undefined ? '0' : String(neighbor ?? 'NULL')
  return [
    `Bảng balances có amount theo id 1–4 là [${n}, NULL, ${n + 5}, ${n + 7}]. CTE tính ${isLead ? 'LEAD' : 'LAG'}(amount, 1, 0) OVER (ORDER BY id) AS adjacent. Truy vấn ngoài giữ id = ${target + 1}. adjacent bằng gì?`,
    [correct, ...['0', 'NULL', String(n), String(n + 5), String(n + 7)].filter(x => x !== correct).slice(0, 3)],
    neighbor === undefined ? 'Giá trị mặc định 0 được dùng vì vị trí cần đọc nằm ngoài Window.' : `Window Function đọc Row id ${other + 1} trước khi truy vấn ngoài lọc. Row đó tồn tại nên dùng giá trị ${correct}, kể cả khi là NULL.`,
  ]
})
family(4, 8, 'output', i => {
  const n = i + 1
  const span = 1 + i % 3
  const values = [n, n + 4, n + 2, n + 7]
  const sum = values.slice(-span - 1).reduce((a, b) => a + b, 0)
  return numeric(`Các Row của cùng một account_id có amount [${values.join(', ')}] theo ngày tăng dần. SUM(amount) OVER (PARTITION BY account_id ORDER BY day ROWS BETWEEN ${span} PRECEDING AND CURRENT ROW) ở Row cuối bằng bao nhiêu?`, sum, [values[3], sum - values[3], values.reduce((a,b) => a + b, 0)], `Window Frame (phạm vi Row dùng để tính) gồm Row hiện tại và tối đa ${span} Row ngay trước trong cùng Partition.`)
})
family(5, 11, 'business', i => {
  const n = i + 6
  const high = n * 10
  return [
    `Customer Segmentation xếp nhóm VIP nếu Net Revenue cả quý từ ${high} triệu. Bảng orders và refunds đều có nhiều Row cho một khách, cùng một refund_id có thể được gửi lại. Quy trình SQL nào cho đúng một nhóm mỗi khách, kể cả khách chưa có giao dịch?`,
    ['Loại bản sao theo refund_id, tổng hợp orders và refunds riêng theo customer_id, LEFT JOIN từ customers rồi dùng CASE', 'JOIN trực tiếp orders với refunds theo customer_id rồi SUM hai cột tiền', 'Dùng SUM(DISTINCT amount) ở cả hai phía rồi INNER JOIN với customers', 'Phân nhóm từng order trước khi tính tổng quý, rồi giữ nhóm xuất hiện nhiều nhất'],
    'Aggregate từng nguồn về một Row mỗi khách để tránh nhân bản tiền qua JOIN. LEFT JOIN giữ khách chưa có giao dịch và CASE áp ngưỡng trên tổng quý.',
  ]
})
family(5, 12, 'optimization', i => {
  const [table, id] = tables[i % 20]
  const status = ['paid', 'confirmed', 'ready', 'approved', 'closed'][Math.floor(i / 20) % 5]
  return [
    `Trong PostgreSQL, ${table} có nhiều Row nhưng rất ít Row status = '${status}'. Query luôn lấy đúng status này và sắp theo created_at DESC, ${id} DESC trong từng tenant_id. Nếu chỉ phục vụ dạng truy vấn đó, chọn Index nào để tìm theo tenant và đọc đúng thứ tự mà không Index các status khác?`,
    [`(tenant_id, created_at DESC, ${id} DESC) WHERE status = '${status}'`, `(created_at DESC, ${id} DESC) WHERE status <> '${status}'`, '(tenant_id, status) trên toàn bộ Table', `(${id} DESC, created_at DESC) WHERE status = '${status}'`],
    'Partial Index (Index chỉ cho Row thỏa điều kiện) loại các status khác, dùng tenant_id để giới hạn phạm vi và giữ thứ tự cần đọc cho hai Column tiếp theo.',
  ]
})

family(2, 4, 'output', i => {
  const n = i + 5
  const includeNull = i % 2 === 0
  const values = [n, null, n + 6, n]
  const fn = ['COUNT(amount)', 'SUM(amount)', 'AVG(amount)', 'MIN(amount)', 'MAX(amount)'][Math.floor(i / 2) % 5]
  const filtered = values.filter(x => x !== null && (includeNull || x > n))
  const output = {'COUNT(amount)': filtered.length, 'SUM(amount)': filtered.reduce((a, b) => a + b, 0),
    'AVG(amount)': filtered.reduce((a, b) => a + b, 0) / filtered.length, 'MIN(amount)': Math.min(...filtered),
    'MAX(amount)': Math.max(...filtered)}
  const where = includeNull ? '' : ` WHERE amount > ${n}`
  return numeric(`Table costs có amount [${n}, NULL, ${n + 6}, ${n}]. SELECT ${fn} FROM costs${where} trả về gì?`, output[fn],
    [filtered.length, n, n + 6, n * 3 + 6, 0],
    `${includeNull ? 'Giữ toàn bộ Row.' : `WHERE chỉ giữ amount lớn hơn ${n}.`} ${fn} tính trên các giá trị khác NULL [${filtered.join(', ')}].`)
})
family(2, 6, 'selection', i => {
  const n = 1 + i % 20
  const [table] = tables[i % 20]
  const [goal, options, explanation] = [
    ['lấy bốn ký tự đầu của code', ['LEFT(code, 4)', 'RIGHT(code, 4)', 'LEN(code)', 'LTRIM(code)'], 'LEFT lấy ký tự từ phía đầu chuỗi.'],
    [`cộng ${n} ngày vào issued_at`, [`DATEADD(day, ${n}, issued_at)`, `DATEADD(month, ${n}, issued_at)`, `DATEADD(day, -${n}, issued_at)`, 'DAY(issued_at)'], 'DATEADD dùng day làm đơn vị và số dương để dịch về sau.'],
    ['chuyển chuỗi count_text hợp lệ thành số nguyên', ['CAST(count_text AS int)', 'CAST(count_text AS date)', 'LEN(count_text)', 'COUNT(count_text)'], 'CAST sang int tạo kiểu số nguyên.'],
    ['lấy trị tuyệt đối của adjustment', ['ABS(adjustment)', 'SIGN(adjustment)', 'CEILING(adjustment)', 'ROUND(adjustment, 0)'], 'ABS bỏ dấu âm và giữ độ lớn của giá trị.'],
  ][Math.floor(i / 20) % 4]
  return [`Trong SQL Server, biểu thức nào dùng trên ${table} để ${goal}?`, options, explanation]
})
family(4, 10, 'error', i => {
  const [table, id] = tables[i % 20]
  const [field, sort] = [['email', 'imported_at'], ['external_code', 'received_at'], ['reference', 'updated_at'], ['source_key', 'loaded_at'], ['tracking_code', 'verified_at']][Math.floor(i / 20) % 5]
  return [
    `Khi Deduplicate ${table} trong PostgreSQL, mã trống phải giữ riêng để kiểm tra. Mã còn lại so theo LOWER(TRIM(${field})) và chỉ giữ bản mới nhất theo ${sort}, rồi ${id} giảm dần khi trùng thời điểm. Query đang PARTITION BY ${field}. Sửa quy trình nào?`,
    [`Tách NULL và chuỗi trống ra trước, chuẩn hóa ${field}, dùng ROW_NUMBER theo mã chuẩn hóa với hai Column sắp xếp rồi ghép lại bằng UNION ALL`, 'Dùng DISTINCT trên toàn bộ Row sau khi viết thường', 'Gom cả mã thiếu vào một Partition rồi chỉ giữ một Row', `Chỉ dùng ROW_NUMBER theo ${sort} trên toàn bộ Table`],
    'Mã hợp lệ cần được chuẩn hóa trước khi chia Partition và chọn Row mới nhất. Mã thiếu được giữ riêng vì chúng chưa đủ thông tin để kết luận trùng.',
  ]
})
family(5, 12, 'optimization', i => {
  const n = i + 2
  const [table, id] = tables[i % 20]
  return [
    `Trong PostgreSQL, ${table} có Index trên (tenant_id, ${id}), ${id} duy nhất trong tenant. Execution Plan cho trang sau đọc và bỏ qua ${n * 1000} Row vì dùng OFFSET. Báo cáo chỉ lấy tenant_id = 7 và dữ liệu cố định trong lúc phân trang. Với ${id} cuối trang trước là ${n * 1000 + 7}, cách phân trang nào tận dụng Index để đọc tiếp theo thứ tự tăng?`,
    [`WHERE tenant_id = 7 AND ${id} > ${n * 1000 + 7} ORDER BY ${id} LIMIT 20`, `WHERE tenant_id = 7 AND ${id} >= ${n * 1000 + 7} ORDER BY ${id} LIMIT 20`, `WHERE ${id} > ${n * 1000 + 7} ORDER BY ${id} LIMIT 20`, `WHERE tenant_id = 7 AND ${id} < ${n * 1000 + 7} ORDER BY ${id} LIMIT 20`],
    'Keyset Pagination (phân trang theo giá trị khóa) tiếp tục sau ID cuối bằng dấu >. Điều kiện bằng trên tenant_id và khoảng trên ID phù hợp thứ tự Index.',
  ]
})

family(1, 1, 'knowledge', i => {
  const [table] = tables[i % 20]
  const [scenario, correct, wrong, why] = [
    [`Cả ${table}, customers và audit_log được quản lý trong cùng một đối tượng có thể kết nối để truy vấn`, 'Database', ['Row', 'Column', 'Alias'], 'Database có thể chứa nhiều Table và các đối tượng dùng để quản lý dữ liệu.'],
    [`Cần mô tả tên Column và Data Type có thể lưu trong ${table}`, 'Table Definition', ['Query Output', 'Row Count', 'Column Alias'], 'Table Definition mô tả cấu trúc của Table. Query Output chứa dữ liệu kết quả.'],
  ][Math.floor(i / 20) % 2]
  return [`${scenario}. Thuật ngữ nào phù hợp?`, [correct, ...wrong], why]
})
family(3, 4, 'syntax', i => {
  const [table] = tables[i % 20]
  const label = ['settled', 'approved', 'processed', 'verified', 'closed'][Math.floor(i / 20) % 5]
  return [
    `Cần đếm tất cả Row và đếm riêng Row có status = '${label}' theo region trong ${table}. Region không có Row '${label}' phải hiển thị 0. Điền Aggregate còn thiếu: SELECT region, COUNT(*), ___ FROM ${table} GROUP BY region.`,
    [`COUNT(CASE WHEN status = '${label}' THEN 1 END)`, `COUNT(CASE WHEN status = '${label}' THEN 1 ELSE 0 END)`, `SUM(CASE WHEN status = '${label}' THEN 1 END)`, `MAX(CASE WHEN status = '${label}' THEN 1 ELSE 0 END)`],
    'CASE không có ELSE trả NULL khi điều kiện sai. COUNT bỏ NULL và cho 0 nếu cả nhóm không có Row đạt.',
  ]
})

const rotation = [
  [1, 'knowledge'], [2, 'output'], [3, 'syntax'], [4, 'error'], [5, 'optimization'],
  [1, 'syntax'], [2, 'selection'], [3, 'comparison'], [4, 'output'], [5, 'business'],
  [1, 'knowledge'], [2, 'error'], [3, 'syntax'], [4, 'output'], [5, 'optimization'],
  [1, 'syntax'], [2, 'selection'], [3, 'comparison'], [4, 'error'], [5, 'business'],
]
const periods = {knowledge: 60}
const groups = new Map()
for (const entry of families) {
  const key = `${entry.level}:${entry.type}`
  const group = groups.get(key) ?? []
  group.push(entry)
  groups.set(key, group)
}
const seen = new Set()
const positions = new Map()
export const cafeTeacherRounds = Array.from({length: 1000}, (_, slot) => {
  const [level, type] = rotation[slot % rotation.length]
  const key = `${level}:${type}`
  const group = groups.get(key)
  let position = positions.get(key) ?? 0
  while (position < 1000) {
    const {pillar, make} = group[position % group.length]
    const variant = Math.floor(position++ / group.length)
    // Traverse discrete features (operators, clauses and cases) across the rotation.
    const index = variant * 31 % (periods[type] ?? 100)
    const [text, options, explanation] = make(index)
    if (seen.has(text)) continue
    seen.add(text)
    positions.set(key, position)
    const choices = options.map((choice, index) => ({
      choice, index, order: createHash('sha256').update(`${text}:${index}`).digest('hex'),
    })).sort((a, b) => a.order.localeCompare(b.order))
    return {level, pillar, type, text, choices: choices.map(item => item.choice), answer: choices.findIndex(item => item.index === 0), explanation}
  }
  throw new Error(`Not enough Café questions for ${key}`)
})
