import {ThinkingLessonBody} from './ThinkingCourse'
import {growthJourney} from './growthJourney'
import {thinkingCharacterStories} from './thinkingCharactersContent'
import './GrowthJourney.css'
const replies=[
 'Em muốn kiểm tra người đến thêm có đi đến mua không, rồi mới đề xuất chi thêm.',
 'Em cần cùng nhóm đối soát cách đếm trước. Điểm nghẽn trên báo cáo có thể bắt đầu từ một sự kiện bị ghi thiếu.',
 'Em sẽ tách việc tạo tài khoản khỏi việc học xong bài đầu. Mình cần biết người mới đã nhận được ích lợi gì.',
 'Em sẽ tách số khách và số tiền mỗi khách chi. Đông khách hơn chưa đảm bảo tổng doanh thu cao hơn.',
 'Em báo riêng người chưa đủ thời gian, để KPI không đánh giá họ trước hạn.',
 'Em sẽ ghi rõ chi phí nào chia cho số đơn, chi phí nào chia cho khách mới. Hai câu hỏi này khác nhau.',
 'Em muốn nhìn những gì khách đã gặp trước email. Quy tắc gán đơn chưa đo được toàn bộ tác động.',
 'Em sẽ đếm cùng một nhóm người qua các bước, giữ nguyên thời hạn và thứ tự.',
 'Em muốn xem cả học bài đầu, học tiếp, giới thiệu và trả tiền. Đăng ký chỉ là một phần.',
 'Em muốn xem số người mua và chất lượng khách, rồi mới so chi phí hai kênh.',
 'Đó có thể là cùng một nhóm người quay lại nhiều lần. Em sẽ kiểm tra đơn vị của từng báo cáo.',
 'Em đề nghị thử tăng từng bước và theo dõi chi phí khi mở rộng, thay vì chuyển hết ngay.',
 'Em sẽ đếm người mua duy nhất. Một người có thể tạo nhiều đơn nên hai cách chia không tương đương.',
 'Các bước giữa giúp mình khoanh vùng, rồi kiểm tra xem điều gì xảy ra ở chỗ người dùng dừng.',
 'Em muốn tính tác động có thể có và công sức cần bỏ ra. Chỗ mất nhiều người chưa chắc dễ cải thiện.',
 'Nếu mục tiêu là học tiếp, em chỉ tính người có học. Mở email là một hành vi khác.',
 'Em sẽ tách khách cũ rời đi khỏi khách mới đến. Tổng cuối kỳ có thể che mất vấn đề giữ khách.',
 'Em để ô đó là chưa đủ thời gian. Mình chỉ so các nhóm ở cùng tuổi sử dụng.',
 'Em muốn kiểm tra lỗi và thử một thay đổi nhỏ có cách đo rõ, trước khi bỏ thông tin nghiệp vụ cần.',
 'Em cần đọc độ bất định và kế hoạch thử nghiệm. Hai tỷ lệ quan sát chưa đủ để chốt phương án.',
 'Em sẽ kiểm tra giá trị mỗi người và chi phí. Mua nhiều hơn nhưng đơn nhỏ đi vẫn có thể làm kết quả xấu hơn.',
 'Em bắt đầu từ đối soát dữ liệu, rồi tách nguồn và thiết bị để khoanh vùng từng bước.',
 'Em muốn theo hết chuỗi đăng ký, học bài đầu và quay lại. Như vậy mới biết thêm đăng ký có giúp thêm người học.',
 'Em sẽ tính phần tiền còn lại trong phạm vi chi phí đã có, rồi xem nguồn khách và khả năng mua lại.'
]
export default function GrowthLessonBody({lesson}:{lesson:Parameters<typeof ThinkingLessonBody>[0]['lesson']}) {
 const journey={...growthJourney[lesson.id],...lesson}
 const index=Number(lesson.id.slice(-2))-1
 const story={...thinkingCharacterStories[lesson.id],question:journey.question,answer:replies[index]}
 return <>
  <ThinkingLessonBody lesson={lesson} story={story}/>
  <section className="ai-doc-section thinking-prose growth-practice" aria-labelledby="growth-practice-title">
   <h2 id="growth-practice-title">Đến lượt bạn giúp Dừa</h2><p>{journey.exercise}</p>
   <details><summary>Xem cách lập luận gợi ý</summary><p>{journey.answer}</p></details>
  </section>
  <aside className="growth-lesson-bridge" aria-label={index===23?'Sau lớp Growth Analytics':'Nối sang bài tiếp theo'}><p>{journey.bridge}</p></aside>
 </>
}
