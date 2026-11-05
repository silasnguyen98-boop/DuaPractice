"""Reproducible beginner sequence, teaching notes and varied behavioral checks."""
import ast,contextlib,io,json,copy,re,tempfile,os
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
path=ROOT/'src/lessons.ts';source=path.read_text()
if (ROOT/'src/pythonBasicLessons.json').exists():
 lessons=json.loads((ROOT/'src/pythonBasicLessons.json').read_text());tracks=json.loads(source.split('export const tracks = ',1)[1].split('\nexport const lessons',1)[0])
else:
 lessons=json.loads(source.split('export const lessons: Lesson[] = ',1)[1]);tracks=json.loads(source.split('export const tracks = ',1)[1].split('\n\nexport const lessons',1)[0])
lessons=[l for l in lessons if not l['id'].startswith('py-basic-intro-')];tracks=[t for t in tracks if t['id']!='intro']
lookup={l['id']:l for l in lessons}
def lesson(track,n):return lookup[f'py-basic-{track}-{n:02}']
def revise(track,n,setup,body,task=None):
 l=lesson(track,n);l['answer']=(setup+'\n\n' if setup else '')+body+'\nprint(result)';l['starter']=(setup+'\n\n' if setup else '')+'# Viết phần xử lý tại đây\nresult = None\nprint(result)'
 if task:l['instruction']=task+' Lưu kết quả cuối vào result và dùng print(result) để hiển thị.'
revise('types',5,'value = 0','result = bool(value)','Chuyển value thành giá trị đúng/sai bằng bool(value).')
revise('types',6,'text = "Python"','result = bool(text)','Chuyển text thành giá trị đúng/sai bằng bool(text). Chuỗi rỗng là False.')
revise('operators',7,'base = 2\nexponent = 5','result = base ** exponent','Tính base lũy thừa exponent từ các biến đầu vào.')
revise('operators',10,'total = 10\nincrease = 7','total += increase\nresult = total','Dùng += để tăng total thêm increase, rồi lấy giá trị total sau khi cập nhật.')
revise('tuple-set',3,'value = 5','result = list((value,))','Tạo tuple chứa duy nhất value bằng dấu phẩy trong ngoặc, rồi chuyển tuple sang list để hiển thị.')
for n,body,stdin,task in [(5,'result = input("Tên: ").strip()',['  An  '],'Đọc tên từ input(), bỏ khoảng trắng hai đầu bằng strip(). Dữ liệu nhập được mô phỏng bên dưới.'),(6,'result = int(input("Số: "))',['25'],'Đọc một chuỗi số từ input(), chuyển sang số nguyên.'),(7,'first, second = input("Hai số: ").split()\nresult = int(first) + int(second)',['4 6'],'Đọc hai số nguyên trên cùng dòng, ngăn bởi khoảng trắng, rồi tính tổng. Sử dụng split() và int().')]:
 revise('input-output',n,'',body,task);lesson('input-output',n)['stdin']=stdin
