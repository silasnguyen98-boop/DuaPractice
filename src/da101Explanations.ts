// Additional reasoning belongs to the case, rather than separate mini lessons.
const explanations: string[][] = [
 [
 'Vì sao Dừa chưa hỏi ngay về công cụ? Câu sếp cần trả lời là có nên chi thêm tiền quảng cáo. Bảng doanh thu giúp xác định nơi cần tìm hiểu, nhưng chưa đo được lợi ích của việc chi thêm. Nếu bắt đầu bằng một dashboard gồm hàng chục biểu đồ, người đọc vẫn có thể không biết nên làm gì với ngân sách.',
 'Phép tách theo kênh có ích vì doanh thu Web và App trong ví dụ không chồng lên nhau: 100 + 50 = 150 triệu ở kỳ trước, 60 + 50 = 110 triệu ở kỳ này. Chênh lệch từng phần cộng lại đúng chênh lệch tổng. Nếu cùng một đơn bị tính ở cả hai kênh, kết quả này không còn đáng tin; Dừa cần xác nhận cách gán kênh trước khi dùng nó để phân công điều tra.',
 'Sau bảng này, Dừa có thể nói: “Em đề nghị nhóm website kiểm tra trước, vì 40 triệu giảm đang nằm ở kênh đó.” Dừa chưa thể nói: “Website hỏng làm mất 40 triệu.” Nhóm khách thay đổi, hàng hết hoặc dữ liệu chưa cập nhật cũng có thể tạo ra dấu hiệu tương tự. Giá trị của bước phân tích đầu tiên là thu hẹp phạm vi và nêu đúng câu hỏi tiếp theo, chưa phải tìm được lời giải cuối cùng.'
 ],
 [
 'Một yêu cầu gấp luôn có sự đánh đổi giữa độ đầy đủ và thời gian. Đến 16 giờ, Dừa có thể đủ bằng chứng để nói doanh thu giảm tập trung ở website nhưng chưa đủ để xác nhận nguyên nhân. Thống nhất đầu ra này từ đầu giúp sếp dùng được kết quả, thay vì chờ một bản phân tích “hoàn hảo” không có ngày hoàn thành.',
 'Đối chiếu không chỉ là nhìn xem bảng có ô trống không. Dừa so tổng doanh thu với nguồn bán hàng đã được thống nhất, kiểm tra thời điểm cập nhật và thử tra một vài mã đơn. Nếu tổng không khớp, cần biết khác do loại đơn, kỳ ghi nhận hay thiếu dữ liệu. Chưa giải thích được chênh lệch thì phải ghi giới hạn đó trong báo cáo.',
 'Khi bàn giao, Dừa gửi kèm câu hỏi cụ thể cho nhóm website: số đơn giảm ở thiết bị nào, bước nào khách dừng nhiều hơn và hệ thống có lỗi trong khoảng thời gian đó không? Nhóm kỹ thuật trả lại bằng chứng về lỗi, còn Dừa kiểm tra mức ảnh hưởng trong dữ liệu. Đây là vòng phối hợp giữa người hiểu số liệu và người hiểu hệ thống, không phải chuyển file rồi coi như xong việc.'
 ],
 [
 'Điểm khác nhau giữa các vai trò nằm ở vấn đề họ chịu trách nhiệm giải quyết. “Báo cáo chưa có đơn của hôm nay” là vấn đề về dòng dữ liệu; “đã có đủ đơn nhưng chưa biết vì sao giảm” là vấn đề phân tích. Một người có thể làm cả hai, nhưng vẫn cần phân biệt để không cố giải thích biến động từ một nguồn đang thiếu.',
 'Chẳng hạn kỹ sư dữ liệu xác nhận hệ thống chỉ đồng bộ đến 10 giờ. Dừa cần ghi rõ báo cáo là số tạm tính đến 10 giờ, không so với cả ngày hôm qua. Sau khi dữ liệu đủ, người phân tích mới so các nhóm và bàn với người phụ trách nghiệp vụ về cách vận hành thực tế. Mỗi lần bàn giao cần có phạm vi, thời điểm cập nhật và người xác nhận.',
 'Còn dự đoán thì sao? Nếu sếp chỉ cần biết tuần này giảm ở đâu, xây một mô hình dự báo có thể chưa giúp ra quyết định nhanh hơn. Khi doanh nghiệp thực sự cần dự trù tồn kho cho tháng tới, mô hình mới có đầu ra để đánh giá: dự báo sai bao nhiêu và sai lệch đó ảnh hưởng nhập hàng thế nào. Người mới nên đọc JD theo nhiệm vụ như vậy, thay vì xem mọi chức danh có chữ data là cùng một nghề.'
 ],
 [
 'Hai câu “bán nhiều tiền hơn” và “bán tốt hơn mỗi ngày” không cùng nghĩa. Bảng cho thấy kỳ sau thu nhiều hơn 20 triệu, nhưng cũng mở bán thêm 10 ngày. Nếu dùng riêng mức tăng 20% để thưởng chiến dịch, Dừa sẽ vô tình tính cả lợi thế do thời gian bán dài hơn vào hiệu quả chiến dịch.',
 'Chia doanh thu cho số ngày làm rõ phần bị che: 100 ÷ 20 = 5 triệu/ngày, còn 120 ÷ 30 = 4 triệu/ngày. Tuy vậy, trung bình theo ngày cũng có giới hạn. Ví dụ một kỳ chứa nhiều ngày cuối tuần bán mạnh hơn, hoặc có ngày đóng cửa, thì hai mức trung bình vẫn chưa so đúng điều kiện hoạt động. Bước tiếp theo là so các ngày tương đương và kiểm tra lịch bán.',
 'Một báo cáo chính xác có thể viết: “Tổng doanh thu tăng 20%, trong khi doanh thu trung bình ngày giảm 20%; hai kỳ có độ dài khác nhau.” Cách nói này giữ cả hai sự thật. Nó chưa cho phép kết luận chiến dịch thất bại, vì còn chưa biết giá, lượng khách và cơ cấu ngày thay đổi ra sao. Sếp có cơ sở để hỏi tiếp, thay vì được nhận một con số tăng đẹp nhưng thiếu bối cảnh.'
 ],
 [
 'Định nghĩa nhóm khách quyết định cả dữ liệu cần lấy lẫn thời điểm có thể kết luận. “Khách cũ” có thể là người từng mua bất kỳ lúc nào, hoặc người mua lần đầu trong một tháng cụ thể. Nếu mục tiêu là đánh giá chăm sóc sau lần mua đầu, nhóm thứ hai phù hợp hơn vì mọi người có cùng điểm bắt đầu để theo dõi.',
 'Giả sử có 100 khách mua lần đầu trong tháng 6 và 20 người mua thêm trong 30 ngày sau lần đầu: tỷ lệ mua lại là 20 ÷ 100 = 20%. Một người trong nhóm đó mua thêm ba lần vẫn chỉ đóng góp một khách mua lại. Nếu đếm số đơn thay số người, kết quả sẽ trả lời câu hỏi khác và thường cao hơn tỷ lệ khách quay lại thực tế.',
 'Cũng chưa nên gọi 80 người còn lại là “khách không hài lòng”. Họ có thể chưa cần mua thêm, sản phẩm dùng lâu hoặc mua qua kênh chưa nối được dữ liệu. Dừa đề nghị xem nhóm hàng và phản hồi khách trước khi thiết kế cuộc gọi. Phân tích tốt không chỉ cho ra tỷ lệ; nó ngăn một nhãn đánh giá quá mạnh bị gắn lên một con số chưa đủ giải thích.'
 ],
 [
 'Tỷ lệ mua chỉ có ý nghĩa khi tử số và mẫu số thuộc cùng phạm vi. Trong case này, lượt truy cập và đơn đều của cùng kênh, cùng 30 ngày, mỗi lượt có tối đa một đơn. Nếu lấy đơn trên App chia cho lượt trên Web, phép chia vẫn ra một tỷ lệ nhưng không còn đo quá trình mua của nhóm nào cả.',
 'Đừng hiểu App đạt 10% nghĩa là đổi mọi khách từ Web sang App sẽ làm số đơn tăng gấp đôi. Người chủ động cài App có thể đã quen thương hiệu và có nhu cầu mua cao hơn. Khác biệt giữa hai nhóm khách là một lời giải thích cần kiểm tra, bên cạnh khác biệt của giao diện hoặc trải nghiệm mua.',
 'Để chia ngân sách, sếp còn cần biết bỏ bao nhiêu tiền để có thêm một đơn và đơn đó mang lại bao nhiêu lợi nhuận sau các chi phí liên quan. Một kênh tạo đơn 400.000 đồng nhưng tốn nhiều ưu đãi có thể kém lợi hơn đơn 200.000 đồng. Doanh thu giúp mô tả quy mô; quyết định ngân sách cần đặt doanh thu cạnh chi phí và khả năng tạo thêm kết quả khi tăng chi.'
 ],
 [
 'Phân rã doanh thu thành lượt truy cập × số đơn trên mỗi lượt × tiền trung bình mỗi đơn là một cách kiểm tra số học. Với Web, 10.000 × 5% × 200.000 = 100 triệu; thay 5% bằng 3% cho kết quả 60 triệu. Trong bảng này, thay đổi tỷ lệ mua đủ giải thích chênh lệch 40 triệu về mặt phép tính. Nó chưa giải thích tại sao tỷ lệ đó giảm.',
 'Dừa cần đặt các giả thuyết cạnh nhau để tìm dữ liệu phân biệt chúng. Nếu thiếu hàng, số đơn giảm có thể tập trung ở sản phẩm hết tồn. Nếu lỗi thanh toán, nhật ký lỗi và việc thử lại quá trình mua có thể cung cấp bằng chứng. Nếu thay nguồn quảng cáo, cơ cấu khách mới có thể khác dù tổng lượt truy cập vẫn bằng nhau. Mỗi khả năng dẫn tới một phép kiểm tra khác, không thể thay bằng một biểu đồ tổng.',
 'Ngay cả khi tái hiện được lỗi, còn phải xác định lỗi xảy ra từ lúc nào và ảnh hưởng nhóm khách nào. Không nên quy toàn bộ đơn giảm cho lỗi chỉ vì nó có thật. Một đề xuất có trách nhiệm sẽ tách hai việc: xử lý lỗi đã xác nhận và tiếp tục đo phần doanh thu chưa giải thích được.'
 ],
 [
 'Mã khách là cách giữ danh tính ổn định khi tên không đủ phân biệt. Trong bảng, O01 và O02 thuộc K01 nên tổng của khách này là 500.000 đồng; O03 thuộc K02 nên người còn lại có 150.000 đồng. Nếu gộp theo tên Mai, ta không chỉ tính sai số khách mà còn có thể gửi ưu đãi dựa trên lịch sử mua của nhầm người.',
 'Khi nối bảng, điều cần kiểm tra là một dòng ở bảng bên trái có thể khớp bao nhiêu dòng bên phải. Ba đơn nối sang bảng có đúng một dòng cho mỗi mã khách sẽ vẫn cho ba dòng. Nếu K01 xuất hiện hai lần trong bảng khách, hai đơn của K01 có thể thành bốn dòng sau nối, làm tiền bị nhân lên. Kiểm tra số dòng và tổng tiền trước, sau khi nối giúp phát hiện kiểu lỗi này.',
 'Nếu một đơn có mã khách không tìm thấy trong bảng khách, Dừa không tự bỏ đơn đó khỏi doanh thu. Có thể bảng khách cập nhật chậm hoặc đơn cho phép mua không đăng ký. Cần giữ được giao dịch và đánh dấu thông tin khách còn thiếu, rồi hỏi người quản lý nguồn về cách xử lý. Một phép nối chạy được chưa chắc đã là một phép nối đúng nghiệp vụ.'
 ],
 [
 'Có hai cách tổng hợp hợp lệ trong ví dụ: cộng tiền của từng dòng sản phẩm, hoặc giữ một bản tổng tiền cho mỗi mã đơn. Cách chọn phụ thuộc câu hỏi. Muốn biết áo bán bao nhiêu tiền thì cần cấp sản phẩm; muốn biết có bao nhiêu đơn thì phải nhận diện mã đơn duy nhất. Một bảng không mặc nhiên có một cách cộng phù hợp cho mọi chỉ số.',
 'Trong dữ liệu thật, tiền sản phẩm cộng lại có thể chưa bằng tiền khách trả vì còn giảm giá cấp đơn, phí giao hàng hoặc hoàn tiền. Nếu mục tiêu là doanh thu sau giảm giá, Dừa cần thống nhất khoản giảm được ghi ở đâu và phân bổ thế nào trước khi so các nhóm sản phẩm. Không nên ép hai tổng phải khớp bằng cách xóa những dòng có vẻ khác thường.',
 'Cũng không thể chữa cộng trùng bằng cách giữ mỗi số tiền một lần. Hai đơn O01 và O02 đều có thể trị giá 300.000 đồng nhưng vẫn là hai giao dịch riêng. Cần dùng mã đơn để xác định đối tượng, rồi kiểm tra những bản ghi cùng mã có nhất quán không. Hiểu cấp độ của một dòng là nền tảng để biết khi nào được cộng, khi nào phải đếm khác nhau và khi nào cần tổng hợp lại bảng.'
 ],
 [
 'Một ô trống có nhiều nghĩa: chưa ghi nhận, không áp dụng hoặc hệ thống bị lỗi. Trong case này, O03 chưa có trạng thái nên ta chưa biết có được tính vào doanh thu đã thanh toán không. Gán nó thành 0 sẽ biến “chưa biết” thành “biết là không có”, khiến báo cáo trông chắc chắn hơn dữ liệu thực tế.',
 'Dừa nên giữ file gốc, tạo bản xử lý có ghi rõ quy tắc và đối chiếu O01 với nguồn giao dịch. Nếu hai dòng là cùng một lần thanh toán được xuất lặp thì giữ một; nếu là các phiên bản cập nhật trạng thái thì cần chọn đúng bản mới nhất theo quy tắc của hệ thống. Chỉ nhìn mã giống nhau chưa đủ để quyết định xóa khi chưa hiểu cách nguồn tạo dữ liệu.',
 'Kết quả có thể được báo theo hai lớp: phần xác nhận là 200.000 đồng, còn một đơn 150.000 đồng chưa đủ thông tin. Điều này hữu ích hơn một tổng duy nhất vì sếp biết phần nào có thể dùng ngay và phần nào đang chờ xác minh. Khi trạng thái O03 được bổ sung, Dừa cập nhật cùng báo cáo và lưu thời điểm để tránh hai nhóm dùng hai phiên bản số liệu khác nhau.'
 ],
 [
 'Quy trình không phải một danh sách phải đi hết đúng thứ tự trong mọi lần. Dừa có thể đang tách doanh thu theo kênh thì phát hiện mã đơn bị lặp; lúc đó cần quay lại chuẩn bị dữ liệu. Nếu cố đi tiếp vì “đã đến bước phân tích”, các bước sau sẽ chỉ diễn giải một con số sai chính xác hơn.',
 'Để biết khi nào chuyển bước, mỗi chặng cần một điều kiện tối thiểu. Trước khi so sánh, cần rõ phạm vi và dữ liệu đủ ngày. Trước khi đề xuất hành động, cần chỉ ra bằng chứng liên quan đến quyết định. Trước khi đánh giá sau thay đổi, cần giữ lại cách đo ban đầu và ghi những thay đổi khác có thể ảnh hưởng kết quả.',
 'Một đầu ra vừa đủ của case này gồm bảng so hai kỳ, phần Web đóng góp vào mức giảm, điều còn chưa biết và kế hoạch kiểm tra có người phụ trách. Nó có thể nằm trong một trang báo cáo. Độ chuyên nghiệp đến từ khả năng kiểm tra và sử dụng được kết quả, không phải số công cụ hay số biểu đồ đã dùng.'
 ],
 [
 'Trung bình 2,14 triệu không sai về công thức; nó chỉ dễ bị diễn giải sai thành “một đơn thường khoảng hai triệu”. Bốn đơn nhỏ cho thấy trải nghiệm thường gặp khác hẳn con số trung bình. Trung vị 200 nghìn giúp mô tả vị trí giữa, còn tổng 10,7 triệu vẫn cần để đối chiếu doanh thu. Mỗi số tóm tắt phục vụ một câu hỏi.',
 'Nếu sếp dùng trung bình để đặt ngưỡng freeship ở hai triệu, quyết định có thể dựa quá nhiều vào một đơn mua sỉ hiếm gặp. Dừa có thể đề nghị xem riêng khách mua lẻ và mua sỉ, cùng phân bố giá trị đơn của từng nhóm. Tuy nhiên, chỉ năm đơn là mẫu nhỏ; chưa đủ để ấn định chính sách áp dụng cho toàn bộ cửa hàng.',
 'Khi kiểm tra O05, cần tra hóa đơn và đơn vị tiền. Nếu đây là đơn hợp lệ, giữ nó trong tổng và giải thích ảnh hưởng; nếu nhập nhầm 10.000 thay vì 100 nghìn thì sửa theo bằng chứng từ nguồn, có lưu vết. Không xóa số lớn chỉ để biểu đồ đẹp hơn hoặc để trung bình gần với điều mình mong đợi.'
 ],
 [
 'Một phát hiện có ích cần trả lời câu “vậy ưu tiên của mình thay đổi thế nào?”. So với câu doanh thu giảm 40 triệu, việc chỉ ra Web hụt đơn trong khi lượt vào giữ nguyên giúp loại bớt lý do để lập tức mua thêm lượt truy cập. Nó hướng cuộc trao đổi sang quá trình mua, dù chưa xác định được lỗi cụ thể.',
 'Dừa vẫn phải giữ giới hạn của phát hiện: tổng lượt truy cập không đổi không có nghĩa chất lượng khách không đổi. Có thể khách từ quảng cáo mới thay thế khách quen với cùng số lượng. Do đó việc kiểm tra cần bao gồm cơ cấu nguồn khách, bên cạnh hành vi ở các bước mua và sự cố hệ thống.',
 'Đề xuất sau cùng cần tạo được công việc có thể hoàn thành: nhóm website kiểm tra một danh sách bước, nhóm quảng cáo cung cấp lịch thay đổi và Dừa so số liệu theo nguồn, thiết bị. Hẹn ngày cập nhật giúp sếp biết khi nào có bằng chứng mới để quyết định ngân sách. “Cần tối ưu” không tạo được sự phối hợp rõ ràng như vậy.'
 ],
 [
 'Người nhận báo cáo không cần thấy cùng một lượng chi tiết. Sếp có thể cần chốt việc ưu tiên trong ba phút, còn kỹ thuật cần thời điểm, trình duyệt và mẫu lỗi để tái hiện. Dừa giữ kết luận và số liệu nhất quán, nhưng đưa chi tiết phục vụ công việc của từng người ra trước. Đây là thay đổi cách trình bày, không phải thay đổi sự thật theo người nghe.',
 'Một đoạn báo cáo đủ dùng là: “Doanh thu hai kỳ 30 ngày giảm từ 150 xuống 110 triệu. Mức giảm tập trung ở website; lượt truy cập không đổi nhưng tỷ lệ mua từ 5% còn 3%. Đề nghị nhóm website kiểm tra quá trình mua trong hai ngày trước khi tăng quảng cáo; chưa xác nhận nguyên nhân.” Người đọc biết mức ảnh hưởng, bằng chứng, việc tiếp theo và giới hạn chỉ trong một đoạn.',
 'Bên dưới đoạn đó, bảng cần ghi đơn vị tiền, phạm vi đơn được tính và nguồn cập nhật. Nếu dùng cột so sánh doanh thu, trục bắt đầu từ 0 để người xem không cảm nhận mức giảm lớn hơn thực tế. Khi sếp hỏi “sửa xong có lấy lại 40 triệu không?”, Dừa cần trả lời bằng điều kiện và kịch bản, không biến phép tính giả định thành lời hứa.'
 ],
 [
 'Một chỉ số nên gắn với việc người nhận có thể tác động. Nhóm kho không trực tiếp quyết định bao nhiêu khách truy cập website, nhưng có thể giảm tình trạng hết hàng. Theo dõi ngày hết hàng theo sản phẩm giúp nhóm đó quyết định ưu tiên nhập gì; doanh thu tổng một mình không chỉ ra hành động này.',
 'Định nghĩa có thể làm thay đổi kết quả đáng kể. Với giao hàng, nếu mẫu số chỉ gồm đơn đã giao xong thì đơn đang trễ nhưng chưa giao có thể biến mất khỏi tỷ lệ. Dừa cần hỏi mục tiêu là đánh giá những đơn đã hoàn tất hay toàn bộ đơn đến hạn, rồi chọn cách tính phù hợp và dùng nhất quán qua các kỳ.',
 'Cũng cần xem điều gì xảy ra khi mọi người cố cải thiện chỉ số. Nếu chỉ thưởng theo tốc độ đóng yêu cầu, nhóm hỗ trợ có thể đóng nhanh nhưng khách phải liên hệ lại. Kết hợp thời gian xử lý với tỷ lệ liên hệ lại và chất lượng giải quyết giúp sếp nhận ra việc cải thiện có mang lợi ích thật hay chỉ làm một con số đẹp hơn.'
 ],
 [
 'Đầu tiên cần phân biệt ba tầng kết luận. Tầng số học: 200 đơn giảm với tiền mỗi đơn 200.000 đồng tương ứng 40 triệu hụt. Tầng khoanh vùng: mức hụt nằm ở Web, nơi tỷ lệ mua từ 5% xuống 3%. Tầng nguyên nhân: vì sao khách ít hoàn tất mua hơn. Bảng hiện tại hỗ trợ hai tầng đầu, còn tầng cuối cần bằng chứng bổ sung.',
 'Giả sử kỹ thuật tái hiện được lỗi xác nhận trên một trình duyệt. Dừa sẽ hỏi lỗi bắt đầu khi nào, bao nhiêu lượt mua đi qua trình duyệt đó và thanh toán đã thành công nhưng bị ghi thiếu hay thực sự thất bại. Hai khả năng cuối dẫn đến hai cách xử lý khác nhau: sửa ghi nhận dữ liệu hoặc khôi phục khả năng mua. Đếm thiếu doanh thu không giống doanh nghiệp thực sự mất doanh thu.',
 'Sau khi sửa, nếu tỷ lệ mua tăng trở lại, cần so những nhóm đủ tương đồng và ghi các thay đổi quảng cáo, tồn kho, ngày bán. Mức tăng xảy ra sau sửa là một dấu hiệu, chưa tách riêng được tác động của việc sửa khỏi các thay đổi khác. Dừa có thể báo phần đã quan sát và giới hạn của so sánh, rồi đề nghị cách kiểm chứng phù hợp hơn nếu quyết định mở rộng đòi hỏi độ chắc chắn cao.'
 ]
]
export const da101Explanations:Record<string,string[]> = Object.fromEntries(explanations.map((paragraphs,i)=>[`da101-${String(i+1).padStart(2,'0')}`,paragraphs]))
