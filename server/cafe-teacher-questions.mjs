import {createHash} from 'node:crypto'

// Keep scenario and recipe order stable: saved rounds refer to catalogue indices.
const scenarios = [
  ['book_loans', 'branch', 'loan_days', 'returned'],
  ['food_orders', 'kitchen', 'item_count', 'prepared'],
  ['bike_rentals', 'station', 'ride_minutes', 'completed'],
  ['course_attempts', 'course_code', 'score', 'passed'],
  ['museum_visits', 'gallery', 'visitor_count', 'confirmed'],
  ['delivery_runs', 'zone', 'distance_km', 'delivered'],
  ['support_tickets', 'queue', 'wait_minutes', 'resolved'],
  ['movie_bookings', 'screen_code', 'seat_count', 'paid'],
  ['hotel_stays', 'room_type', 'night_count', 'checked_in'],
  ['clinic_visits', 'department', 'wait_minutes', 'confirmed'],
  ['volunteer_shifts', 'team_code', 'hours_worked', 'attended'],
  ['train_trips', 'route_code', 'delay_minutes', 'completed'],
  ['store_sales', 'region', 'units_sold', 'paid'],
  ['garden_harvests', 'crop', 'weight_kg', 'inspected'],
  ['parcel_scans', 'hub', 'parcel_count', 'verified'],
  ['gym_sessions', 'class_code', 'session_minutes', 'attended'],
  ['festival_entries', 'gate', 'guest_count', 'verified'],
  ['energy_readings', 'building', 'usage_kwh', 'validated'],
  ['music_lessons', 'instrument', 'practice_minutes', 'attended'],
  ['coffee_batches', 'roast_type', 'bean_weight', 'approved'],
  ['library_events', 'event_type', 'guest_count', 'confirmed'],
  ['repair_jobs', 'workshop', 'labor_minutes', 'completed'],
  ['language_tests', 'level_code', 'score', 'passed'],
  ['market_stalls', 'market_zone', 'daily_sales', 'registered'],
  ['bus_services', 'line_code', 'passenger_count', 'completed'],
  ['water_readings', 'district', 'usage_liters', 'validated'],
  ['craft_orders', 'product_type', 'unit_count', 'shipped'],
  ['team_matches', 'league_code', 'points', 'finalized'],
  ['air_quality', 'sensor_zone', 'index_value', 'validated'],
  ['camp_registrations', 'camp_site', 'camper_count', 'confirmed'],
  ['warehouse_picks', 'aisle_code', 'picked_units', 'verified'],
  ['aquarium_feeds', 'tank_zone', 'feed_grams', 'recorded'],
  ['photo_sessions', 'studio_code', 'session_minutes', 'paid'],
  ['charging_sessions', 'charger_site', 'charge_kwh', 'completed'],
  ['bread_batches', 'bread_type', 'loaf_count', 'approved'],
  ['garden_visits', 'garden_zone', 'visitor_count', 'recorded'],
  ['recycling_loads', 'material_type', 'weight_kg', 'weighed'],
  ['workshop_signups', 'topic_code', 'seat_count', 'confirmed'],
].map(([table, group, metric, flag], index) => {
  const low = 4 + index % 7
  const high = low + 4 + (index % 4) * 2
  return {table, group, metric, flag, low, high, mid: (low + high) / 2, amount: 2 + index % 5}
})

