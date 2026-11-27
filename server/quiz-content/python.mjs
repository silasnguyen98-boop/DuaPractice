import { code, q, set, variants } from './helpers.mjs'

const output = (source, correct, alternatives, note, prompt = 'Đoạn mã in ra kết quả nào?') => q(prompt, correct, alternatives, note, code(source))
const pandas = (source, ...question) => output('import pandas as pd\n\n' + source, ...question)

export const pythonSets = [
set('py-fundamentals','Python Fundamentals','Cơ bản','Biến, toán tử, chuyển kiểu và chuỗi.',variants(
i => output('orders = '+[17,23][i]+'\nprint(orders // 5, orders % 5)', ['3 2','4 3'][i], [['3 0','2 3','4 2'],['4 0','3 4','5 3']][i], '// lấy thương nguyên, % lấy số dư.'),
i => output('raw = "'+[12,34][i]+'"\nprint(raw * 2, int(raw) * 2)', ['1212 24','3434 68'][i], [['24 24','1212 1212','12 24'],['68 68','3434 3434','34 68']][i], 'Nhân chuỗi lặp ký tự; sau int, phép nhân áp dụng lên số.'),
i => output('price, qty = '+[7,9][i]+', 3\nprint(price + qty * 2, (price + qty) * 2)', ['13 20','15 24'][i], [['20 20','13 13','20 13'],['24 24','15 15','24 15']][i], 'Phép nhân ưu tiên hơn phép cộng trừ khi có ngoặc.'),
i => output('raw = "  '+['Nam','Bac'][i]+'  "\nprint(len(raw.strip()), raw.strip().lower())', ['3 nam','3 bac'][i], i ? ['7 bac','3 Bac','7 Bac'] : ['7 nam','3 Nam','7 Nam'], 'strip bỏ khoảng trắng hai đầu, lower viết thường nội dung.'),
i => output('value = '+[21,27][i]+' / 4\nprint(type(value).__name__, int(value))', ['float 5','float 6'][i], [['int 5','float 6','int 6'],['int 6','float 7','int 7']][i], '/ trả float, còn int cắt phần lẻ về phía 0.')
)),
set('py-logic','Python Logic','Cơ bản','Điều kiện, vòng lặp và ranh giới xử lý.',variants(
i => output('for n in range(2, '+[10,12][i]+', 3):\n    print(n, end=" ")', ['2 5 8','2 5 8 11'][i], [['2 5 8 10','2 4 6 8','5 8'],['2 5 8 12','2 4 6 8 10','5 8 11']][i], 'range bao điểm bắt đầu, dùng bước 3 và không bao điểm dừng.'),
i => output('total = 0\nfor n in '+['[5, 2, 9, 3]','[6, 4, 8, 1]'][i]+':\n    if n < 5:\n        continue\n    total += n\nprint(total)', 14, i ? [19,5,6] : [19,5,9], 'continue bỏ qua phần cộng của mỗi lượt có giá trị dưới 5.'),
i => output('scores = '+['[60, 80, 90]','[59, 80, 91]'][i]+'\nprint([s >= 60 and s < 90 for s in scores])', ['[True, True, False]','[False, True, False]'][i], i ? ['[True, True, False]','[False, True, True]','[True, True, True]'] : ['[False, True, False]','[True, True, True]','[True, False, False]'], 'Cần đạt cả hai điều kiện và ngưỡng 90 bị loại.'),
i => output('for x in '+['[2, 6, 4, 9]','[3, 8, 2, 7]'][i]+':\n    if x > 5:\n        print(x)\n        break', [6,8][i], [[9,2,4],[7,3,2]][i], 'break dừng vòng lặp ngay khi gặp phần tử đủ điều kiện đầu tiên.'),
i => output('n = '+[5,8][i]+'\ncount = 0\nwhile n > 0:\n    count += 1\n    n -= 2\nprint(count)', [3,4][i], [[2,5,6],[3,5,8]][i], 'Đếm các lượt từ giá trị khởi đầu trước khi n về 0 hoặc âm.')
)),
set('py-structures','Python Data Structures','Cơ bản','List, tuple, dict, set và tham chiếu.',variants(
i => output('a = '+['[2, 4, 6, 8]','[3, 5, 7, 9]'][i]+'\nprint(a[-3:-1])', ['[4, 6]','[5, 7]'][i], [['[2, 4, 6]','[4, 6, 8]','[6, 8]'],['[3, 5, 7]','[5, 7, 9]','[7, 9]']][i], 'Chỉ số âm đếm từ cuối; phần tử ở cận dừng không xuất hiện.'),
i => output('stock = {"a": '+[0,3][i]+'}\nprint(stock.get("a", 9),stock.get("b", 9))', ['0 9','3 9'][i], i ? ['9 9','3 None','None 9'] : ['9 9','0 None','None 9'], 'get lấy giá trị mặc định khi thiếu khóa; giá trị 0 hợp lệ được giữ.'),
i => output('a = {'+[1,4][i]+', 6, 7}\nb = {'+[1,4][i]+', 7, 8}\nprint(sorted(a - b))', '[6]', [['[8]','[6, 8]','[1, 7]'],['[8]','[6, 8]','[4, 7]']][i], 'Hiệu a - b chỉ chứa phần tử có trong a mà thiếu trong b.'),
i => output('point = ('+[8,5][i]+',)\nprint(type(point).__name__, len(point))', 'tuple 1', ['int 1','list 1','tuple 2'], 'Dấu phẩy tạo tuple một phần tử.'),
i => output('original = ['+[1,3][i]+', 2]\ncopy = original[:]\ncopy.append(9)\nprint(original)', ['[1, 2]','[3, 2]'][i], [['[1, 2, 9]','[9]','[2, 1]'],['[3, 2, 9]','[9]','[2, 3]']][i], 'Cắt cả list tạo bản sao list ngoài, nên append không đổi list gốc.')
)),
set('py-pandas-fundamentals','Pandas Fundamentals','Trung bình','Chọn hàng, cột, lọc và xử lý giá trị thiếu.',variants(
i => pandas('s = pd.Series([10,'+[20,40][i]+',30], index=["a","b","c"])\nprint(s.loc["b"])',[20,40][i],[10,30,'KeyError'],'loc tra theo nhãn b.'),
i => pandas('df = pd.DataFrame({"n":[3,7,9,12]})\nprint(len(df[(df.n >= '+[7,9][i]+') & (df.n < 12)]))',[2,1][i],i?[0,2,3]:[1,3,4],'Hai điều kiện được áp dụng theo từng hàng.'),
i => pandas('s = pd.Series(['+[2,4][i]+', None, 0])\nprint(s.count(), s.size)','2 3',['3 3','1 3','2 2'],'count bỏ giá trị thiếu; size đếm mọi phần tử, gồm giá trị thiếu.'),
i => pandas('df = pd.DataFrame({"a":[7], "b":['+[8,9][i]+']})\nprint(df[["b"]].shape)', '(1, 1)', ['(1,)','(1, 2)','(2, 1)'],'Danh sách tên cột trả DataFrame một hàng và một cột.'),
i => pandas('s = pd.Series([None, '+[10,20][i]+', None, 0])\nprint(s.isna().sum())',2,[0,1,3],'isna chỉ đánh dấu giá trị thiếu, không đánh dấu 0.')
)),
set('py-pandas-transform','Pandas Data Transformation','Nâng cao','Tổng hợp, chuẩn hóa theo nhóm và nối dữ liệu.',variants(
i => pandas('df = pd.DataFrame({"group":["A","A","B"], "value":['+[2,4][i]+',6,9]})\nprint(df.groupby("group").value.transform("sum").tolist())',['[8, 8, 9]','[10, 10, 9]'][i], i ? ['[10, 9]','[4, 6, 9]','[19, 19, 19]'] : ['[8, 9]','[2, 6, 9]','[17, 17, 17]'], 'transform giữ số dòng và phát tổng nhóm cho từng hàng.'),
i => pandas('orders = pd.DataFrame({"id":[1,2,2'+(i?',3':'')+']})\nref = pd.DataFrame({"id":[2,2]})\nprint(len(orders.merge(ref, on="id", how="left")))',[5,6][i],i?[4,5,8]:[3,4,6],'Mỗi hàng khóa 2 khớp hai dòng, các hàng không khớp được giữ một lần.'),
i => pandas('left = pd.DataFrame({"id":[1,1]})\nright = pd.DataFrame({"id":['+[1,2][i]+']})\nleft.merge(right, on="id", validate="one_to_one")','MergeError',['Hai hàng','Một hàng','DataFrame rỗng'],'validate kiểm tra khóa trên toàn bộ hai nguồn, nên khóa trái trùng luôn vi phạm.', 'Khi chạy phép nối này, điều gì xảy ra?'),
i => pandas('df = pd.DataFrame({"k":["A",None,"A"], "v":[1,'+[5,7][i]+',2]})\nprint(df.groupby("k").v.sum().sum())',3,[i?10:8,2,1],'groupby mặc định bỏ nhóm có khóa bị thiếu.'),
i => pandas('df = pd.DataFrame({"k":["a","a","b"], "v":[2,4,'+[3,7][i]+']})\nprint(df.drop_duplicates("k", keep="last").v.tolist())', ['[4, 3]','[4, 7]'][i], i ? ['[2, 7]','[6, 7]','[7]'] : ['[2, 3]','[6, 3]','[3]'], 'keep="last" chọn lần xuất hiện cuối của từng khóa; không cộng giá trị.')
)),
set('py-output','Python Output Challenge','Nâng cao','Dự đoán kết quả khi cấu trúc và ngữ cảnh tương tác.',variants(
i => output('a = [[1], ['+[4,7][i]+']]\nb = a[:]\nb[0].append(9)\nprint(a)', ['[[1, 9], [4]]','[[1, 9], [7]]'][i], i ? ['[[1], [7]]','[[1], [7, 9]]','[[1, 9], [7, 9]]'] : ['[[1], [4]]','[[1], [4, 9]]','[[1, 9], [4, 9]]'], 'Bản sao nông tạo list ngoài mới nhưng vẫn chia sẻ list lồng bên trong.'),
i => output('data = {"old": '+[3,8][i]+', "new": 0}\nprint(data.get("new") or data.get("old"))', [3,8][i], [0,'None','True'], 'Số 0 là falsy; or trả toán hạng bên phải trong trường hợp đó.'),
i => output('rows = [(1,"b"),(2,"a"),(1,"'+['c','d'][i]+'")]\nprint([name for _,name in sorted(rows, key=lambda row: row[0])])', ["['b', 'c', 'a']","['b', 'd', 'a']"][i], i ? ["['a', 'b', 'd']","['d', 'b', 'a']","['b', 'a', 'd']"] : ["['a', 'b', 'c']","['c', 'b', 'a']","['b', 'a', 'c']"], 'Sort ổn định giữ thứ tự tương đối của các hàng cùng khóa.'),
i => output('pairs = zip([1,2,3], ["a","b"'+(i?', "c", "d"':'')+'])\nprint(len(list(pairs)),len(list(pairs)))', ['2 0','3 0'][i], i ? ['3 3','4 0','4 4'] : ['3 0','2 2','3 3'], 'zip dừng ở đầu vào ngắn nhất và bị tiêu thụ khi chuyển thành list.'),
i => output('def add(x, items=[]):\n    items.append(x)\n    return items\n\nadd('+[4,8][i]+')\nprint(add(2))', ['[4, 2]','[8, 2]'][i], i ? ['[2]','[8]','[2, 8]'] : ['[2]','[4]','[2, 4]'], 'Đối tượng mặc định được tạo một lần và dùng lại giữa các cuộc gọi.')
)),
]
