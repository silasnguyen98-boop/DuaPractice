import {ClipboardList} from 'lucide-react'
import type {SqlLesson} from './sqlLessons'
import {sqlBeginnerInstruction} from './sqlBeginnerHelp'
const introProblems:Record<string,string>={
 'sql-basic-intro-01':'Lấy toàn bộ các cột và toàn bộ các dòng từ bảng Customers. Kết quả phải giữ nguyên tên và thứ tự cột của bảng khách hàng.',
 'sql-basic-intro-02':'Tạo danh sách tên khách hàng từ Customers. Kết quả chỉ có một cột CustomerName và bao gồm tất cả khách hàng.',
 'sql-basic-intro-03':'Tạo danh sách khách hàng kèm thành phố. Từ Customers, trả về hai cột CustomerName rồi City, bao gồm tất cả khách hàng.',
 'sql-basic-intro-04':'Tạo danh sách tên sản phẩm. Từ Products, chỉ trả về cột ProductName, bao gồm tất cả sản phẩm.',
 'sql-basic-intro-05':'Tạo danh sách giá bán để bộ phận kinh doanh tra cứu. Từ Products, trả về ProductName rồi Price cho tất cả sản phẩm; giá được tính bằng VNĐ.',
 'sql-basic-intro-06':'Bộ phận kinh doanh cần mã và tên sản phẩm, nhưng câu SQL khởi đầu đang lấy nhầm danh mục. Sửa truy vấn để kết quả gồm ProductID rồi ProductName từ Products.',
 'sql-basic-intro-07':'Lấy danh sách thành phố của tất cả khách hàng trong Customers. Kết quả chỉ có cột City. Giữ nguyên các giá trị xuất hiện nhiều lần, không loại trùng.',
 'sql-basic-intro-08':'Từ Products, lập danh sách mã sản phẩm và giá bán. Kết quả gồm ProductID rồi Price cho tất cả sản phẩm, không lọc và không tính toán thêm.',
}
export default function SqlBeginnerProblem({lesson}:{lesson:SqlLesson}){
 return <section className="sql-problem-brief" aria-label="Đề bài SQL">
  <h2><ClipboardList size={19} aria-hidden="true"/>1. Đề bài và yêu cầu</h2>

  <div className="sql-problem-task"><h3>Yêu cầu</h3><p>{introProblems[lesson.id]??sqlBeginnerInstruction(lesson)}</p></div>
 </section>
}
