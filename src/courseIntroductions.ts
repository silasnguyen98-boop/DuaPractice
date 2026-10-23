export type CourseIntroduction = {title:string;paragraphs:string[]}
export const courseIntroductions:Record<string,CourseIntroduction> = {
 'theory/da101':{title:'Trước khi chọn công cụ, mình cùng hiểu công việc',paragraphs:[
 'Có thể bạn đến đây sau khi đọc một JD có cả SQL, Python, Power BI và rất nhiều yêu cầu khác. Nhìn danh sách ấy, việc bắt đầu học data dễ trở thành một cuộc chạy theo công cụ. Mình muốn dành lớp nhập môn này cho một câu hỏi chậm hơn một chút: người phân tích thực sự đang giúp ai, và giúp họ làm việc gì?',
 'Một bảng doanh thu giảm không tự nói mình nên tăng quảng cáo hay sửa quy trình mua hàng. Giữa con số và quyết định còn có những việc rất đời thường: hỏi lại yêu cầu, kiểm tra dữ liệu đã đủ chưa, trao đổi với đồng nghiệp và thừa nhận phần mình chưa biết. Những việc đó cũng là phân tích, dù chưa viết một dòng code.',
 'Trong lớp, Dưa và Dừa sẽ gặp những tình huống như vậy. Mỗi case là một cách làm rõ kiến thức, rồi mình đặt thêm tình huống đối chiếu để thấy đổi điều kiện thì cách xử lý có thể đổi. Bạn không cần học thuộc lời đáp của Dừa; điều đáng giữ lại là vì sao bạn ấy hỏi câu đó và cần bằng chứng gì trước khi kết luận.',
 'Nếu còn lạ với các thuật ngữ, bạn cứ đọc từng bài theo thứ tự. Hãy thử kể lại bằng lời của mình: đang có vấn đề gì, dữ liệu cho biết tới đâu và bước tiếp theo là gì. Sau lớp này, bạn có thể chưa làm được mọi báo cáo, nhưng sẽ có một cách nhìn rõ hơn để chọn điều cần học tiếp.'
 ]},
 'theory/data-driven':{title:'Để “dựa trên dữ liệu” có nghĩa trong công việc',paragraphs:[
 'Data-driven xuất hiện trong rất nhiều JD. Nghe thì quen, nhưng khi sếp hỏi “tháng này bán kém, làm gì bây giờ?”, biết nói mình có tư duy dữ liệu chưa giúp trả lời ngay được. Mình muốn bắt đầu lớp này từ khoảng cách giữa một cụm từ trên CV và cách xử lý một yêu cầu thật.',
 'Dựa trên dữ liệu không có nghĩa mọi việc đều phải chờ một bảng đầy đủ tuyệt đối. Nó là thói quen hỏi rõ mục tiêu, kiểm tra bằng chứng và biết mình đang chắc đến đâu. Đôi khi điều hữu ích nhất chưa phải một kết luận, mà là phát hiện hai nhóm đang dùng hai cách tính khác nhau.',
 'Dưa sẽ có những yêu cầu khá quen, đôi lúc hơi sốt ruột; Dừa phải tìm cách trả lời dễ hiểu mà vẫn giữ đúng điều số liệu cho phép. Đi cùng các bạn ấy, mình sẽ đọc chỉ số, so sánh, phân biệt quan sát với nguyên nhân và xem một đề xuất cần những điều kiện nào.',
 'Bạn có thể liên hệ từng bài với một báo cáo từng gặp ở chỗ làm. Nếu chỉ nhớ một câu hỏi, hãy giữ câu “mình cần biết thêm gì trước khi quyết định?”. Không cần biến mọi cuộc trao đổi thành bài phân tích dài; mình chỉ muốn mỗi quyết định có cơ sở rõ hơn một chút.'
 ]},
 'theory/growth-analytics':{title:'Hiểu người dùng để biết nên cải thiện điều gì',paragraphs:[
 'Website có thêm người truy cập nhưng đơn hàng vẫn như cũ. Ứng dụng có nhiều tài khoản mới, nhưng ít người quay lại. Đây là những tình huống mình sẽ cùng bạn tìm hiểu trong lớp Growth Analytics, tức phân tích dữ liệu tăng trưởng.',
 'Bạn sẽ lần theo từng bước của người dùng: họ đến từ đâu, có bắt đầu sử dụng không, có quay lại và mua hàng không. Mỗi bước giúp mình trả lời một câu hỏi, thay vì chỉ nhìn xem con số tổng tăng hay giảm.',
 'Lớp học đi từ các khái niệm cơ bản đến cách đọc bảng số liệu, tính tỷ lệ và tìm việc cần kiểm tra tiếp. Những thuật ngữ tiếng Anh sẽ được giải thích cùng ví dụ. Bạn không cần biết lập trình để theo học.',
 'Các tình huống đều dùng dữ liệu giả lập. Mình sẽ cùng tính và giải thích từng bước, nhưng không coi một tỷ lệ là mức chuẩn cho mọi doanh nghiệp. Sau mỗi bài, điều bạn cần mang theo là cách đọc đúng con số và biết cần hỏi thêm gì trước khi quyết định.'
 ]},
 'theory/data-mindset':{title:'Chậm lại một nhịp trước một kết luận rất nhanh',paragraphs:[
 'Có những nhận định nghe hợp lý đến mức mình gần như không muốn hỏi thêm. Chiến dịch vừa chạy thì doanh thu tăng; một nhóm có tỷ lệ thấp hơn nên có vẻ làm chưa tốt. Chính ở những lúc câu chuyện có vẻ quá rõ ấy, tư duy phân tích lại đáng được dùng nhất.',
 'Lớp này không yêu cầu bạn tranh luận với mọi con số. Mình muốn tập một thói quen nhẹ hơn: tách điều đã thấy khỏi điều đang suy ra, nhìn lại mẫu số và thử nghĩ xem còn cách giải thích nào khác. Hỏi kỹ để hiểu đúng không có nghĩa là phủ nhận kinh nghiệm của người làm nghiệp vụ.',
 'Mỗi tình huống sẽ có những điều đủ để nói và những điều chưa đủ để khẳng định. Bạn có thể dừng lại trước phần giải thích, tự viết một nhận định ngắn, rồi xem điều kiện nào khiến mình muốn sửa nó. Đổi ý khi có bằng chứng mới là một phần của việc học này.',
 'Không cần ghi nhớ mọi tên gọi về thiên lệch ngay từ đầu. Nếu sau lớp bạn biết nói rõ “đây là quan sát, đây là giả thuyết, đây là điều cần kiểm tra”, những cuộc trao đổi về dữ liệu đã có thể dễ hiểu và có ích hơn nhiều.'
 ]},
 'theory/statistics':{title:'Làm quen với sự không chắc chắn của những con số',paragraphs:[
 'Thống kê đôi khi xuất hiện trước mắt mình như một trang đầy ký hiệu. Nhưng nhu cầu dùng nó lại rất gần: một mức tăng là tín hiệu đáng chú ý hay chỉ là dao động, một nhóm nhỏ có đại diện được cho nhiều người hơn không, và mình nên tin kết quả tới đâu?',
 'Mình muốn bạn bước vào lớp từ những câu hỏi ấy trước khi vội nhớ công thức. Trung bình, độ phân tán hay xác suất đều là những cách mô tả điều dữ liệu đang cho thấy và phần chưa chắc chắn. Biết tính một giá trị mới là một phần; biết giả định nào đứng sau nó cũng quan trọng không kém.',
 'Bạn có thể đọc ví dụ bằng lời, nhìn bảng và hình trước, rồi quay lại cách tính. Khi gặp một khái niệm khó, thử hỏi nó giúp giải quyết sự nhầm lẫn nào. Không phải mọi khác biệt quan sát được đều là bằng chứng đủ mạnh, và một kết quả thống kê cũng cần bối cảnh để sử dụng.',
 'Lớp này không đòi bạn trở thành người tính nhanh. Mình mong bạn dần thoải mái hơn với câu “chưa đủ dữ liệu để biết chắc”, đồng thời biết cần kiểm tra thêm điều gì. Đó là một năng lực rất thực tế khi phải giải thích kết quả cho người khác.'
 ]},
 'theory/google-sheets':{title:'Từ một file bảng tính đến một công việc dễ kiểm tra hơn',paragraphs:[
 'Có thể bạn đã dùng bảng tính mỗi ngày nhưng vẫn ngại một file nhiều tab, công thức kéo dài hoặc một con số không biết bắt đầu từ đâu. Mình muốn lớp này bắt đầu ở đúng chỗ đó: không phải học thật nhiều hàm, mà làm sao hiểu và kiểm tra được bảng mình đang dùng.',
 'Một công thức đúng trong một ô chưa bảo đảm cả báo cáo đúng. Còn có ô trống, dữ liệu nhập khác kiểu, dòng bị lặp và phạm vi tham chiếu đổi khi kéo công thức. Những việc nhỏ này thường quyết định bảng có dùng ổn sau khi thêm dữ liệu hay không.',
 'Mình sẽ đi từ thao tác và cách tính quen thuộc đến việc tổ chức, làm sạch, tổng hợp và trình bày dữ liệu. Bạn nên thử với một bảng nhỏ, đoán kết quả trước rồi mới nhập công thức. Khi kết quả khác dự đoán, đó là lúc đáng kiểm tra từng đầu vào thay vì thay hàm liên tục.',
 'Bạn không cần nhớ hết mọi cú pháp để làm việc tốt với Sheets. Biết câu hỏi mình cần trả lời, biết dữ liệu nằm ở đâu và biết kiểm tra lại kết quả sẽ giúp bạn tự tra cứu phần còn lại dễ hơn. Một file rõ ràng để đồng nghiệp tiếp tục dùng cũng là một kết quả rất đáng giá.'
 ]},
 'theory/sql':{title:'Viết câu hỏi đủ rõ để dữ liệu trả lời',paragraphs:[
 'Những câu SQL đầu tiên thường khá ngắn. Khó hơn là lúc dữ liệu trả về rất nhiều dòng mà mình chưa biết chúng có đúng với câu hỏi hay không. Mình muốn bạn học SQL như cách đặt câu hỏi với một bộ dữ liệu, chứ không chỉ ghép các từ khóa để câu lệnh chạy được.',
 'Trước mỗi truy vấn, hãy thử nói bằng lời mình cần lấy đối tượng nào, giữ điều kiện gì và kết quả nên có một dòng cho mỗi thứ gì. Một câu hỏi rõ sẽ dẫn mình tới cột cần chọn, dòng cần lọc và cách tổng hợp. Nhiều lỗi truy vấn bắt đầu từ việc chưa chốt những điều đó.',
 'Trong lớp, mình sẽ đi từng bước qua việc đọc bảng, tính chỉ số và kết hợp dữ liệu. Với JOIN, hãy đặc biệt để ý số dòng trước và sau khi nối. Câu lệnh không báo lỗi vẫn có thể nhân đôi tiền nếu quan hệ giữa các bảng chưa được hiểu đúng.',
 'Bạn cứ thử trên bảng nhỏ và kiểm tra một vài trường hợp bằng tay. Chưa cần viết truy vấn ngắn nhất hoặc nhanh nhất ngay từ đầu. Viết được một câu đúng, giải thích được vì sao nó đúng rồi mới cải thiện là một nền tảng tốt để học tiếp.'
 ]},
 'theory/sql-advanced':{title:'Khi truy vấn chạy được chưa còn là đích đến',paragraphs:[
 'Sau một thời gian dùng SQL, mình thường không còn thiếu cách viết một phép lọc đơn giản. Những câu hỏi mới nằm ở chỗ khác: so thứ hạng trong từng nhóm, tính theo thời gian, tổ chức một truy vấn dài và giữ cho cách tính không đổi khi dữ liệu lớn hơn.',
 'Lớp nâng cao này nối tiếp nền tảng SELECT, tổng hợp và JOIN. Các công cụ như CTE hay window function giúp diễn đạt bài toán rõ hơn, nhưng không thay thế việc hiểu mỗi dòng và mỗi nhóm đang đại diện cho gì. Một lời giải nhiều kỹ thuật vẫn có thể trả lời sai câu hỏi.',
 'Khi đọc từng ví dụ, hãy theo dõi dữ liệu đi qua các bước: có bao nhiêu dòng, khóa nào còn giữ được và phép tính đang thực hiện ở cấp nào. Nếu chưa rõ, tách truy vấn và xem kết quả trung gian. Đây là cách học bền hơn việc nhớ nguyên một mẫu lệnh dài.',
 'Phần hiệu năng cũng cần được đọc cùng điều kiện thực tế. Truy vấn nhanh ở một bảng nhỏ chưa đủ chứng minh cách đó luôn nhanh. Mình muốn bạn vừa biết tổ chức lời giải, vừa biết kiểm tra tính đúng và những đánh đổi khi đưa nó vào công việc.'
 ]},
 'theory/python':{title:'Cho mình thời gian hiểu một dòng code đang làm gì',paragraphs:[
 'Lần đầu nhìn Python, có thể điều làm bạn ngại nhất không phải bài toán mà là một lỗi màu đỏ sau khi bấm chạy. Mình muốn nói trước rằng gặp lỗi là một phần bình thường của việc học lập trình. Điều đáng tập không phải tránh mọi lỗi, mà là hiểu và sửa từng lỗi một.',
 'Lớp này đi từ biến, kiểu dữ liệu và những thao tác nhỏ tới điều kiện, vòng lặp và hàm. Mỗi khái niệm giúp mình diễn đạt một ý rõ hơn: lưu điều gì, chọn trường hợp nào, lặp việc gì và gom phần nào để dùng lại. Chưa cần vội viết một chương trình lớn.',
 'Bạn nên đoán đầu ra trước khi chạy, sau đó thay một giá trị nhỏ để xem kết quả đổi thế nào. Khi code hoạt động, thử nói lại bằng lời của mình. Nếu chưa giải thích được, quay lại ví dụ đơn giản hơn là một cách tiến lên, không phải học chậm.',
 'Bạn không cần thuộc mọi hàm hay viết giống hệt lời giải. Hiểu dữ liệu đang có dạng gì, biết kiểm tra đầu vào và đọc thông báo lỗi sẽ giúp bạn tự học phần còn lại. Mình mong bạn rời lớp với cảm giác có thể thử, sai và sửa được, thay vì chỉ chép một đoạn code chạy thành công.'
 ]},
 'theory/python-intermediate':{title:'Từ những đoạn code đúng đến chương trình dễ tiếp tục làm',paragraphs:[
 'Khi code bắt đầu dài hơn, một khó khăn mới xuất hiện: hôm trước chính mình viết mà hôm sau đã phải đọc lại rất lâu. Lớp này dành cho giai đoạn bạn biết Python cơ bản và muốn tổ chức công việc rõ hơn, để chương trình không chỉ chạy được một lần.',
 'Cấu trúc dữ liệu, hàm, đối tượng, module và xử lý lỗi đều liên quan tới cách chia trách nhiệm. Phần nào nhận dữ liệu, phần nào biến đổi, phần nào tạo kết quả? Biết tách những phần đó giúp mình sửa một việc mà ít làm ảnh hưởng những việc khác.',
 'Mỗi kỹ thuật nên được học cùng lý do sử dụng. Không phải bài nào cũng cần một lớp đối tượng, cũng không phải đoạn nào dài là cần một cách viết thật ngắn. Bạn có thể bắt đầu bằng lời giải dễ đọc rồi xem kỹ thuật mới giúp kiểm soát điều gì tốt hơn.',
 'Trong lúc học, hãy giữ lại những phiên bản code và thử thay một yêu cầu. Chỗ nào phải sửa nhiều lần thường gợi ý về cách tổ chức cần cải thiện. Mình mong lớp này giúp bạn tự tin đọc, sửa và kiểm tra chương trình của mình, không chỉ bổ sung một danh sách cú pháp.'
 ]},
 'theory/python-data-analyst':{title:'Để bảng dữ liệu trong Python trở nên quen thuộc',paragraphs:[
 'Biết Python cơ bản rồi mở một DataFrame lớn vẫn có thể thấy khá lạ. Tên cột, chỉ mục, kiểu dữ liệu và những ô thiếu khiến câu hỏi tưởng đơn giản trở nên khó diễn đạt. Mình muốn bắt đầu lớp này bằng việc làm quen với chính bảng dữ liệu trước khi đi xa hơn.',
 'NumPy và pandas giúp thực hiện nhiều phép biến đổi nhanh, nhưng người phân tích vẫn phải quyết định lọc dòng nào, gộp theo đâu và tính trên phạm vi gì. Một lệnh chạy được chưa cho biết mẫu số có đúng hay thông tin bị mất sau khi gộp không.',
 'Bạn sẽ học cách đọc, làm sạch, kết hợp, khám phá và trình bày dữ liệu. Với mỗi bước, nên xem lại kích thước bảng, kiểu cột và một vài dòng đại diện. Thói quen ấy có vẻ chậm ở ví dụ nhỏ nhưng giúp phát hiện nhiều lỗi khi làm với dữ liệu thật.',
 'Nếu một cách viết còn khó hiểu, cứ tách thành vài bước có tên rõ. Mục tiêu trước mắt là một luồng phân tích kiểm tra được, không phải một dòng code chứa mọi thao tác. Khi hiểu dữ liệu thay đổi thế nào, bạn sẽ có cơ sở để viết gọn và làm nhanh hơn.'
 ]},
 'theory/python-data-analyst-intermediate':{title:'Khi dữ liệu không còn gọn như ví dụ đầu tiên',paragraphs:[
 'Những bảng dữ liệu ở giai đoạn đầu thường được chuẩn bị khá ngay ngắn. Nhưng tới lúc nhiều nguồn, nhiều kỳ và nhiều quy tắc cùng xuất hiện, việc khó không còn là biết gọi tên một hàm. Mình phải giữ được ý nghĩa của dữ liệu qua cả một chuỗi xử lý.',
 'Lớp này đi sâu hơn vào pandas, chất lượng dữ liệu, chuỗi thời gian và các câu hỏi kinh doanh. Mình muốn bạn luôn biết một dòng ở mỗi bước đại diện cho gì, một giá trị thiếu có thể có nghĩa gì và phép gộp có đang bỏ mất điều cần dùng về sau không.',
 'Khi đọc ví dụ, hãy kiểm tra cả những trường hợp không đẹp: khóa thiếu, ngày không liên tục, nhóm chỉ có một quan sát hoặc một phép nối làm tăng số dòng. Đó không phải phần phụ của phân tích; chính những trường hợp này quyết định kết quả có dùng được không.',
 'Bạn nên có nền tảng Python và pandas cơ bản trước khi bắt đầu. Không cần làm mọi bước theo trí nhớ. Mình muốn bạn xây được cách tự kiểm tra, tìm lại giả định và giải thích một kết quả cho người khác, để khi dữ liệu thay đổi bạn vẫn biết bắt đầu sửa từ đâu.'
 ]},
 'theory/python-data-analyst-advanced':{title:'Làm một phân tích có thể chạy lại và được tin cậy',paragraphs:[
 'Một phân tích cho ra kết quả hôm nay là một cột mốc. Chạy lại được vào kỳ sau, hiểu vì sao kết quả đổi và biết lúc nào không nên tin đầu ra lại là một chặng khác. Lớp này dành cho những câu hỏi xuất hiện khi công việc phân tích cần bền hơn một notebook dùng một lần.',
 'Dữ liệu lớn hơn, quy trình tự động, kiểm định hay dự báo đều đòi mình quan tâm đến điều kiện sử dụng. Tốc độ không thay thế được tính đúng; một mô hình có kết quả đẹp cũng cần cách đánh giá phù hợp. Mỗi lựa chọn cần được đặt cạnh câu hỏi đang giải và giới hạn nguồn dữ liệu.',
 'Bạn có thể học theo từng phần, nhưng nên giữ thói quen ghi lại giả định, cách chia dữ liệu và những kiểm tra đã làm. Với dự báo, đặc biệt chú ý thời điểm thông tin thực sự có sẵn. Dùng dữ liệu tương lai mà không nhận ra có thể khiến đánh giá trông tốt hơn khả năng vận hành thật.',
 'Lớp không hướng tới việc dùng kỹ thuật phức tạp cho mọi bài toán. Mình mong bạn biết khi nào một cách đơn giản đã đủ, khi nào cần đào sâu và cách trình bày giới hạn một cách rõ ràng. Đó là nền để người khác có thể tiếp tục dùng kết quả của bạn.'
 ]},
 'theory/machine-learning':{title:'Trước khi hỏi mô hình nào, mình hỏi cần dự đoán điều gì',paragraphs:[
 'Machine Learning dễ gây tò mò vì những điều nghe rất lớn: dự đoán, phân loại, tự học từ dữ liệu. Nhưng khi bắt đầu, mình muốn cùng bạn đặt một câu hỏi nhỏ và rõ hơn: kết quả dự đoán này sẽ được dùng để làm gì, và nếu dự đoán sai thì điều gì xảy ra?',
 'Một mô hình học từ những ví dụ đã có, nên chất lượng dữ liệu, cách chọn mục tiêu và cách đánh giá ảnh hưởng rất nhiều tới kết quả. Một điểm số cao trên dữ liệu quen chưa đủ cho biết mô hình hữu ích với những trường hợp mới hoặc trong vận hành thực tế.',
 'Lớp sẽ giúp bạn hiểu bài toán, các loại mô hình và cách đọc kết quả qua ví dụ. Hãy theo dõi những dữ liệu nào được dùng để học, những dữ liệu nào dành để đánh giá và phương án đơn giản nào dùng làm mốc so sánh. Chưa cần thuộc công thức của mọi thuật toán ngay lập tức.',
 'Mình mong bạn giữ được sự tò mò cùng một chút thận trọng: mô hình biết điều gì từ dữ liệu, không biết điều gì và có thể sai ở đâu. Hiểu những câu hỏi này sẽ giúp bạn tiếp tục học kỹ thuật mà vẫn gắn được nó với vấn đề cần giải quyết.'
 ]},
 'theory/ai':{title:'Có thêm một người phụ giúp, mình vẫn cần hiểu công việc',paragraphs:[
 'AI có thể đưa ra một đoạn SQL, giải thích một lỗi hoặc viết lại một nhận định rất nhanh. Chính sự trôi chảy đó đôi lúc khiến mình dễ đi qua bước kiểm tra. Mình muốn lớp này bắt đầu từ cách dùng AI như một công cụ hỗ trợ, với trách nhiệm hiểu kết quả vẫn thuộc về người làm phân tích.',
 'Một yêu cầu rõ cần có bối cảnh, dữ liệu được phép sử dụng, mục tiêu và dạng đầu ra mong muốn. Nhưng ngay cả khi yêu cầu đã tốt, câu trả lời vẫn có thể thiếu điều kiện hoặc diễn giải quá xa dữ liệu. Mình sẽ dành thời gian cho việc đối chiếu, chạy thử và nhận ra những chỗ cần hỏi lại.',
 'Bạn có thể dùng ví dụ trong lớp để thử cách đặt yêu cầu khác nhau. Đừng chỉ so câu trả lời nào nghe hay hơn; hãy xem câu nào kiểm tra được, có nêu giả định và thực sự hỗ trợ công việc. Với dữ liệu của người khác hay doanh nghiệp, chỉ dùng thông tin trong phạm vi được phép chia sẻ.',
 'Lớp này không hứa AI sẽ làm thay toàn bộ công việc. Mình mong bạn biết chọn phần việc phù hợp, giữ cách kiểm chứng và dùng thời gian tiết kiệm được để hiểu bài toán sâu hơn. Một câu trả lời ngắn mà đúng và kiểm tra được vẫn đáng giá hơn một bản phân tích dài nhưng chưa rõ căn cứ.'
 ]},
 'practice/python':{title:'Tập viết, chạy và sửa từng chương trình nhỏ',paragraphs:[
 'Đọc hiểu một đoạn Python và tự viết lại từ một yêu cầu trống là hai trải nghiệm khác nhau. Nếu bạn từng biết phải dùng vòng lặp nhưng chưa biết đặt dòng đầu tiên ở đâu, phần thực hành này được làm cho chính khoảng cách đó.',
 'Mỗi bài cho bạn một việc nhỏ để thử. Trước khi code, hãy nói lại đầu vào, đầu ra và thử một ví dụ bằng tay. Khi đã có cách làm bằng lời, việc chuyển nó thành câu lệnh thường dễ hơn việc bắt đầu bằng một cú pháp mình vừa nhớ.',
 'Bạn có thể chạy thử nhiều lần, xem lỗi và sửa từng phần. Khi bài kiểm tra chưa đạt, hãy đọc trường hợp chưa đúng thay vì thay cả chương trình một cách ngẫu nhiên. Khi đã đạt, thử giải thích vì sao cách làm cũng đúng với một đầu vào khác.',
 'Không cần chạy đua với số bài hoàn thành. Một bài mà bạn tự hiểu, tự sửa được sẽ giúp những bài sau dễ hơn. Nếu cần xem lời giải, hãy quay lại tự viết lại sau đó; điều mình muốn bạn giữ là cách suy nghĩ, không phải đoạn code trong trí nhớ.'
 ]},
 'practice/python-data-analyst':{title:'Biến kiến thức pandas thành thói quen làm việc',paragraphs:[
 'Có những thao tác khi xem hướng dẫn thì thấy rất rõ, nhưng tới một file mới lại không nhớ nên lọc trước hay gộp trước. Phần bài tập này cho bạn thời gian lặp lại những việc đó trong nhiều yêu cầu khác nhau, để cách làm dần trở nên chủ động hơn.',
 'Bạn sẽ làm việc với làm sạch, biến đổi, tổng hợp, chỉ số và các câu hỏi phân tích. Trước mỗi bài, hãy xem cột, kiểu dữ liệu và ý nghĩa một dòng. Nếu chưa hiểu bảng đầu vào, một đoạn code ngắn chưa chắc giúp mình tiến gần câu trả lời.',
 'Sau mỗi phép biến đổi, thử kiểm tra số dòng và một vài giá trị. Nếu gộp theo nhóm, hãy biết nhóm nào được giữ hoặc mất; nếu nối bảng, xem khóa có lặp không. Kết quả kiểm tra tự động hữu ích, nhưng không thay thế việc tự hiểu dữ liệu đã thay đổi thế nào.',
 'Nếu mới học pandas, bạn có thể đi xen kẽ với phần lý thuyết tương ứng. Mình mong bạn xây được nhịp làm việc: đọc yêu cầu, dự đoán kết quả, xử lý và đối chiếu. Đó là thói quen có thể mang theo sang một bảng khác, chứ không chỉ dùng cho đúng bài đang làm.'
 ]},
 'practice/python-thinking':{title:'Tập tìm đường đi, trước khi tìm câu lệnh',paragraphs:[
 'Một bài lập trình đôi khi làm mình bí dù từng cú pháp riêng lẻ đều đã biết. Điều còn thiếu có thể không phải một thư viện mới, mà là cách chia bài toán thành những bước đủ nhỏ để thực hiện. Lớp bài tập này dành chỗ cho việc tập nghĩ như vậy.',
 'Bạn sẽ gặp nhiều dạng yêu cầu cần theo dõi trạng thái, đếm tần suất, tìm quy luật hoặc kiểm tra từng trường hợp. Hãy bắt đầu bằng dữ liệu nhỏ và làm bằng tay. Mỗi thao tác bạn vừa thực hiện bằng tay là một gợi ý cho phần chương trình cần viết.',
 'Một lời giải đúng với ví dụ mẫu chưa đủ; thử thêm đầu vào rỗng, phần tử lặp, giá trị biên hoặc trường hợp rất ngắn. Khi tìm được một trường hợp làm code sai, bạn đang có thông tin cụ thể để cải thiện cách nghĩ, không chỉ có thêm một lỗi cần bỏ qua.',
 'Không cần chọn cách tối ưu nhất ngay từ dòng đầu. Có thể viết cách dễ hiểu, kiểm tra cho đúng rồi mới xem phần nào tốn thời gian. Mình mong bạn học được cách lý giải lựa chọn của mình, kể cả lúc quyết định giữ một lời giải đơn giản.'
 ]},
 'practice/python-visualization':{title:'Vẽ để người khác hiểu, không chỉ để có một hình đẹp',paragraphs:[
 'Một biểu đồ đẹp có thể thu hút mắt rất nhanh, nhưng người đọc vẫn có thể không biết nên nhìn điều gì. Phần thực hành này bắt đầu từ câu hỏi muốn truyền đạt: đang so nhóm, xem thời gian, nhìn phân bố hay tìm một mối liên hệ?',
 'Bạn sẽ viết code để tạo và chỉnh biểu đồ, nhưng cũng cần quyết định trục, đơn vị, màu và mức chi tiết. Cùng một dữ liệu, một lựa chọn thang đo có thể làm chênh lệch trông lớn hơn hoặc khó nhận ra. Các quyết định trình bày là một phần của phân tích.',
 'Khi làm bài, hãy xem hình đầu ra bên cạnh yêu cầu và các giá trị gốc. Hỏi thử một người chưa đọc code có hiểu đúng thông điệp không. Biểu đồ tham chiếu giúp định hướng, nhưng điều đáng chú ý là nó biểu diễn thông tin nào và vì sao cách đó dễ đọc.',
 'Bạn không cần làm mọi hình thật nhiều màu. Mình mong bạn có thể tạo một biểu đồ rõ ràng, giải thích được lựa chọn của mình và biết khi nào nên dùng một bảng đơn giản hơn. Đó là kỹ năng còn hữu ích ngay cả khi đổi thư viện vẽ.'
 ]},
 'practice/sql':{title:'Tự viết câu truy vấn, rồi tự kiểm tra câu trả lời',paragraphs:[
 'Sau khi học SELECT, WHERE hay JOIN, mình thường cần nhiều lần tự viết trước khi chúng trở thành công cụ quen. Bộ bài tập này là nơi bạn thử diễn đạt một yêu cầu, chạy truy vấn và nhìn lại kết quả mà không phải lo bắt đầu với một hệ thống lớn.',
 'Trước mỗi bài, hãy xác định kết quả cần một dòng cho mỗi đối tượng nào. Một câu hỏi về khách, đơn hay sản phẩm có thể dùng cùng bảng nhưng cần cách đếm khác nhau. Viết được đầu ra mong muốn bằng lời thường giúp chọn đúng phép lọc và phép gộp.',
 'Khi truy vấn chưa đúng, thử xem kết quả trước khi tổng hợp hoặc tách từng bước nối bảng. Hãy để ý giá trị thiếu, dòng lặp và trường hợp không có bản ghi khớp. Không báo lỗi cú pháp chỉ có nghĩa câu lệnh chạy được, chưa bảo đảm nó trả lời đúng bài.',
 'Bạn có thể làm chậm vài bài đầu và kiểm tra bằng tay. Mục tiêu là tự xây được một cách kiểm chứng, để khi gặp bảng mới bạn không cần tìm một lời giải giống hệt. Những lần sửa một JOIN nhân dòng đôi khi dạy mình nhiều hơn một truy vấn chạy đúng ngay lập tức.'
 ]},
 'practice/sql-marketing':{title:'Từ câu hỏi Marketing đến một truy vấn trả lời đúng',paragraphs:[
 'Lớp gồm 40 tình huống công việc của nhân viên Marketing, Marketing Analyst và Data Analyst, chia thành bốn cấp độ từ dễ đến siêu khó.',
 'Bạn làm việc trên 11 bảng liên quan đến khách hàng, lead, chiến dịch, kênh, nội dung, tương tác và đơn hàng. Hãy tự xác định bảng cần dùng và khóa nối trước khi viết SQL; gợi ý và lời giải chỉ mở khi bạn cần.',
 'Các bài đầu luyện đọc và tổng hợp dữ liệu. Những bài sau đưa bạn đến RFM, cohort, retention, attribution, giỏ hàng và báo cáo cho Marketing Director. Mỗi bài nêu rõ đầu ra và quy ước tính để bạn tự kiểm tra cách hiểu.',
 'Môi trường chạy SQL Server với dữ liệu mô phỏng và ba bộ kiểm chứng. Trước khi tối ưu truy vấn, hãy kiểm tra mỗi dòng kết quả đang đại diện cho gì và một phép JOIN có làm nhân đôi doanh thu không.'
 ]},
 'practice/sql-advanced':{title:'Giữ được logic khi câu hỏi và truy vấn dài hơn',paragraphs:[
 'Những bài SQL khó hơn thường không chỉ thêm một từ khóa. Chúng đòi mình theo dõi dữ liệu qua nhiều bước, biết lúc nào tính trước hoặc sau khi gộp và giữ đúng ý nghĩa của từng hàng. Phần thực hành này giúp bạn dành thời gian cho chính những lựa chọn ấy.',
 'Bạn sẽ gặp các kỹ thuật nâng cao trong SQL Server cùng các bài toán cần tổ chức lời giải. Hãy đọc đầu vào và đầu ra trước khi chọn CTE, window function hay một cách xử lý khác. Dùng đúng công cụ bắt đầu từ hiểu việc cần làm, không từ việc muốn dùng một cú pháp mới.',
 'Khi có nhiều bước, hãy kiểm tra kết quả trung gian và các trường hợp biên. Cùng một giá trị tổng có thể che sự khác nhau về số dòng hoặc thứ tự tính. Với hiệu năng, phân biệt điều quan sát được ở dữ liệu bài tập với điều còn phải đo khi dữ liệu và hệ thống thay đổi.',
 'Bạn nên thoải mái với SQL cơ bản trước khi bắt đầu. Nếu cần quay lại một bài nền tảng, đó là cách củng cố chứ không phải lùi bước. Mình mong bạn có thể giải thích một truy vấn dài thành những ý ngắn rõ ràng, rồi dùng chính cách giải thích ấy để tự kiểm tra.'
 ]},
 'certification/hackerrank-sql':{title:'Dùng mục tiêu chứng chỉ để học SQL có hướng đi',paragraphs:[
 'Một bài kiểm tra có thể tạo thêm động lực, nhưng cũng dễ khiến việc học chuyển thành tìm mẫu câu trả lời. Mình muốn phần hướng dẫn này giúp bạn chuẩn bị bằng cách hiểu yêu cầu và tự viết truy vấn, để kỹ năng còn dùng được sau khi đóng trang thi.',
 'Bạn sẽ đọc những dạng bài và cách tiếp cận ở mức cơ bản. Hãy xác định bảng nào cần dùng, điều kiện nào phải giữ và kết quả cần một dòng cho điều gì. Đừng chỉ nhìn một truy vấn ngắn rồi cho rằng mình đã hiểu hết vì từng từ khóa đều quen.',
 'Khi luyện, nên tự thử trước khi xem giải thích. Sau đó thay một trường hợp nhỏ: có giá trị thiếu thì sao, có người không có bản ghi liên quan thì sao? Những câu hỏi ấy giúp bạn hiểu vì sao lời giải hoạt động, thay vì chỉ nhớ một mẫu lệnh.',
 'Chứng chỉ có thể là một mốc để bạn nhìn lại tiến độ, không thay cho toàn bộ năng lực làm việc. Mình mong bạn bước vào phần chuẩn bị với một mục tiêu vừa đủ: đọc đề rõ hơn, viết đúng hơn và biết kiểm tra lại những giả định của mình.'
 ]},
 'certification/hackerrank-sql-advanced':{title:'Chuẩn bị bài khó bằng cách hiểu kỹ những bước nhỏ',paragraphs:[
 'Khi bài SQL có nhiều bảng hoặc nhiều lớp tính toán, áp lực thời gian có thể khiến mình muốn viết ngay một truy vấn thật dài. Mình muốn dùng phần hướng dẫn này để tập hướng ngược lại: hiểu rõ đầu ra, chia yêu cầu và làm chắc từng bước.',
 'Các ví dụ nâng cao cần nền tảng tốt về nối bảng, tổng hợp và cách xử lý từng nhóm. Một lỗi nhỏ ở cấp dữ liệu có thể đi qua nhiều bước rồi mới lộ ra ở kết quả cuối. Vì vậy, cách nhìn kết quả trung gian vẫn hữu ích ngay cả khi bạn đã quen nhiều kỹ thuật.',
 'Bạn nên tự giải một phần trước khi đọc tiếp, rồi đối chiếu lý do chọn cách làm. Khi có hai lời giải cùng ra kết quả, thử xem chúng có giữ đúng logic ở trường hợp thiếu hoặc lặp dữ liệu không. Sự ngắn gọn chỉ nên đến sau tính đúng và khả năng giải thích.',
 'Phần chuẩn bị này là một cách rèn luyện, không phải bảo đảm về kết quả một lần kiểm tra. Mình mong bạn dùng nó để nhận ra phần đã vững và phần còn cần luyện, để mục tiêu chứng chỉ giúp việc học có cấu trúc hơn mà không lấn át kỹ năng thật.'
 ]},
 'certification/power-bi':{title:'Học Power BI như một luồng công việc, không chỉ từng màn hình',paragraphs:[
 'Một báo cáo Power BI thường được nhìn thấy ở trang cuối cùng: biểu đồ, bộ lọc và vài con số nổi bật. Nhưng phía sau là nhiều quyết định về dữ liệu, mô hình và cách tính. Mình muốn bạn đọc phần hướng dẫn này với cả luồng công việc ấy trong đầu.',
 'Mục tiêu PL-300 giúp việc ôn tập có một khung, còn điều mình muốn giữ là hiểu từng phần liên hệ thế nào. Dữ liệu chuẩn bị chưa đúng có thể làm mô hình khó dùng; mô hình chưa rõ quan hệ có thể khiến một chỉ số thay đổi ngoài ý muốn khi lọc.',
 'Bạn nên đối chiếu nội dung với một báo cáo nhỏ mình có thể thực hành. Với mỗi thao tác, thử hỏi nó giải quyết vấn đề gì và cần kiểm tra điều gì sau khi làm. Đừng chỉ nhớ vị trí một nút, vì điều quan trọng hơn là ý nghĩa của thay đổi đó trong báo cáo.',
 'Kỳ thi và giao diện sản phẩm có thể thay đổi, nên phần ôn tập cần đi cùng thông tin chính thức tại lúc bạn chuẩn bị. Lời mở đầu này chỉ muốn đặt một cách học: hiểu từ dữ liệu đến đầu ra, tự thực hành và giải thích được các lựa chọn, thay vì chỉ gom những câu trả lời để nhớ.'
 ]},
 'classes/data-analyst':{title:'Mình cùng bắt đầu với dữ liệu, từ những điều gần gũi',paragraphs:[
 'Có thể bạn đang làm một công việc khác và muốn hiểu thêm về data, hoặc đã thử tự học vài lần nhưng chưa tìm được nhịp phù hợp. Khi nhìn Excel, SQL và Power BI xuất hiện cùng lúc, cảm giác phải biết thật nhiều trước khi bắt đầu là điều dễ gặp. Mình muốn lớp học này là một nơi bạn có thể hỏi từ những điều căn bản.',
 'Những buổi học sẽ đi từ cách đặt câu hỏi và đọc dữ liệu tới thao tác trên công cụ, xây báo cáo và làm dự án. Mình không mong bạn chỉ chép theo một màn hình hoàn chỉnh. Phần đáng học còn nằm ở việc một cột được hiểu thế nào, vì sao chọn cách tính ấy và làm sao biết kết quả không bị sai.',
 'Học cùng lớp có một lợi thế là mình có thể nghe cả những câu hỏi chưa nghĩ tới từ người khác. Bạn cứ ghi lại chỗ chưa rõ, thử làm bài và mang phần vướng vào buổi trao đổi. Không cần đợi đến khi câu hỏi nghe thật chuyên môn mới lên tiếng.',
 'Một lớp học không thể thay bạn đi hết mọi tình huống trong công việc. Nhưng mình hy vọng qua từng buổi, bạn có một cách bắt đầu rõ hơn, biết tự kiểm tra và có một sản phẩm để giải thích bằng hiểu biết của mình. Mình cùng đi từng bước, với thời gian thực hành ở giữa các buổi học.'
 ]}
}
