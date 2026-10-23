# Bản đồ tri thức

`/world` là bản đồ toàn màn hình với thanh điều hướng riêng, không có header/footer thông thường. Phong cách nông trại chibi với đồng cỏ xanh nhạt, đường đất, nhà nhỏ bo tròn và biển gỗ màu kem. Công trình cùng cây/cỏ được vẽ SVG trực tiếp, không phụ thuộc ảnh terrain/atlas. Dứa ở trung tâm dùng lại ảnh nhân vật của Arena.

| Khu | Đường dẫn | Trạng thái |
| --- | --- | --- |
| Khu tự học | `/theory` | Mở thư viện Tự học hiện có |
| Vườn tri thức | `/garden` | Đang mở |
| Đấu trường tri thức | `/arena` | Theo quyền Arena hiện tại |
| Khu mua sắm | — | Đang cập nhật |
| Phòng Gym | `/practice` | Mở thư viện thực hành |

Desktop hiển thị bản đồ rộng; trên điện thoại, vuốt hoặc dùng thanh điểm đến để đưa khu cần đến vào giữa màn hình. Chuột kéo nền để di chuyển; nút định vị đưa về trung tâm. Điều hướng hỗ trợ bàn phím, mở link ở tab mới và reduced motion.

## Thêm khu

Thêm một mục vào `worldPlaces` trong `src/knowledgeWorldPlaces.ts`: id, tên, mô tả, icon, tọa độ phần trăm x/y và loại công trình. Có `href` cùng `section` thì khu mở; thiếu liên kết thì hiện “Đang cập nhật”. Đường nối, nhãn và thanh điểm đến sinh từ danh sách này. Có thể thêm kiểu SVG trong `WorldPlaceArt.tsx` nếu khu cần hình riêng.

Bản đồ làng dùng cỏ xanh tươi, mái nhà cam/xanh và hoa hồng/vàng tương phản rõ hơn. Thêm cư dân chibi có chuyển động nhẹ (tắt khi bật reduced motion), ghế và chậu hoa. Sảnh danh vọng nằm phía bắc trung tâm, nối đường làng và đi tới `/leaderboard`; định nghĩa chung trong `worldPlaces` tự tạo cả lối đi lẫn nút tìm địa điểm.

### Làng có chiều sâu

Các công trình chuyển sang góc nhìn nghiêng, có mặt trước/mặt bên, mái, bậc thềm và bóng đổ cùng hướng. Mỗi khu có sân trên nền cỏ, hàng rào và bụi hoa; đường đất hẹp uốn vào quảng trường tròn của Dứa. Bỏ cư dân minh họa rải rác. Bổ sung hồ, lớp cây phía xa và cây lớn tiền cảnh. Khung làng rộng tối đa 1560px để các khu không tản xa trên màn hình lớn; điện thoại vẫn kéo bản đồ và dùng nút tìm khu. Các đường dẫn và Sảnh danh vọng → BXH giữ nguyên.

### Màu tươi và sinh động

Làm sáng màu cỏ, mặt bên công trình, mái cam/xanh, hoa và hồ nước. Quảng trường có hai đèn vàng và quầng sáng cục bộ sau Dứa, giữ các lớp sân/nhà/cây tạo chiều sâu. Thêm mây trôi, bướm bay/vỗ cánh, cây nghiêng nhẹ, gợn nước và nhịp thở Dứa. Mọi lớp trang trí không chặn bấm/kéo bản đồ; `prefers-reduced-motion` tắt toàn bộ chuyển động, vẫn giữ ánh sáng tĩnh.

### Biển tên trong cảnh

Thay thẻ nhãn UI bằng biển gỗ có cọc, viền/vân gỗ và đinh cùng nét vẽ công trình. Biển chỉ giữ tên khu, bỏ icon/mũi tên và mô tả thường trực. Mô tả xuất hiện khi hover hoặc focus (kể cả dùng nút tìm khu trên điện thoại). Khu mua sắm vẫn có biển nhỏ “Đang cập nhật” và không vào được. Biển trung tâm “Làng tri thức” dùng chung `WorldWoodSign`, bỏ nhãn phụ riêng. Giữ tên truy cập, vùng bấm và các đường dẫn hiện có.

### Tượng vàng và nhịp sống làng

Trung tâm thay nhân vật sống bằng ảnh trong suốt `dua-gold-statue-v1.png`: tượng Dứa vàng cùng bệ hai tầng, giữ dáng và nhận diện Dứa. Tượng đứng yên; chỉ có điểm sáng nhẹ trên vàng. Thêm vịt bơi trong hồ, đàn chim, cối xay gió nhỏ cạnh vườn, cờ bay và khói bếp. Các phần nền vẫn không nhận pointer để giữ bấm/kéo bản đồ. Tất cả chuyển động mới tắt theo `prefers-reduced-motion`.

### Co giãn khi thu nhỏ trình duyệt

Tách khung hiển thị `knowledge-world-stage` khỏi tọa độ nội bộ của bản đồ. Dùng ResizeObserver tính tỷ lệ phóng đồng đều khi vùng hiển thị lớn hơn bố cục làng, thay vì giữ khung tối đa 1560×1060 nằm nhỏ giữa màn hình. Khung ngoài có kích thước theo tỷ lệ để cuộn và focus địa điểm đúng. Thiết bị nhỏ giữ kích thước làng tối thiểu và kéo để khám phá. Thay đổi kích thước/zoom đặt lại tâm làng. Kiểm thử viewport 3840×2160, 5120×2880, đổi về 1440×1000 và điện thoại.