// The first option in each recipe is correct; the catalogue assigns it a stable position.
const recipes = [
  ({table, metric, low}) => [
    `Trong ${table}, giữ dòng có ${metric} từ ${low} trở lên. Dùng gì?`,
    [`WHERE ${metric} >= ${low}`, `WHERE ${metric} > ${low}`, `WHERE ${metric} <= ${low}`, `WHERE ${metric} = ${low}`],
    `>= giữ cả giá trị đúng bằng ${low} và các giá trị lớn hơn.`,
  ],
  ({table, metric, low, high}) => [
    `Trong ${table}, lọc ${metric} nằm giữa ${low} và ${high}, lấy cả hai mốc.`,
    [`WHERE ${metric} BETWEEN ${low} AND ${high}`, `WHERE ${metric} > ${low} AND ${metric} < ${high}`, `WHERE ${metric} IN (${low}, ${high})`, `WHERE ${metric} < ${low} OR ${metric} > ${high}`],
    `BETWEEN lấy cả hai đầu mút và các giá trị ở giữa.`,
  ],
  ({table, group}) => [
    `Trong ${table}, tìm dòng thiếu giá trị ${group}. Điều kiện nào đúng?`,
    [`WHERE ${group} IS NULL`, `WHERE ${group} = NULL`, `WHERE ${group} IS NOT NULL`, `WHERE ${group} = ''`],
    `IS NULL tìm giá trị thiếu. Chuỗi rỗng là một giá trị riêng.`,
  ],
  ({table, group}) => [
    `Lấy danh sách ${group} không trùng từ bảng ${table}. Chọn truy vấn.`,
    [`SELECT DISTINCT ${group} FROM ${table}`, `SELECT ${group} FROM ${table}`, `SELECT COUNT(${group}) FROM ${table}`, `SELECT ${group} FROM ${table} ORDER BY ${group}`],
    `DISTINCT loại giá trị trùng trong cột kết quả. ORDER BY chỉ sắp xếp.`,
  ],
  ({table, metric}) => [
    `Trong ${table}, ${metric} luôn có giá trị. Mệnh đề nào đưa số lớn nhất lên đầu?`,
    [`ORDER BY ${metric} DESC`, `ORDER BY ${metric} ASC`, `GROUP BY ${metric}`, `WHERE ${metric} IS NOT NULL`],
    `DESC sắp xếp giảm dần, từ giá trị lớn đến giá trị nhỏ.`,
  ],
  ({table, metric, group}) => [
    `Trong ${table}, xếp ${metric} giảm dần, nếu bằng nhau thì xếp ${group} tăng dần.`,
    [`ORDER BY ${metric} DESC, ${group} ASC`, `ORDER BY ${group} ASC, ${metric} DESC`, `ORDER BY ${metric} ASC, ${group} ASC`, `ORDER BY ${metric} DESC, ${group} DESC`],
    `SQL xét cột sắp xếp đầu tiên trước, rồi dùng cột thứ hai để phân thứ tự khi bằng nhau.`,
  ],
  ({table, metric, low, high}) => [
    `Trong ${table}, ${metric} có ba giá trị ${low}, NULL, ${high}. COUNT(${metric}) trả về gì?`,
    ['2', '3', String(low + high), 'NULL'],
    `COUNT(${metric}) bỏ qua NULL nên chỉ đếm hai giá trị số.`,
  ],
  ({table, metric, low, high}) => [
    `Bảng ${table} có ba dòng với ${metric} lần lượt là ${low}, NULL, ${high}. COUNT(*) bằng bao nhiêu?`,
    ['3', '2', '1', 'NULL'],
    `COUNT(*) đếm dòng, kể cả dòng có cột ${metric} là NULL.`,
  ],
  ({table, metric, low, high, mid}) => [
    `Ba giá trị ${metric} trong ${table} là ${low}, ${high}, NULL. AVG(${metric}) bằng bao nhiêu?`,
    [String(mid), String(low + high), String(high), 'NULL'],
    `AVG bỏ qua NULL, nên chia tổng ${low + high} cho 2.`,
  ],
  ({table, metric, low, high}) => [
    `Trong ${table}, SUM(${metric}) là bao nhiêu nếu có các giá trị ${low}, ${high}, NULL?`,
    [String(low + high), String(high), String(high - low), 'NULL'],
    `SUM bỏ qua NULL và cộng hai giá trị ${low} với ${high}.`,
  ],
  ({table, metric, low, high}) => [
    `Trong ${table}, ${metric} có các giá trị ${low}, ${high}, NULL. MAX(${metric}) trả về gì?`,
    [String(high), String(low), String(low + high), 'NULL'],
    `MAX bỏ qua NULL và lấy giá trị số lớn nhất, là ${high}.`,
  ],
  ({table, metric, low, high}) => [
    `Trong ${table}, ${metric} có các giá trị ${high}, NULL, ${low}. MIN(${metric}) trả về gì?`,
    [String(low), String(high), '0', 'NULL'],
    `MIN bỏ qua NULL và lấy giá trị nhỏ nhất trong các số còn lại.`,
  ],
  ({table, group, metric}) => [
    `Muốn tính SUM(${metric}) cho từng ${group} trong ${table}, dùng mệnh đề nào để gom dòng?`,
    [`GROUP BY ${group}`, `GROUP BY ${metric}`, `ORDER BY ${group}`, `HAVING SUM(${metric}) > 0`],
    `GROUP BY ${group} tạo một nhóm cho mỗi giá trị ${group}, rồi mới tính tổng từng nhóm.`,
  ],
  ({table, group, amount}) => [
    `Sau khi nhóm ${table} theo ${group}, chỉ giữ nhóm có ít nhất ${amount} dòng.`,
    [`HAVING COUNT(*) >= ${amount}`, `WHERE COUNT(*) >= ${amount}`, `HAVING COUNT(*) > ${amount}`, `ORDER BY COUNT(*) DESC`],
    `HAVING lọc kết quả đã gom nhóm. >= giữ cả nhóm có đúng ${amount} dòng.`,
  ],
  ({table, metric, flag, low}) => [
    `Trong ${table}, tìm dòng có ${flag} = 1 và ${metric} > ${low}. Cần điều kiện nào?`,
    [`WHERE ${flag} = 1 AND ${metric} > ${low}`, `WHERE ${flag} = 1 OR ${metric} > ${low}`, `WHERE ${flag} = 0 AND ${metric} > ${low}`, `WHERE ${flag} = 1 AND ${metric} <= ${low}`],
    `AND đòi hỏi cả hai điều kiện cùng đúng trên một dòng.`,
  ],
  ({table, metric, flag, high}) => [
    `Trong ${table}, giữ dòng thỏa ít nhất một điều kiện: ${flag} = 1 hoặc ${metric} > ${high}.`,
    [`WHERE ${flag} = 1 OR ${metric} > ${high}`, `WHERE ${flag} = 1 AND ${metric} > ${high}`, `WHERE ${flag} = 0 OR ${metric} > ${high}`, `WHERE ${flag} = 1 OR ${metric} <= ${high}`],
    `OR giữ dòng khi ít nhất một trong hai điều kiện đúng, kể cả khi cả hai đều đúng.`,
  ],
  ({table, group}, index) => {
    const prefix = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[index % 26]
    return [
      `Trong ${table}, lấy ${group} bắt đầu bằng chữ ${prefix}. Mẫu LIKE nào đúng?`,
      [`'${prefix}%'`, `'%${prefix}'`, `'%${prefix}%'`, `'_${prefix}'`],
      `Đặt % sau ${prefix} để phần ký tự theo sau có thể dài tùy ý.`,
    ]
  },
  ({table, metric}) => [
    `Trong ${table}, khi ${metric} là NULL thì hiện 0, còn lại giữ nguyên. Dùng biểu thức nào?`,
    [`COALESCE(${metric}, 0)`, `NULLIF(${metric}, 0)`, `${metric} + 0`, `COALESCE(0, ${metric})`],
    `COALESCE trả về đối số đầu tiên khác NULL, nên chỉ dùng 0 khi cột đang thiếu.`,
  ],
  ({table, metric, low}) => [
    `Biểu thức nào gắn nhãn 'high' cho ${metric} >= ${low} trong ${table}, còn lại là 'low'?`,
    [`CASE WHEN ${metric} >= ${low} THEN 'high' ELSE 'low' END`, `CASE WHEN ${metric} > ${low} THEN 'high' ELSE 'low' END`, `CASE WHEN ${metric} >= ${low} THEN 'low' ELSE 'high' END`, `CASE WHEN ${metric} <= ${low} THEN 'high' ELSE 'low' END`],
    `CASE dùng nhãn sau THEN khi điều kiện đúng. Giá trị đúng bằng ${low} cũng nhận 'high'.`,
  ],
  ({table, group}) => [
    `Trong ${table}, ${group} gồm A, A, B, NULL. COUNT(DISTINCT ${group}) bằng bao nhiêu?`,
    ['2', '3', '4', '1'],
    `COUNT(DISTINCT ...) bỏ NULL và đếm A, B mỗi giá trị một lần.`,
  ],
  ({table, group}) => [
    `Khi gom ${table} theo ${group}, hai dòng đều có ${group} là NULL sẽ nằm ở đâu?`,
    ['Cùng một nhóm NULL', 'Hai nhóm NULL riêng', 'Bị tự động bỏ khỏi kết quả', 'Nằm với nhóm chuỗi rỗng'],
    `GROUP BY gom các giá trị NULL vào cùng một nhóm. Chỉ khi lọc bỏ thì nhóm này mới biến mất.`,
  ],
  ({table, amount}) => [
    `Một dòng từ ${table} khớp đúng ${amount} dòng ở bảng bên phải. INNER JOIN tạo mấy dòng cho nó?`,
    [String(amount), '1', '0', String(amount + 1)],
    `INNER JOIN sinh một dòng cho mỗi cặp khớp, nên một dòng có ${amount} cặp sẽ xuất hiện ${amount} lần.`,
  ],
  ({table, group}) => [
    `Dùng JOIN với bảng mã ${group}. Muốn giữ mọi dòng từ ${table} ở bên trái, kể cả khi thiếu mã khớp, chọn gì?`,
    ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN', 'RIGHT JOIN'],
    `LEFT JOIN giữ từng dòng của bảng trái. Các cột bảng phải là NULL nếu không có cặp khớp.`,
  ],
  ({table, amount}) => [
    `Lấy ${amount} dòng từ ${table} rồi CROSS JOIN với 3 dòng ở bảng khác. Kết quả có bao nhiêu dòng?`,
    [String(amount * 3), String(amount + 3), String(amount), '1'],
    `CROSS JOIN ghép mọi cặp có thể, nên số dòng là ${amount} × 3.`,
  ],
  ({table, metric}) => [
    `Có hai bản xuất ${metric} của ${table}, cần ghép và giữ cả dòng trùng. Dùng gì?`,
    ['UNION ALL', 'UNION', 'INTERSECT', 'EXCEPT'],
    `UNION ALL giữ toàn bộ dòng từ hai truy vấn. UNION loại dòng trùng.`,
  ],
  ({table, metric, amount}) => [
    `Đặt tên ${metric}_total cho cột đếm trong báo cáo ${table} có ${amount} dòng. Biểu thức nào đúng?`,
    [`COUNT(*) AS ${metric}_total`, `COUNT(*) GROUP BY ${metric}_total`, `COUNT(*) IS ${metric}_total`, `COUNT(*) IN ${metric}_total`],
    `AS đặt bí danh cho cột kết quả. Giá trị đếm vẫn là ${amount}.`,
  ],
]