revise('loops',2,'stop = 5','result = []\nfor n in range(stop):\n    result.append(n)','Dùng for và range(stop) tạo list các số từ 0 đến trước stop.')
revise('loops',3,'start = 2\nstop = 11\nstep = 2','result = []\nfor n in range(start, stop, step):\n    result.append(n)','Dùng for và range(start, stop, step), trả list các giá trị tạo được. step luôn dương.')
revise('loops',4,'limit = 3','result = []\nn = 1\nwhile n <= limit:\n    result.append(n)\n    n += 1','Dùng while tạo list số nguyên từ 1 đến limit, gồm cả limit. limit=0 thì list rỗng.')
revise('loops',12,'limit = 5','result = 1\nfor n in range(1, limit + 1):\n    result *= n','Dùng for tính giai thừa của limit. limit là số nguyên không âm, 0! bằng 1.')
revise('errors',2,'a = 3\nb = "2"','try:\n    result = a + b\nexcept TypeError:\n    result = "sai kiểu"','Thử cộng a và b trong try. Nếu TypeError, trả chuỗi "sai kiểu"; nếu cộng được, trả tổng.')
revise('modules-files',1,'import math\nn = 81','result = math.isqrt(n)','Import math và dùng math.isqrt(n) lấy căn bậc hai nguyên của n; n không âm.')
revise('modules-files',2,'import math as m\nn = 5','result = m.factorial(n)','Import math với bí danh m, dùng m.factorial(n) tính giai thừa; n không âm.')
revise('modules-files',5,'text = "Xin chào"','with open("python-basic-note.txt", "w", encoding="utf-8") as file:\n    file.write(text)\nwith open("python-basic-note.txt", encoding="utf-8") as file:\n    result = file.read()','Ghi text vào python-basic-note.txt bằng UTF-8, rồi đọc lại nội dung vào result. Dùng with open để đóng tệp đúng cách.')
# Prerequisites come before combined examples; stable IDs keep old links and progress.
lesson('print-variables',7)['track']='tuple-set';lesson('print-variables',8)['track']='tuple-set';lesson('dicts',4)['track']='comprehensions';lesson('input-output',7)['track']='mixed'
for n in [6,7]:lesson('builtins',n)['track']='comprehensions'
order=['print-variables','types','operators','lists','tuple-set','strings','conditions','input-output','dicts','loops','builtins','functions','comprehensions','errors','modules-files','mixed']
lessons.sort(key=lambda l:(order.index(l['track']),0 if l['id'].startswith('py-basic-'+l['track']+'-') else 1))
tracks.sort(key=lambda t:order.index(t['id']))
notes={
 'print-variables':('In kết quả và dùng biến','Biến là tên gắn với một giá trị. Dấu = gán giá trị; print(...) hiển thị giá trị ra màn hình. Chữ cần nằm trong dấu nháy, số thì không. result là tên biến quy ước của lớp, không phải từ khóa đặc biệt.','name = "Bình"\nprint(name)',['Xác định giá trị cần lưu và tên biến trong đề.','Gán giá trị bằng dấu =; chữ đặt trong nháy.','Dùng print(...) để xem kết quả, rồi kiểm tra bài.']),
 'types':('Kiểu dữ liệu và chuyển kiểu','Chuỗi như "12" khác số 12. int(...) chuyển sang số nguyên, float(...) sang số thập phân, str(...) sang chữ. bool(...) cho giá trị True/False; 0 và chuỗi rỗng là False.','text = "8"\nnumber = int(text)\nprint(number + 1)',['Xem giá trị đầu vào đang là số hay chữ.','Chọn hàm chuyển kiểu được yêu cầu trong đề.','Lưu giá trị sau chuyển đổi vào result và in ra.']),
 'operators':('Tính toán và so sánh','+ - * / dùng để tính toán; // chia lấy nguyên, % lấy dư, ** lũy thừa. So sánh trả True/False. and cần cả hai điều kiện, or cần ít nhất một, not đảo đúng/sai. += cập nhật biến hiện có.','price = 8\nquantity = 3\ntotal = price * quantity\nprint(total)',['Đọc các biến đầu vào; không thay chúng bằng một kết quả đã tính sẵn.','Chọn phép tính hoặc điều kiện đúng với yêu cầu.','Lưu vào result, in và thử thêm dữ liệu khác.']),
 'lists':('Danh sách (list)','List chứa nhiều giá trị trong dấu []. Chỉ số bắt đầu từ 0; chỉ số -1 là phần tử cuối. Slicing [a:b] lấy từ a đến trước b. Các phương thức như append, insert, remove, sort thường sửa list tại chỗ.','items = [4, 8]\nitems.append(6)\nprint(items)',['Xác định phần tử hoặc thao tác cần thực hiện.','Nếu phương thức sửa list tại chỗ, thực hiện thao tác trước rồi mới gán result.','Kiểm tra thứ tự và phần tử lặp, không chỉ số lượng phần tử.']),
 'tuple-set':('Tuple và tập hợp (set)','Tuple dùng dấu () và không sửa từng phần tử. Tuple một phần tử cần dấu phẩy: (value,). Set không giữ phần tử trùng; | hợp, & giao, - hiệu. sorted(...) biến các giá trị thành list có thứ tự để đối chiếu.','point = (4, 9)\nx, y = point\nprint(x + y)',['Phân biệt tuple, set và list trong đề.','Thực hiện truy cập, giải nén hoặc phép toán tập hợp được yêu cầu.','Nếu đề yêu cầu list có thứ tự, dùng sorted(...) trước khi lưu result.']),
 'strings':('Xử lý chữ (string)','Chuỗi là dãy ký tự, cũng có chỉ số và slicing. strip() bỏ khoảng trắng hai đầu; split() tách thành list; join() ghép các phần; replace() thay chữ. Phương thức chuỗi trả về giá trị mới, không sửa biến cũ.','text = "  Data  "\ncleaned = text.strip().lower()\nprint(cleaned)',['Đọc chuỗi và xác định cần lấy, thay hay làm sạch phần nào.','Dùng chỉ số, slicing hoặc phương thức tương ứng.','Lưu chuỗi/list kết quả vào result; chú ý khoảng trắng và hoa thường.']),
 'conditions':('Rẽ nhánh if / elif / else','if kiểm tra điều kiện. elif kiểm tra trường hợp tiếp theo khi nhánh trước sai; else xử lý phần còn lại. Sau điều kiện có dấu : và khối bên trong thụt vào 4 dấu cách. == so sánh, còn = là gán.','score = 7\nif score >= 5:\n    message = "đạt"\nelse:\n    message = "chưa đạt"\nprint(message)',['Viết ra các trường hợp cần phân biệt.','Kiểm tra ngưỡng lớn trước nếu các khoảng có thể chồng nhau; dùng : và thụt lề.','Mỗi nhánh cần tạo ra result; thử cả trường hợp ở đúng ngưỡng.']),
 'input-output':('Nhập dữ liệu và định dạng kết quả','input(...) luôn trả về chữ. Chuyển sang số bằng int(...) nếu cần tính toán. f"...{biến}..." ghép giá trị vào chữ; :.2f in hai chữ số thập phân. Trong lớp, input dùng dữ liệu mô phỏng, không phải dòng lambda do bạn tự viết.','name = "Bình"\nmessage = f"Chào, {name}!"\nprint(message)',['Đọc dữ liệu mô phỏng hoặc biến có sẵn trong đề.','Nhập/chuyển kiểu hoặc định dạng đúng nội dung được yêu cầu.','Lưu chuỗi hoặc số vào result rồi in ra.']),
 'dicts':('Từ điển (dictionary)','Dict ánh xạ khóa sang giá trị trong {}. data["name"] đọc khóa bắt buộc; data.get("name", mặc_định) dùng giá trị mặc định nếu thiếu. keys(), values(), items() lần lượt lấy khóa, giá trị và cặp khóa/giá trị.','person = {"name": "Bình"}\nprint(person.get("score", 0))',['Tìm khóa cần đọc, thêm hoặc sửa.','Chọn truy cập trực tiếp hay get(...) tùy việc khóa có thể thiếu.','Giữ các khóa còn lại nếu đề không yêu cầu xóa.']),
 'loops':('Vòng lặp for và while','for đi lần lượt qua các phần tử; while lặp khi điều kiện còn đúng. Khởi tạo biến tích lũy trước vòng lặp. range(n) không lấy n. break dừng vòng lặp; continue bỏ qua lượt hiện tại. Nhớ cập nhật biến trong while.','numbers = [3, 5]\ntotal = 0\nfor number in numbers:\n    total += number\nprint(total)',['Xác định mỗi lượt cần đọc hoặc cập nhật gì.','Khởi tạo result trước vòng lặp và viết phần thân thụt vào 4 dấu cách.','Chạy thử đầu vào ngắn; với while, kiểm tra điều kiện dừng.']),
 'builtins':('Hàm có sẵn trong Python','len đếm phần tử; sum tính tổng; min/max tìm nhỏ nhất/lớn nhất; sorted trả list đã sắp; round làm tròn, abs lấy trị tuyệt đối. Hàm nhận dữ liệu trong ngoặc và trả về một kết quả.','values = [4, 7, 2]\nprint(len(values))\nprint(max(values))',['Xác định kết quả cần đếm, cộng hay tìm cực trị.','Gọi hàm phù hợp với biến đầu vào.','Lưu giá trị trả về vào result, không nhập sẵn con số mẫu.']),
 'functions':('Tự viết hàm','def tên_hàm(tham_số): khai báo một hàm. Phần thân thụt vào; return trả kết quả cho nơi gọi. print chỉ hiển thị, không thay thế return. Hàm cần dùng tham số để chạy được với nhiều đầu vào.','def triple(value):\n    return value * 3\n\nprint(triple(4))',['Viết đúng tên hàm và tham số được đề yêu cầu.','Tính từ tham số và dùng return bên trong hàm.','Gọi hàm với dữ liệu mẫu vào result; bộ chấm sẽ gọi thêm dữ liệu khác.']),
 'comprehensions':('Comprehension và generator','[biểu_thức for phần_tử in dữ_liệu if điều_kiện] tạo list gọn từ một vòng lặp. Dict dùng {khóa:giá_trị ...}, set dùng {biểu_thức ...}. Generator (...) sinh từng giá trị cho any/all. Có thể viết vòng lặp thường ra giấy trước khi rút gọn.','numbers = [2, 5, 8]\ndoubled = [n * 2 for n in numbers if n > 3]\nprint(doubled)',['Tách thành dữ liệu nguồn, giá trị đầu ra và điều kiện lọc.','Viết biểu thức comprehension theo đúng loại kết quả.','Thử dữ liệu có phần tử được giữ và bị bỏ; không chép list mẫu.']),
 'errors':('Đọc lỗi và xử lý ngoại lệ','Lỗi cho biết chương trình dừng ở đâu và vì sao. try chứa thao tác có thể lỗi; except chỉ bắt kiểu lỗi cần xử lý. else chạy khi không lỗi; finally chạy sau cả hai trường hợp. Không cần thuộc toàn bộ traceback.','text = "abc"\ntry:\n    value = int(text)\nexcept ValueError:\n    value = 0\nprint(value)',['Đọc dòng cuối của lỗi và tìm thao tác gây lỗi.','Sửa nguyên nhân hoặc xử lý bằng đúng except mà đề yêu cầu.','Thử cả đầu vào hợp lệ và đầu vào gây lỗi.']),
 'modules-files':('Thư viện, ngày tháng và tệp','import đưa thư viện vào chương trình. math xử lý số; datetime xử lý ngày; csv và json đọc định dạng dữ liệu. with open(..., encoding="utf-8") mở tệp và tự đóng sau khối lệnh. Tệp trong lớp nằm ở môi trường thực hành.','import json\ntext = \'{"topic": "Python"}\n\'\n# Ví dụ JSON cần là một chuỗi hợp lệ trước khi dùng json.loads.',['Đọc kiểu đầu vào: số, ngày, CSV, JSON hay tệp.','Import đúng thư viện; đọc hoặc chuyển đổi theo định dạng trong đề.','Lưu kết quả vào result và kiểm tra tên cột/khóa nếu là bảng hoặc dict.']),
 'mixed':('Bài tập tổng hợp','Chia bài thành từng bước: đọc dữ liệu, làm sạch, xử lý, tổng hợp và trả kết quả. Chạy thử sau mỗi bước nhỏ. Không cộng chuỗi số trước khi chuyển kiểu; không làm mất thứ tự nếu đề yêu cầu giữ thứ tự.','text = "  Data Python  "\nwords = text.strip().split()\nprint(words)',['Viết ra các bước xử lý bằng lời trước.','Thực hiện từng bước từ các biến đầu vào.','Kiểm tra trường hợp rỗng, giá trị lặp hoặc dữ liệu không hợp lệ theo đề.']),
}
notes['modules-files']=notes['modules-files'][:2]+('import json\ntext = \'{"topic": "Python"}\'\nprint(json.loads(text))',)+notes['modules-files'][3:]
specific_notes={
 'append':'append(x) thêm một phần tử ở cuối list và trả None. Hãy gọi thao tác trước, rồi lấy list làm result.',
 'extend':'extend(list_khác) thêm từng phần tử của list khác vào list hiện tại.',
 'insert':'insert(vị_trí, giá_trị) chèn phần tử trước vị trí được chọn; chỉ số đầu tiên là 0.',
 'remove':'remove(x) chỉ xóa lần xuất hiện đầu tiên của x; x cần có trong list.',
 'pop':'pop() vừa xóa vừa trả về phần tử cuối. result là phần tử lấy ra, không phải list còn lại.',
 'sort':'sort() sắp list tại chỗ và trả None; sort(reverse=True) sắp giảm. sorted(list) trả một list mới.',
 'copy':'copy() tạo một list khác có cùng các phần tử. Gán result = items chỉ tạo thêm tên cho chính list đó.',
 'find':'find(chữ_cần_tìm) trả chỉ số đầu tiên, hoặc -1 nếu không tìm thấy.',
 'count':'count(chuỗi_con) đếm các lần xuất hiện không chồng nhau.',
 'replace':'replace(chữ_cũ, chữ_mới) trả chuỗi mới; nếu không có chữ cũ thì giữ nguyên nội dung.',
 'split':'split() tách theo khoảng trắng và bỏ phần rỗng; split(",") tách theo dấu phẩy và có thể giữ phần rỗng.',
 'join':'dấu_nối.join(list_chuỗi) ghép các phần tử; các phần tử cần là chuỗi.',
 'items':'items() trả các cặp khóa/giá trị. Bài này chuyển từng cặp thành list nên cần kiến thức comprehension.',
 'setdefault':'setdefault(khóa, mặc_định) chỉ thêm giá trị nếu khóa chưa tồn tại; không ghi đè khóa đã có.',
 'enumerate':'enumerate(danh_sách, start=1) cung cấp cả số thứ tự lẫn giá trị cho mỗi lượt.',
 'zip':'zip(a, b) ghép từng cặp phần tử cùng vị trí và dừng khi dãy ngắn hơn kết thúc.',
 'any':'any(...) là True khi có ít nhất một điều kiện đúng; trên dãy rỗng trả False.',
 'all':'all(...) chỉ True khi mọi điều kiện đều đúng; trên dãy rỗng trả True.',
 'int':'int(...) chuyển chuỗi số sang số nguyên; với số thực, nó bỏ phần thập phân về phía 0, không làm tròn.',
 'DictReader':'csv.DictReader đọc dòng đầu làm tên cột, mỗi dòng sau là một dict; giá trị đọc được vẫn là chữ.',
 'loads':'json.loads(chuỗi) chuyển JSON thành dữ liệu Python; đây không phải cách đọc tệp JSON trực tiếp.',
 'dumps':'json.dumps(dữ_liệu, sort_keys=True) chuyển dữ liệu thành chuỗi JSON và sắp các khóa.',
 'strptime':'strptime đọc chữ theo mẫu: %Y năm, %m tháng, %d ngày. strftime định dạng ngày thành chữ mới.',
 'isqrt':'math.isqrt(n) lấy phần nguyên của căn bậc hai, với n là số nguyên không âm.',
}
# Values chosen to exercise operations without violating each exercise's domain.
variants={
 'types-01':[{'text':'0'},{'text':'-7'}],'types-02':[{'text':'0.5'},{'text':'-7'}],'types-03':[{'number':0},{'number':-9}],'types-04':[{'value':-3.9},{'value':0.5}],'types-05':[{'value':4},{'value':-2}],'types-06':[{'text':''},{'text':' '}],'types-07':[{'value':3},{'value':'Data'}],'types-08':[{'a':'-2','b':'5'},{'a':'0','b':'9'}],
 'operators-01':[{'a':-2,'b':5},{'a':0,'b':9}],'operators-02':[{'a':-2,'b':5},{'a':9,'b':0}],'operators-03':[{'a':-2,'b':5},{'a':0,'b':9}],'operators-04':[{'a':7,'b':2},{'a':0,'b':4}],'operators-05':[{'a':11,'b':3},{'a':-5,'b':2}],'operators-06':[{'a':11,'b':3},{'a':8,'b':2}],'operators-07':[{'base':3,'exponent':2},{'base':5,'exponent':0}],'operators-08':[{'a':3,'b':5},{'a':9,'b':2}],'operators-09':[{'age':17,'has_ticket':True,'vip':True,'blocked':False},{'age':20,'has_ticket':True,'vip':False,'blocked':True}],'operators-10':[{'total':0,'increase':3},{'total':-5,'increase':8}],
 'strings-01':[{'text':'Data'},{'text':'7'}],'strings-02':[{'text':'Data'},{'text':'7'}],'strings-03':[{'text':'AB'},{'text':'Data'}],'strings-04':[{'text':'AB'},{'text':''}],'strings-05':[{'text':'  Data   SQL  '},{'text':''}],'strings-06':[{'text':'x,,y'},{'text':''}],'strings-07':[{'words':['Data','SQL','Python']},{'words':[]}],'strings-08':[{'text':'Java va Java'},{'text':'SQL'}],'strings-09':[{'text':'\t Data \n'},{'text':'   '}],'strings-10':[{'text':'on/off'},{'text':'abc'}],'strings-11':[{'text':'DỮ LIỆU'},{'text':''}],'strings-12':[{'text':'an an'},{'text':'xyz'}],
 'conditions-01':[{'n':2},{'n':0},{'n':-3}],'conditions-02':[{'n':4},{'n':-2}],'conditions-03':[{'age':18},{'age':10}],'conditions-04':[{'score':8},{'score':4},{'score':5}],'conditions-05':[{'a':9,'b':2},{'a':3,'b':3}],'conditions-06':[{'text':'Data'},{'text':' '}],'conditions-07':[{'logged_in':True,'role':'user'},{'logged_in':False,'role':'admin'}],'conditions-08':[{'n':1},{'n':11}],'conditions-09':[{'total':100},{'total':80}],'conditions-10':[{'year':1900},{'year':2000},{'year':2023}],
 'lists-01':[{'items':[9,8,7]},{'items':[-1,0,4]}],'lists-02':[{'items':[5]},{'items':[8,7,6,5]}],'lists-03':[{'items':[8,9]},{'items':[]}],'lists-04':[{'items':[9]},{'items':[]}],'lists-05':[{'items':[5,6]},{'items':[]}],'lists-06':[{'items':[2,2,9]},{'items':[7,2]}],'lists-07':[{'items':[9]},{'items':[3,4]}],'lists-08':[{'items':[-3,2,0,2]},{'items':[]}],'lists-09':[{'items':[-3,2,0,2]},{'items':[]}],'lists-10':[{'matrix':[[8,9],[0,-2]]},{'matrix':[[0,1],[9,7]]}],'lists-11':[{'items':[8]},{'items':[4,5]}],'lists-12':[{'items':[8]},{'items':[]}],
 'tuple-set-01':[{'point':(-2,9)},{'point':(0,4)}],'tuple-set-02':[{'point':(-2,9)},{'point':(0,4)}],'tuple-set-03':[{'value':0},{'value':'Data'}],'tuple-set-04':[{'items':[1,1,2]},{'items':[]}],'tuple-set-05':[{'a':{4,5},'b':{5,6}},{'a':set(),'b':{2}}],'tuple-set-06':[{'a':{4,5},'b':{5,6}},{'a':set(),'b':{2}}],'tuple-set-07':[{'a':{4,5},'b':{5,6}},{'a':set(),'b':{2}}],'tuple-set-08':[{'items':{1,4}},{'items':set()}],
 'dicts-01':[{'student':{'name':'Bình','age':20}},{'student':{'name':'Chi'}}],'dicts-02':[{'data':{'x':4,'y':-1}},{'data':{}}],'dicts-03':[{'data':{'x':4,'y':-1}},{'data':{}}],'dicts-04':[{'data':{'x':4,'y':-1}},{'data':{}}],'dicts-05':[{'data':{'name':'Chi','score':9}},{'data':{}}],'dicts-06':[{'data':{'name':'Chi'}},{'data':{}}],'dicts-07':[{'data':{'score':1,'name':'Chi'}},{'data':{}}],'dicts-08':[{'data':{'a':9,'c':4}},{'data':{}}],'dicts-09':[{'data':{'name':'Chi','age':24}},{'data':{'age':0}}],'dicts-10':[{'students':{'An':{'math':0}}},{'students':{'An':{'math':10}}}],'dicts-11':[{'data':{}},{'data':{'name':'Chi'}}],'dicts-12':[{'data':{'name':'Chi','tags':['x']}},{'data':{}}],
 'loops-01':[{'numbers':[-2,4,0]},{'numbers':[]}],'loops-02':[{'stop':0},{'stop':3}],'loops-03':[{'start':0,'stop':8,'step':3},{'start':2,'stop':2,'step':1}],'loops-04':[{'limit':0},{'limit':5}],'loops-05':[{'numbers':[0,4]},{'numbers':[2,3,0]}],'loops-06':[{'numbers':[-1,-2]},{'numbers':[0,-1,5]}],'loops-07':[{'names':['Bình']},{'names':[]}],'loops-08':[{'names':['A','B'],'scores':[1,2]},{'names':[],'scores':[]}],'loops-09':[{'matrix':[[8],[9,10]]},{'matrix':[]}],'loops-10':[{'text':'aaa'},{'text':'b'}],'loops-11':[{'n':0},{'n':9}],'loops-12':[{'limit':0},{'limit':6}],
 'builtins-01':[{'items':[4]},{'items':[]}],'builtins-02':[{'items':[4,-2]},{'items':[]}],'builtins-03':[{'items':[4,-8,0]},{'items':[7]}],'builtins-04':[{'items':[4,-8,0]},{'items':[7]}],'builtins-05':[{'items':[4,-8,0,4]},{'items':[]}],'builtins-06':[{'items':[0,3]},{'items':[-1,4]}],'builtins-07':[{'items':[1,0]},{'items':[]}],'builtins-08':[{'value':2.345},{'value':-8.125}],
 'comprehensions-01':[{'numbers':[0,-2,3]},{'numbers':[]}],'comprehensions-02':[{'numbers':[0,-2,3]},{'numbers':[]}],'comprehensions-03':[{'names':[' BÌNH ','Data']},{'names':[]}],'comprehensions-04':[{'numbers':[0,-2,3]},{'numbers':[]}],'comprehensions-05':[{'numbers':[0,-2,3]},{'numbers':[]}],'comprehensions-06':[{'scores':{'Chi':5,'An':0}},{'scores':{}}],'comprehensions-07':[{'words':['','aaa','b']},{'words':[]}],'comprehensions-08':[{'matrix':[[8],[],[9,10]]},{'matrix':[]}],
 'errors-01':[{'text':'12'},{'text':'-3'}],'errors-02':[{'a':3,'b':2},{'a':'x','b':4}],'errors-03':[{'a':6,'b':2},{'a':0,'b':4}],'errors-04':[{'text':'bad'},{'text':'0'}],'errors-06':[{'n':-2,'text':'5'},{'n':0,'text':'0'}],'errors-07':[{'items':[8]},{'items':[4,5]}],'errors-08':[{'numbers':[-2,4]},{'numbers':[]}],
 'modules-files-01':[{'n':0},{'n':100}],'modules-files-02':[{'n':0},{'n':6}],'modules-files-03':[{'text':'2024-02-29'},{'text':'2026-12-31'}],'modules-files-04':[],
 'modules-files-05':[{'text':'Tiếng Việt có dấu'},{'text':''}],'modules-files-06':[{'text':'name,score\nBinh,0\n'},{'text':'name,score\n'}],'modules-files-07':[{'text':'{}'},{'text':'{"name":"Bình","score":0}'}],'modules-files-08':[{'data':{'z':0,'a':'Bình'}},{'data':{}}],
 'mixed-01':[{'text':'DATA data SQL'},{'text':''}],'mixed-02':[{'values':['0','-3','x']},{'values':[]}],'mixed-03':[{'students':[{'name':'D','score':5},{'name':'A','score':2}]},{'students':[]}],'mixed-04':[{'values':[1,1,2]},{'values':[]}],'mixed-05':[{'cart':[{'price':3,'quantity':4}]},{'cart':[]}],'mixed-06':[{'text':'name,score\nAn,0\nAn,2\n'},{'text':'name,score\n'}],
 'print-variables-06':[{'score':0},{'score':-4}],'print-variables-07':[{'a':-1,'b':8},{'a':0,'b':0}],'print-variables-08':[{'x':-1,'y':3,'z':0},{'x':0,'y':0,'z':0}],
 'input-output-01':[{'name':'Bình'},{'name':''}],'input-output-02':[{'name':'Chi','age':0},{'name':'Bình','age':21}],'input-output-03':[{'price':0},{'price':8.125}],'input-output-04':[{'total':0},{'total':-5}],'input-output-08':[{'code':0},{'code':42}],
}
# Explicit function contracts are checked with fresh calls as well as result.
function_tests={1:[('greet()','Xin chào!')],2:[('square(-3)',9),('square(0)',0)],3:[('add(-2, 5)',3),('add(0, 0)',0)],4:[('is_even(7)',False),('is_even(0)',True)],5:[('greet("Bình")','Chào, Bình!'),('greet()','Chào, bạn!')],6:[('power(3)',9),('power(2, 0)',1)],7:[('describe(age=0, name="Chi")','Chi: 0')],8:[('list(bounds([0, -5, 6]))',[-5,6])],9:[('safe_divide(6, 2)',3),('safe_divide(1, 0)',None)],10:[('double(-2)',-4)],11:[('sum_squares(0, 2)',4),('sum_squares(3, -4)',25)],12:[('append_item(7)',[7]),('append_item(8)',[8]),('append_item(9, [1])',[1,9])]}
# Grader is also the checker used when authoring fixtures.
ns={};exec((ROOT/'src/pythonBasicGrader.py').read_text(),ns)
for l in lessons:
 track=l['track'];title,explanation,example,steps=notes[track];l['unit']=title;l['explanation']=explanation;l['example']=example;l['walkthrough']=steps.copy();l['hint']='\n'.join(steps)
 setup=l['starter'].split('# Viết phần xử lý tại đây')[0].strip();l['inputSetup']=setup
 tree=ast.parse(setup);bindings={n.targets[0].id:ast.dump(n.value) for n in tree.body if isinstance(n,ast.Assign) and len(n.targets)==1 and isinstance(n.targets[0],ast.Name) and n.targets[0].id!='input'}
 for node in tree.body:
  if isinstance(node,ast.Assign) and len(node.targets)==1 and isinstance(node.targets[0],(ast.Tuple,ast.List)) and isinstance(node.value,(ast.Tuple,ast.List)):
   for target,value in zip(node.targets[0].elts,node.value.elts):
    if isinstance(target,ast.Name):bindings[target.id]=ast.dump(value)
 l['inputBindings']=bindings
 used=[]
 for node in ast.walk(ast.parse(l['answer'])):
  if isinstance(node,ast.Call):
   name=node.func.attr if isinstance(node.func,ast.Attribute) else node.func.id if isinstance(node.func,ast.Name) else ''
   if name in specific_notes and name not in used:used.append(name)
 for name in used[:2]:
  l['explanation']+=' '+specific_notes[name]
  l['walkthrough'].insert(1,specific_notes[name])
 # Reset generated checks to a single original-output test before adding contracts.
 l['tests']=[dict(expression='result',expected=l['tests'][0]['expected'],label='Kết quả theo đề bài')]
 if l['id'].startswith('py-basic-functions-'):
  for exp,want in function_tests[int(l['id'].rsplit('-',1)[1])]:l['tests'].append(dict(expression=exp,expected=want,label='Gọi hàm với đầu vào khác'))
 if l['id']=='py-basic-lists-12':l['tests'].append(dict(expression='result is not items',expected=True,label='Bản sao độc lập với list gốc'))
 required=['print']
 if l['id'].startswith('py-basic-loops-'):required+=['while' if l['id'].endswith(('-04','-11')) else 'for']
 if l['track']=='comprehensions':required+=['comprehension']
 if l['id'].startswith('py-basic-errors-') and int(l['id'].rsplit('-',1)[1])<=4:required+=['try']
 if l['id']=='py-basic-errors-05':required+=['finally']
 if l['id']=='py-basic-modules-files-05':required+=['open']
 l['requiredSyntax']=required;l['fixtures']=[]
 key=l['id'].removeprefix('py-basic-')
 variants_for_l=variants.get(key,[])
 imports='\n'.join(ast.unparse(n) for n in tree.body if isinstance(n,(ast.Import,ast.ImportFrom)))
 for j,values in enumerate(variants_for_l):
  code_setup=imports+'\n'+'\n'.join(f'{name} = {repr(value)}' for name,value in values.items())
  # Keep any unchanged inputs in the setup as well.
  initial={};exec(setup,initial)
  missing=[f'{name} = {repr(initial[name])}' for name in bindings if name not in values]
  code_setup=imports+'\n'+'\n'.join(missing)+'\n'+'\n'.join(f'{name} = {repr(value)}' for name,value in values.items())
  result=ns['_basic_run'](l['answer'],code_setup,bindings,l.get('stdin',[]))['result']
  l['fixtures'].append(dict(label=f'Dữ liệu khác {j+1}',setup=code_setup,expected=ns['_basic_normal'](result)))
 if l['id']=='py-basic-modules-files-04':
  for j,expr in enumerate(['date(2024, 2, 27)','date(2026, 12, 29)']):
   s='from datetime import date, timedelta\nday = '+expr;r=ns['_basic_run'](l['answer'],s,bindings)['result'];l['fixtures'].append(dict(label=f'Ngày khác {j+1}',setup=s,expected=r))
 if l['id'].startswith('py-basic-input-output-') and l.get('stdin'):
  vals={5:[['  Bình  '],['']],6:[['-8'],['0']],7:[['-2 5'],['0 0']]}[int(l['id'].rsplit('-',1)[1])]
  for j,stdin in enumerate(vals):r=ns['_basic_run'](l['answer'],'',{},stdin)['result'];l['fixtures'].append(dict(label=f'Dữ liệu nhập khác {j+1}',setup='',stdin=stdin,expected=r))
 # Foundation assignment exercises intentionally ask for literal values.
 if l['id'].startswith('py-basic-print-variables-') and int(l['id'].rsplit('-',1)[1])<=5:
  names={2:('student_name','An'),3:('age',18),4:('price',19.5),5:('total_score',85)}
  n=int(l['id'].rsplit('-',1)[1])
  if n in names:l['tests'].append(dict(expression=names[n][0],expected=names[n][1],label='Biến được yêu cầu trong đề'))
 if bindings:l['walkthrough'].insert(0,'Dữ liệu đầu vào: '+', '.join(bindings)+'. Bộ chấm sẽ thử thêm các giá trị khác; hãy tính từ các biến này.')
 l['hint']='\n'.join(l['walkthrough'])
 l['goal']='Chạy thử để xem kết quả; Kiểm tra bài sẽ đối chiếu yêu cầu và dữ liệu bổ sung.'
