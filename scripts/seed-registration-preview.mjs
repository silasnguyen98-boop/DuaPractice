// Disposable examples, never loaded by the production server.
export function seedRegistrationPreview(store){
 const courses=['classes/binh-dan-hoc-data-2026-11','theory/sql','classes/binh-dan-hoc-data','practice/sql']
 const samples=[['Minh Anh','new',null,'Muốn học cách phân tích dữ liệu bán hàng.'],['Hà Linh','contacted',null,'Đã tư vấn lịch học, hẹn xác nhận vào cuối tuần.'],['Tuấn Nguyễn','paid',3500000,'Đã xác nhận khoản chuyển, chờ gửi thông tin vào lớp.'],['Thảo Lê','onboarded',3900000,'Đã nhận lịch học và tham gia nhóm lớp.'],['Quang Trần','responded',null,'Đã gửi thông tin khóa học qua email.'],['Ngọc Mai','gifted',0,'Suất học được tặng trong chương trình cộng đồng.'],['Bảo Phạm','cancelled',null,'Chưa sắp xếp được lịch học trong tháng này.'],['Duy Hoàng','new',null,''],['Lan Chi','paid',3500000,'Cần thêm bài tập về SQL.']]
 samples.forEach(([name,status,paid,note],i)=>{
  const {user}=store.signIn({sub:'registration-preview-'+i,email:`learner${i+1}@example.test`,name,email_verified:true},86400000)
  const course=i<5?courses[0]:courses[(i-4)%courses.length],enrolledAt=Date.now()-i*86400000
  store.db.prepare('INSERT OR REPLACE INTO course_enrollments(user_id,course,enrolled_at,status,zalo_phone,availability) VALUES(?,?,?,?,?,?)').run(user.id,course,enrolledAt,i===3?'approved':'pending','09123456'+String(i).padStart(2,'0'),'Muốn thực hành phân tích dữ liệu trong công việc.')
  store.db.prepare('INSERT INTO enrollment_followups(user_id,course,status,note,paid_vnd,version) VALUES(?,?,?,?,?,1)').run(user.id,course,status,note,paid)
 })
}