export const generatedCafeTeacherQuestions = recipes.flatMap((_, topicIndex) =>
  scenarios.map((scenario, scenarioIndex) => {
    // Interleave topics so consecutive rounds use different contexts and SQL skills.
    const recipeIndex = (topicIndex + scenarioIndex) % recipes.length
    const recipe = recipes[recipeIndex]
    const [text, options, explanation] = recipe(scenario, scenarioIndex)
    const answer = createHash('sha256').update(text).digest()[0] % 4
    const choices = options.slice(4 - answer).concat(options.slice(0, 4 - answer))
    const difficulty = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 24, 25].includes(recipeIndex) ? 'easy' : 'medium'
    return {text, choices, answer, explanation, difficulty}
  }),
)

// These rounds ask players to predict results or diagnose a query from a small example.
const challengeRecipes = [
  ({table, group}) => [
    `LEFT JOIN từ danh mục sang ${table} theo ${group}. Muốn giữ cả mã không có dòng đạt điều kiện ở bảng phải, đặt điều kiện đó ở đâu?`,
    ['Trong ON của LEFT JOIN', 'Trong WHERE sau JOIN', 'Trong ORDER BY', 'Trong SELECT DISTINCT'],
    'Điều kiện trong ON quyết định dòng nào khớp. WHERE áp dụng sau JOIN và có thể loại các dòng được bù NULL.',
  ],
  ({table, group, amount}) => [
    `Mỗi dòng ${table} có ${amount} bản ghi chi tiết khớp theo ${group}. Khi JOIN, tổng chỉ số bên trái tăng ${amount} lần. Cách sửa đúng?`,
    ['Gom bảng phải về một dòng mỗi mã trước JOIN', 'Thêm DISTINCT vào tổng kết quả', 'Đổi INNER JOIN thành LEFT JOIN', 'Sắp xếp bảng phải trước JOIN'],
    'Giữ đúng cấp độ dữ liệu trước JOIN để mỗi dòng trái chỉ được cộng một lần. DISTINCT sau khi tính tổng không sửa được phép cộng.',
  ],
  ({table, metric, low, high}) => [
    `${metric} của ${table} theo thứ tự ID là ${low}, ${high}, ${high}. Dòng thứ ba nhận hạng mấy với RANK() theo ${metric} giảm dần?`,
    ['1', '2', '3', '4'],
    'Hai dòng có giá trị lớn nhất đồng hạng 1. RANK chỉ nhảy hạng sau khi hết nhóm đồng hạng.',
  ],
  ({table, metric, low, high}) => [
    `${table} có ${metric} giảm dần: ${high}, ${high}, ${low}. Lọc DENSE_RANK() <= 2 thì giữ mấy dòng?`,
    ['3', '2', '1', '0'],
    'DENSE_RANK cho các giá trị bằng nhau cùng hạng và không nhảy hạng. Dãy hạng là 1, 1, 2.',
  ],
  ({table, group, metric}) => [
    `Trong ${table}, cần lấy đúng một dòng có ${metric} cao nhất mỗi ${group}. Khi hòa, lấy ID nhỏ nhất. Dùng cách nào?`,
    ['ROW_NUMBER theo nhóm, điểm giảm và ID tăng', 'RANK theo nhóm, chỉ theo điểm giảm', 'ROW_NUMBER toàn bảng, điểm giảm', 'MAX điểm rồi JOIN lại chỉ theo điểm'],
    'PARTITION BY tách từng nhóm, ORDER BY chỉ số DESC, id ASC phá hòa, rồi lọc ROW_NUMBER = 1 ở truy vấn ngoài.',
  ],
  ({table, metric, low, high}) => [
    `Theo ID tăng dần, ${metric} trong ${table} là ${low}, NULL, ${high}. LAG(${metric}, 1, 0) ở dòng cuối trả gì?`,
    ['NULL', '0', String(low), String(high)],
    'Giá trị mặc định 0 chỉ dùng khi không có dòng trước. Dòng trước ở đây tồn tại và chứa NULL.',
  ],
  ({table, metric, low, high}) => [
    `Theo ID tăng dần, ${metric} trong ${table} là ${low}, ${high}, ${low}. SUM với khung ROWS BETWEEN 1 PRECEDING AND CURRENT ROW ở dòng cuối bằng bao nhiêu?`,
    [String(high + low), String(high + 2 * low), String(low), String(high)],
    'Khung ROWS này chỉ gồm dòng hiện tại và một dòng ngay trước, nên không cộng dòng đầu.',
  ],
  ({table, group}) => [
    `Muốn lấy mã từ danh mục nếu chưa xuất hiện trong ${table}. Cột ${group} ở bảng con có thể NULL. Cách lọc nào đúng?`,
    ['NOT EXISTS với điều kiện khớp mã', 'NOT IN từ toàn bộ cột mã', 'EXISTS với điều kiện khớp mã', 'INNER JOIN bằng mã'],
    'NOT EXISTS hỏi có dòng khớp mã hay không. Trong NOT IN, một giá trị NULL ở truy vấn con có thể khiến phép so sánh thành UNKNOWN.',
  ],
  ({table, metric, flag}) => [
    `Trong ${table}, tỷ lệ dòng có ${flag} = 1 phải lấy tổng số dòng làm mẫu số, kể cả khi ${metric} bị thiếu. Chọn công thức.`,
    [`AVG(CASE WHEN ${flag}=1 THEN 1.0 ELSE 0.0 END)`, `AVG(CASE WHEN ${flag}=1 THEN 1.0 END)`, `COUNT(${flag}) * 1.0 / COUNT(*)`, `SUM(${metric}) * 1.0 / COUNT(*)`],
    'CASE tạo giá trị 1 hoặc 0 cho mọi dòng. Nếu thiếu ELSE, AVG bỏ qua các dòng NULL và mẫu số sai.',
  ],
  ({table, group, metric}) => [
    `Báo cáo ${table} cần xếp hạng ${group} theo tổng ${metric}. CTE đầu tiên nên trả về gì?`,
    ['Một dòng mỗi nhóm với tổng chỉ số', 'Một dòng mỗi bản ghi với số thứ tự', 'Một dòng duy nhất với tổng toàn bảng', 'Một dòng mỗi giá trị chỉ số khác nhau'],
    'Tổng hợp về cấp độ nhóm trước, sau đó dùng hàm cửa sổ ở truy vấn ngoài để xếp hạng các nhóm.',
  ],
  ({table, metric, low, high}) => [
    `Hai tập ${metric} từ ${table} lần lượt là (${low}, ${low}, ${high}) và (${low}, ${high}, NULL). UNION rồi COUNT(*) được mấy dòng?`,
    ['3', '2', '4', '6'],
    'UNION loại dòng trùng và giữ một dòng NULL. COUNT(*) đếm cả dòng NULL.',
  ],
  ({table, group, metric}) => [
    `Cần tìm các dòng ${table} có ${metric} cao hơn trung bình của chính ${group} đó. Cách nào đúng?`,
    [`Tính AVG OVER (PARTITION BY ${group}), rồi lọc bên ngoài`, 'So mỗi dòng với trung bình toàn bảng', 'GROUP BY nhóm, rồi chỉ trả về AVG', 'Dùng WHERE chỉ số > AVG ngay trong SELECT gốc'],
    'AVG theo phân vùng giữ từng dòng cùng trung bình nhóm. Truy vấn ngoài có thể lấy chênh lệch và lọc những dòng vượt mức đó.',
  ],
]

export const cafeTeacherChallenges = challengeRecipes.map((recipe, index) => scenarios.map(scenario => {
  const [text, options, explanation] = recipe(scenario)
  const answer = createHash('sha256').update(text).digest()[0] % options.length
  const choices = options.slice(options.length - answer).concat(options.slice(0, options.length - answer))
  const difficulty = [0, 2, 6, 7, 10].includes(index) ? 'medium' : 'hard'
  return {text, choices, answer, explanation, difficulty}
}))
