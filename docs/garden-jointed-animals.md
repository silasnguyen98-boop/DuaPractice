# Vật nuôi cute có khớp

Toàn bộ 9 loài dùng nét SVG bo tròn, màu pastel, mắt có điểm sáng và má hồng trong `src/GardenJointAnimal.tsx`. Gà/vịt có hai chân, bò/heo/cừu/mèo/thỏ có bốn chân; cá dùng thân và vây cùng phong cách. Không cắt hoặc ghép chân từ ảnh raster. Các màn hình cửa hàng, kho đồ, chi tiết và nông trại dùng chung `GardenAnimal`.

Thiết kế `cute-growth-v10` có thân, đầu, tai, đuôi và hoa văn riêng cho từng loài trong `src/GardenSpeciesParts.tsx`; bảng màu ba tuổi nằm trong `src/gardenAnimalAppearance.ts`. Mèo đúng màu tam thể, thỏ trắng, cừu mặt tối với lông xoăn, bò có mõm và mảng lông đặc trưng. Gà con có lông tơ vàng và chưa có mào/yếm; gà trưởng thành có mào đỏ và cánh lông. Vịt có mỏ dẹt, chân màng, đầu tròn nối với thân bầu; lông đổi từ vàng ở con non sang trắng khi trưởng thành. Bê chưa có sừng/bầu sữa; bò trưởng thành có các đặc điểm này. Cá vàng có đuôi xòe, Koi thân thuôn và đuôi chẻ.

Ba tuổi vẫn dùng ngưỡng tiến trình 0.5 và 1 như trước; dáng thân, chiều dài tai, màu lông/vây và đặc điểm trưởng thành đổi theo tuổi, kèm kích thước lớn dần. Không đổi thời gian nuôi, giá hoặc quyền bán. SVG căn về đáy (`xMidYMax`) để bàn chân chạm mặt đất ở mọi loài và tuổi, kể cả khi vùng hiển thị có tỉ lệ khác hình.

`src/gardenAnimalRig.ts` mô tả hông và hai đoạn chân có chiều dài cố định. `src/gardenAnimalMotion.ts` giải góc đùi/cẳng bằng động học ngược; bàn chân giữ ngang, hai cặp chân bước lệch pha. Pha chống chân bù chuyển động của thân theo cả hai trục. Chân chỉ lộ khoảng 10–15 đơn vị dưới bụng trong hệ tọa độ SVG 120 × 110: chân ngắn và mập, móng nhỏ bo góc. Các nét nối ở khớp cùng màu với chân, không vẽ vòng khớp. Hông dịch nhẹ bên trong thân để bù bước đi theo chiều dọc; khớp được thân che và chân không phải kéo dài. Bước chân ngắn, nhấc nhẹ thay vì gập gối cao. Nhân vật quay bằng đổi hướng ngang tức thời, không ép hoặc nghiêng ảnh. Đầu và đuôi có chuyển động nghỉ nhẹ.

`src/gardenHerdSpacing.ts` chọn vị trí bắt đầu cách nhau trên các đường đi toàn nông trại. Khi hai con gặp nhau, chúng dịch nhẹ sang hàng bên cạnh trong vùng cỏ hợp lệ; đường né vẫn kiểm tra nhà, luống, hồ và biên nông trại. Bong bóng thoại của người giữ vườn tạm ẩn khi có con vật đi ngang để không che hình hoặc chặn bấm. Vật nuôi được trỏ chuột/chọn bằng bàn phím đứng yên cả khi đàn né nhau. Tỉ lệ loài nằm trong `src/gardenAnimalProfiles.ts`; bò lớn hơn gà, vịt.

Giữ nguyên thao tác chọn vật nuôi, tiến trình lớn, mua/bán, chuyển trang luống, dừng khi mở hộp thoại, giảm chuyển động và tạm dừng riêng con đang được trỏ chuột hoặc chọn bằng bàn phím. Đây là thay đổi giao diện, không đổi dữ liệu vật nuôi của người dùng.

Bản v10 theo mẫu người dùng: đầu tròn, mắt hạt có điểm sáng, má hồng, miệng cười nhỏ, nét nâu ấm và thân mềm. Mèo có mảng cam/xám trên trán và lưng; cừu bông kem, mặt nâu; bò mõm hồng và sừng nhỏ; chim có cánh bo tròn, đuôi ngắn; cá thân bầu cùng nét viền và biểu cảm. Vẫn ghép trên hệ khớp cũ để giữ hoạt ảnh và điểm chạm đất.

### Dáng tròn và nhịp nhảy của thỏ

Thân các loài dùng đường cong kín thay cho bụng phẳng dài; mặt bò, heo, cừu và thỏ bo tròn hơn. Thỏ có hai khớp chân sau chạy đồng bộ, hai chân trước vẽ riêng ở tư thế co trên ngực. `gardenRabbitHop.ts` cung cấp cùng một chu kỳ lấy đà, bay và tiếp đất cho thân, chân sau và chân trước; số nhịp được làm tròn theo từng đoạn đường để không cắt ngang cú nhảy. Các loài đi bộ giữ nhịp chân luân phiên.