# Guided introduction: edit, observe, then write; result is introduced only at step 7.
intro_specs=[
 ('Chạy dòng Python đầu tiên','Hãy in đúng lời chào "Xin chào!" ra màn hình.','print("Xin chào!")','print("Chào bạn!")','print(...) hiển thị nội dung trong ngoặc. Chữ nằm trong dấu nháy. Hãy sửa lời chào rồi bấm Chạy thử.','print("Mình đang học Python")','__basic_stdout','Xin chào!\n'),
 ('Thay nội dung hiển thị','Đổi lời chào thành "Chào mừng đến với Python!" rồi in ra màn hình.','print("Chào mừng đến với Python!")','print("Xin chào!")','Thay phần chữ bên trong dấu nháy để đổi nội dung hiển thị. Python chạy từng dòng từ trên xuống dưới.','print("Một ngày học vui")','__basic_stdout','Chào mừng đến với Python!\n'),
 ('Dấu nháy giữ phần chữ','In đúng dòng "Hôm nay học Python". Giữ các từ trong cùng một cặp dấu nháy.','print("Hôm nay học Python")','print("Hôm nay")','Python cần dấu nháy để phân biệt chữ thông thường với tên biến. Có thể dùng nháy đơn hoặc nháy kép, nhưng phải đóng đủ cặp.','print(\'Đọc kỹ dấu nháy\')','__basic_stdout','Hôm nay học Python\n'),
 ('Đặt tên cho một giá trị','Gán tên "Bình" vào biến name rồi dùng print(name) để hiển thị.','name = "Bình"\nprint(name)','name = "An"\nprint(name)','Biến là tên gắn với giá trị. Dấu = gán giá trị. print(name) đọc giá trị của name, còn print("name") chỉ in ra chữ name.','city = "Huế"\nprint(city)','name','Bình'),
 ('Số khác với chữ','Gán số nguyên 5 vào quantity rồi in quantity. Không đặt số 5 trong dấu nháy.','quantity = 5\nprint(quantity)','quantity = 3\nprint(quantity)','5 là số, còn "5" là chữ. Đặt tên biến trước dấu =, giá trị ở sau; tên biến không được chứa khoảng trắng.','age = 20\nprint(age)','quantity',5),
 ('Tính từ các biến đầu vào','Từ price và quantity, tính thành tiền vào biến total rồi in total.','price = 12000\nquantity = 2\ntotal = price * quantity\nprint(total)','price = 12000\nquantity = 2\ntotal = price\nprint(total)','Dấu * nhân hai số. Một biến có thể lưu kết quả tính từ các biến khác; khi dữ liệu đầu vào thay đổi, code cần tính lại đúng.','price = 8\nquantity = 3\nprint(price * quantity)','total',24000),
 ('result và None nghĩa là gì?','Từ n, tính n + 1 vào result rồi in result.','n = 4\nresult = n + 1\nprint(result)','n = 4\nresult = None\nprint(result)','result là tên biến quy ước để lưu đáp án. None nghĩa là chưa có giá trị; nó không phải số 0. Thay None bằng biểu thức bạn muốn tính.','number = 6\nresult = number + 2\nprint(result)','result',5),
 ('Tự viết chương trình nhỏ','Tính tổng a và b vào result, sau đó in result. Hãy tính từ biến, không nhập sẵn số 10.','a = 7\nb = 3\nresult = a + b\nprint(result)','a = 7\nb = 3\nresult = None\nprint(result)','Một chương trình nhỏ có thể gồm ba phần: dữ liệu đầu vào, phép xử lý và hiển thị kết quả. Chạy thử rồi kiểm tra để biết code có làm đúng yêu cầu không.','left = 4\nright = 8\nprint(left + right)','result',10),
]
intro=[]
for i,(title,task,answer,starter,explanation,example,expression,want) in enumerate(intro_specs,1):
 l=dict(id=f'py-basic-intro-{i:02}',track='intro',number='',title=title,unit='Làm quen từ số 0',duration='5 phút',concept=explanation,prompt=title,instruction=task,hint='',answer=answer,starter=starter,tests=[dict(expression=expression,expected=want,label='Yêu cầu của đề')],columns=['Kết quả mong đợi'],rows=[[str(want).strip()]],goal='Sửa một phần nhỏ, chạy thử và quan sát trước khi kiểm tra.',difficulty='Làm quen',explanation=explanation,example=example,walkthrough=['Đọc chính xác nội dung hoặc phép tính cần trả về.','Sửa dòng đang có hoặc viết tiếp theo yêu cầu.','Bấm Chạy thử để xem, rồi Kiểm tra bài để đối chiếu.'],requiredSyntax=['print'],inputSetup='',inputBindings={},fixtures=[])
 if i==6:
  l['inputSetup']='price = 12000\nquantity = 2';l['inputBindings']={n.targets[0].id:ast.dump(n.value) for n in ast.parse(l['inputSetup']).body}
  l['fixtures']=[dict(label='Giá và số lượng khác',setup='price = 8\nquantity = 3',tests=[dict(expression='total',expected=24,label='Thành tiền')]),dict(label='Số lượng bằng 0',setup='price = 5\nquantity = 0',tests=[dict(expression='total',expected=0,label='Thành tiền')])]
 if i in [7,8]:
  l['inputSetup']='n = 4' if i==7 else 'a = 7\nb = 3';l['inputBindings']={n.targets[0].id:ast.dump(n.value) for n in ast.parse(l['inputSetup']).body}
  l['fixtures']=[dict(label='Đầu vào khác',setup='n = 0' if i==7 else 'a = -2\nb = 5',expected=1 if i==7 else 3)]
 l['hint']='\n'.join(l['walkthrough']);intro.append(l)
