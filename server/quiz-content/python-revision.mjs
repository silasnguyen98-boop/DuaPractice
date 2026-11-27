import { code, q } from './helpers.mjs'

const output = (prompt, source, answer, wrong, explanation) => q(prompt, answer, wrong, explanation, code(source.replaceAll('§','\n')))
const pandas = (prompt, source, answer, wrong, explanation) => output(prompt, 'import pandas as pd§§' + source, answer, wrong, explanation)

export const pythonRevision = {
'py-fundamentals': {
  prompts: ['Chia 17 đơn thành các nhóm năm. Đoạn mã in bao nhiêu nhóm đầy và bao nhiêu đơn lẻ?', 'Nhân raw trước và sau khi đổi sang số cho hai kết quả nào?', 'Dấu ngoặc làm hai biểu thức cho cặp giá trị nào?', 'Sau khi chuẩn hóa tên vùng, mã in độ dài và nội dung nào?', 'Phép chia tạo kiểu dữ liệu gì, và int(value) có giá trị nào?'],
  add: [
    output('Sau phép gán lại b, hai biến a và b được in thế nào?', 'a = 5§b = a§b += 2§print(a, b)', '5 7', ['7 7','5 5','7 5'], 'Số nguyên không bị chỉnh tại chỗ. Gán b mới không đổi a.'),
    output('Chuỗi mã nào được tạo với định dạng ba chữ số?', 'order_id = 7§print(f"D{order_id:03d}")', 'D007',['D700','D003','D7.00'],'03d giữ tối thiểu ba chữ số và thêm 0 phía trước.'),
    output('Dòng mã in ký tự nào từ mã sản phẩm?', 'sku = "PN105"§print(sku[-1])', '5',['P','1','05'],'Chỉ số -1 lấy đúng một ký tự ở cuối chuỗi.'),
    output('Biểu thức so sánh chuỗi "5" với số 5 trả gì?', 'print("5" == 5)', 'False',['True','TypeError','None'],'Chuỗi và số là hai kiểu khác nhau. Toán tử == không tự ép chuỗi sang số.'),
    output('Sau phép đổi từ chuỗi số lẻ, tổng được in là gì?', 'value = float("12.5")§print(value + 0.5)', '13.0',['12.55','12.5','TypeError'],'float chuyển chuỗi thành số trước khi cộng 0,5.'),
  ],
},
'py-logic': {
  prompts: ['range bắt đầu ở 2 với bước nhảy 3. Các giá trị nào được in trước cận dừng 10?', 'Sau khi bỏ qua các dòng dưới 5, biến total bằng bao nhiêu?', 'Ba điểm lần lượt qua điều kiện từ 60 đến dưới 90 như thế nào?', 'Vòng lặp dừng ngay khi gặp giá trị đầu tiên vượt 5. Giá trị nào được in?', 'Giảm n đi 2 mỗi lượt. Vòng while đếm được bao nhiêu lần?'],
  add: [
    output('Nhánh nào chạy khi điểm đồng thời thỏa hai ngưỡng?', 'score = 92§if score >= 60:§    print("Dat")§elif score >= 85:§    print("Cao")§else:§    print("Thap")','Dat',['Cao','Thap','Dat rồi Cao'],'Nhánh if đúng đầu tiên được chọn, bỏ qua các elif tiếp theo.'),
    output('Có bao nhiêu cặp được tạo từ hai vòng lặp lồng nhau?', 'count = 0§for region in ["A","B"]:§    for day in [1,2,3]:§        count += 1§print(count)',6,[2,3,5],'Mỗi vùng ghép với cả ba ngày, tạo sáu lượt.'),
    output('Vòng for có else in ra gì khi duyệt hết danh sách số chẵn?', 'for n in [2,4]:§    if n % 2:§        break§else:§    print("Het")', 'Het',['Không in gì','Het hai lần','TypeError'],'else của vòng for chạy khi vòng hoàn tất mà không gặp break.'),
    output('Biểu thức or có gọi hàm probe không?', 'def probe():§    print("Goi")§    return False§print(True or probe())','True',['In Goi rồi True','False','In Goi rồi False'],'Toán hạng trái đã đúng, nên Python bỏ qua vế phải.'),
    output('Cần chọn lượng âm. List comprehension đang giữ giá trị nào?', 'values = [-2, 0, 3, -1]§print([n for n in values if n < 0])','[-2, -1]',['[-2, 0, -1]','[0, 3]','[2, 1]'],'Điều kiện giữ các phần tử âm và giữ thứ tự tương đối của chúng.'),
  ],
},
'py-structures': {
  prompts: ['Lát cắt với chỉ số âm lấy những phần tử nào?', 'dict.get trả gì khi khóa có giá trị 0 và khi khóa bị thiếu?', 'Những phần tử nào nằm trong a nhưng không nằm trong b?', 'Dấu phẩy trong giá trị point tạo kiểu và độ dài nào?', 'Sau khi append vào bản sao, list gốc được in như thế nào?'],
  add: [
    output('Hai lần gán cho cùng một khóa làm dict giữ giá nào?', 'prices = {"A": 12}§prices["A"] = 15§print(len(prices), prices["A"])','1 15',['2 15','1 12','2 12'],'Khóa đã tồn tại được cập nhật giá trị, không tạo khóa thứ hai.'),
    output('Toán tử giao của hai tập giữ lại danh sách nào?', 'a = {1, 3, 5}§b = {3, 4, 5}§print(sorted(a & b))','[3, 5]',['[1, 4]','[1, 3, 4, 5]','[1]'],'Giao chứa đúng phần tử xuất hiện ở cả hai tập.'),
    output('Dùng unpack với rest có dấu sao. Biến rest là gì?', 'first, *rest = (1, 2, 3)§print(rest)','[2, 3]',['(2, 3)','[1, 2, 3]','3'],'Biến có dấu sao nhận các phần tử còn lại dưới dạng list.'),
    output('Thao tác pop(0) trên list làm chương trình in gì?', 'rows = ["A", "B", "C"]§print(rows.pop(0), len(rows))','A 2',['C 2','A 3','B 2'],'pop(0) trả và xóa phần tử đầu. Hai phần tử còn lại giữ nguyên.'),
    output('Set tạo từ danh sách mã lặp có bao nhiêu phần tử?', 'ids = ["ab", "AB", "ab", "xy"]§print(len(set(ids)))',3,[2,4,1],'Set khử mã giống hệt. ab và AB khác nhau do có phân biệt hoa thường.'),
  ],
},
'py-pandas-fundamentals': {
  prompts: ['loc lấy giá trị nào theo nhãn b của Series?', 'Có bao nhiêu dòng nằm trong khoảng từ 7 đến dưới 12?', 'count và size khác nhau ra sao khi có một ô thiếu?', 'Chọn một cột qua danh sách tên trả DataFrame có shape nào?', 'Có bao nhiêu ô thiếu được isna đếm, nếu số 0 vẫn là hợp lệ?'],
  add: [
    pandas('iloc lấy giá trị theo vị trí nào khi nhãn của Series bị đảo?', 's = pd.Series([30,10,20], index=[2,0,1])§print(s.iloc[0])',30,[10,20,'KeyError'],'iloc dùng vị trí, entry đầu mang giá trị 30 dù có nhãn 2.'),
    pandas('Lệnh điền vào giá trị thiếu tác động ra sao đến số 0 vốn có?', 's = pd.Series([1.0,None,0.0])§print(s.fillna(7).tolist())','[1.0, 7.0, 0.0]',['[1.0, 7.0, 7.0]','[1.0, 0.0, 0.0]','[7.0, 7.0, 0.0]'],'fillna chỉ thay phần tử thiếu, giữ nguyên 0 hợp lệ.'),
    pandas('Khi sắp giảm dần theo doanh thu, đâu là mã đứng đầu?', 'df = pd.DataFrame({"id":["A","B","C"],"net":[90,120,70]})§print(df.sort_values("net", ascending=False).iloc[0]["id"])','B',['A','C','120'],'sort_values đưa 120 lên đầu và đoạn mã lấy mã B của dòng đó.'),
    pandas('Tạo cột total bằng phép nhân theo dòng. Danh sách kết quả là gì?', 'df = pd.DataFrame({"q":[2,3],"p":[4,5]})§print((df.q * df.p).tolist())','[8, 15]',['[10, 12]','[6, 8]','[23]'],'Nhân hai Series theo chỉ mục, tạo một giá trị cho từng dòng tương ứng.'),
    pandas('Sau khi tách thống kê số lần xuất hiện của mỗi kênh, App được đếm bao nhiêu lần?', 's = pd.Series(["App", "Web", "App", "QR"])§print(s.value_counts()["App"])',2,[1,3,4],'value_counts đếm tần suất của từng giá trị.'),
  ],
},
'py-pandas-transform': {
  prompts: ['transform gắn tổng nhóm vào từng dòng thành danh sách nào?', 'LEFT MERGE có bao nhiêu dòng khi bảng tham chiếu lặp khóa 2?', 'Phép nối validate one_to_one phản ứng ra sao với khóa trái trùng?', 'Tổng groupby mặc định là gì khi một dòng có khóa nhóm bị thiếu?', 'Giữ lần xuất hiện cuối của mỗi khóa cho các giá trị nào?'],
  add: [
    pandas('Sau khi unpivot, bảng hai tháng và hai sản phẩm có bao nhiêu dòng?', 'df = pd.DataFrame({"sku":["A","B"],"jan":[1,2],"feb":[3,4]})§print(len(df.melt(id_vars="sku")))',4,[2,3,6],'Mỗi sản phẩm có một dòng cho mỗi trường tháng được chuyển xuống.'),
    pandas('Mở lại chỉ mục sau khi tổng hợp theo vùng, những cột nào xuất hiện?', 'df = pd.DataFrame({"zone":["A","A","B"],"net":[4,5,8]})§out = df.groupby("zone", as_index=False)["net"].sum()§print(out.columns.tolist())',"['zone', 'net']",["['net']","['zone']","['index', 'zone', 'net']"],'as_index=False giữ khóa nhóm trực tiếp trong cột thay vì biến nó thành index.'),
    pandas('Nối hai kỳ theo dòng, ignore_index đặt chỉ mục kết quả thế nào?', 'a = pd.DataFrame({"n":[1,2]}, index=[8,9])§b = pd.DataFrame({"n":[3]}, index=[8])§print(pd.concat([a,b], ignore_index=True).index.tolist())','[0, 1, 2]',['[8, 9, 8]','[8, 9, 10]','[1, 2, 3]'],'ignore_index tái tạo chỉ mục liên tục bắt đầu từ 0.'),
    pandas('Ghép theo index khi cộng hai Series. Tổng tại nhãn b là bao nhiêu?', 'a = pd.Series([3,7], index=["a","b"])§b = pd.Series([5,9], index=["b","a"])§print((a+b).loc["b"])',12,[16,8,14],'Pandas khớp nhãn b với b. Giá trị tương ứng là 7 + 5.'),
    pandas('Với bảng tổng hợp từ nhiều dòng cho một ô, pivot_table tính giá trị A tháng 1 thế nào?', 'df = pd.DataFrame({"zone":["A","A","B"],"month":[1,1,1],"n":[3,9,5]})§r = df.pivot_table(index="zone", columns="month", values="n", aggfunc="mean")§print(float(r.loc["A",1]))','6.0',['12.0','3.0','5.0'],'Aggfunc mean lấy trung bình của 3 và 9 ở giao điểm A và tháng 1.'),
  ],
},
'py-output': {
  prompts: ['Sửa một list lồng qua bản sao nông thì list gốc được in ra sao?', 'Python chọn giá trị nào khi trường new tồn tại nhưng bằng 0?', 'Khi hai dòng có cùng khóa sắp xếp, thứ tự tên đầu ra là gì?', 'Chuyển cùng đối tượng zip thành list hai lần cho hai độ dài nào?', 'Đối số list mặc định được dùng lại. Lần gọi thứ hai in gì?'],
  add: [
    output('Generator đọc biến limit khi nào trong đoạn mã này?', 'limit = 2§g = (n for n in range(5) if n < limit)§limit = 4§print(list(g))','[0, 1, 2, 3]',['[0, 1]','[2, 3, 4]','[0, 1, 2, 3, 4]'],'Điều kiện của generator được đánh giá lúc tiêu thụ, khi limit đã bằng 4.'),
    output('Dict comprehension làm gì khi nhiều lần sinh cùng khóa?', 'rows = [("a", 1), ("b", 2), ("a", 7)]§idx = {k: v for k, v in rows}§print(len(idx), idx["a"])','2 7',['3 7','2 1','2 8'],'Giá trị của khóa a từ dòng cuối ghi đè giá trị trước.'),
    output('Dãy số của enumerate có start=4 tạo cặp nào ở phần tử cuối?', 'rows = ["x", "y", "z"]§print(list(enumerate(rows, start=4))[-1])',"(6, 'z')",["(7, 'z')","(2, 'z')","(6, 'y')"],'Ba chỉ số được tạo là 4, 5, 6. Cặp cuối dùng chỉ số 6 và z.'),
    output('Toán tử so sánh nối chuỗi đánh giá ba số ra sao?', 'a, b, c = 2, 5, 5§print(a < b == c, a < b < c)', 'True False',['False True','True True','False False'],'Hai biểu thức tương ứng với a<b và b==c, rồi a<b và b<c.'),
    output('Lần thay đổi biến ở bên ngoài ảnh hưởng ra sao đến hàm dùng closure?', 'def make():§    n = 2§    def read():§        return n§    n = 7§    return read§print(make()())',7,[2,'None','NameError'],'Closure dùng biến n từ phạm vi bao quanh và thấy giá trị cập nhật là 7.'),
  ],
},
}
