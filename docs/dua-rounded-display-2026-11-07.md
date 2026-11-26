# Hiển thị DUA số nguyên

Định dạng DUA đầy đủ và rút gọn làm tròn tới số nguyên gần nhất, ví dụ 50,5 → 51. Dấu chấm phân cách hàng nghìn giữ nguyên. Nhãn DUA lẻ đã lưu trong sổ tay vườn và quà điểm danh cũng làm tròn khi hiển thị. Không sửa số dư, giá, khoản thưởng hoặc sổ giao dịch trong SQLite; phần lẻ vẫn được cộng dồn chính xác.

Kiểm thử formatter, nhãn cũ, round-trip dữ liệu, migration và rollback: 3 tests đạt. Build frontend đạt.
