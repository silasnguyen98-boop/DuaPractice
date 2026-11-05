export function explainBasicPythonError(message:string){
 const finalLine=message.trim().split('\n').filter(Boolean).at(-1)??message
 const line=message.match(/File "analysis\.py", line (\d+)/)?.[1]
 const position=line?` Ở dòng ${line} trong ô code.`:''
 if(/IndentationError|TabError/.test(message))return 'Phần thụt lề chưa đúng. Sau if, for, while, def hoặc try có dấu :; các dòng bên trong cần thụt vào cùng mức (thường 4 dấu cách).'+position
 if(/NameError/.test(finalLine)){const name=finalLine.match(/name ['"]([^'"]+)['"] is not defined/)?.[1];return `Python chưa biết ${name?`biến “${name}”`:'một tên trong chương trình'}. Hãy gán giá trị trước khi dùng, kiểm tra chữ hoa/thường; nếu đó là chữ thông thường thì đặt trong dấu nháy.`+position}
 if(/SyntaxError/.test(message))return 'Python chưa đọc được cách viết này. Kiểm tra dấu nháy, dấu ngoặc và dấu : ở cuối dòng điều kiện/vòng lặp.'+position
 if(/ZeroDivisionError/.test(finalLine))return 'Bạn đang chia cho 0. Kiểm tra mẫu số trước khi chia hoặc xử lý ZeroDivisionError nếu đề yêu cầu.'+position
 if(/EOFError/.test(finalLine))return 'Chưa có dòng dữ liệu nhập để đọc. Kiểm tra phần Dữ liệu nhập mô phỏng và số lần gọi input() trong bài.'+position
 if(/IndexError/.test(finalLine))return 'Chỉ số đang vượt quá độ dài của chuỗi/list. Chỉ số đầu tiên là 0; chỉ số cuối là len(dữ_liệu) - 1. Kiểm tra cả trường hợp rỗng.'+position
 if(/KeyError/.test(finalLine))return 'Dict chưa có khóa bạn đang đọc. Kiểm tra đúng tên khóa; dùng get(khóa, mặc_định) nếu đề cho phép thiếu khóa.'+position
 if(/ValueError/.test(finalLine))return 'Giá trị chưa phù hợp để chuyển đổi hoặc xử lý. Ví dụ int("abc") không tạo được số; remove(x) cũng lỗi nếu x không có trong list.'+position
 if(/TypeError/.test(finalLine))return 'Bạn đang kết hợp các kiểu dữ liệu chưa phù hợp, chẳng hạn số + chữ. Kiểm tra kiểu và chuyển đổi bằng int/float/str khi cần.'+position
 if(/AttributeError/.test(finalLine))return 'Giá trị này không có phương thức bạn vừa gọi. Kiểm tra nó là chuỗi, list, dict hay None; các hàm như list.sort() trả None.'+position
 if(/Không tải được|Kiểm tra kết nối|network|fetch/i.test(message))return 'Chưa tải được môi trường Python. Kiểm tra kết nối mạng rồi thử chạy lại.'
 return finalLine
}