lessons=intro+lessons
for i,l in enumerate(lessons,1):l['number']=f'{i:03}'
tracks=[dict(id='intro',title='Làm quen từ số 0',short='Làm quen',description='8 bước nhỏ: chạy code, sửa nội dung, dùng biến và tự tính kết quả.')]+tracks
for t in tracks:
 if t['id'] in notes:t['title']=notes[t['id']][0];t['short']=t['title'];t['description']=notes[t['id']][1].split('. ')[0]+'.'
(ROOT/'src/pythonBasicLessons.json').write_text(json.dumps(lessons,ensure_ascii=False,indent=2)+'\n')
types=source.split('export const tracks = ',1)[0]
types=types.replace('export type Lesson = {','export type PythonBasicFixture = {label:string;setup:string;expected?:unknown;stdin?:string[];tests?:TestCase[]}\n\nexport type Lesson = {') if 'export type PythonBasicFixture' not in types else types
if 'inputSetup?:' not in types:types=types.replace('  complexity?: string','  complexity?: string\n  example?: string\n  walkthrough?: string[]\n  inputSetup?: string\n  inputBindings?: Partial<Record<string,string>>\n  stdin?: string[]\n  fixtures?: PythonBasicFixture[]\n  requiredSyntax?: string[]')
# Keep the curriculum data in JSON, so Python and browser validation use the same source.
types=re.sub(r"import data from './pythonBasicLessons.json' with \{type:'json'\}\n",'',types)
path.write_text("import data from './pythonBasicLessons.json' with {type:'json'}\n"+types+'export const tracks = '+json.dumps(tracks,ensure_ascii=False,indent=2)+'\nexport const lessons: Lesson[] = data\n')
print(f'Prepared {len(lessons)} exercises in {len(tracks)} groups with beginner explanations and behavioral fixtures.')
