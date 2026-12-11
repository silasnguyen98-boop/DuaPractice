export type AdminEvent={id:number;action:string;target:string;actor:string;actorEmail:string;createdAt:number;detail:Record<string,unknown>}
export const adminActionLabels:Record<string,string>={
 'learning-path.create':'Tạo lộ trình học','learning-path.update':'Sửa lộ trình học','learning-path.delete':'Xóa lộ trình học',
 'team-battle.create':'Mở trận đấu Dưa & Dừa',
 'team-battle.prize-pool':'Sửa quỹ thưởng đấu đội',
 'team-battle.capacity':'Sửa giới hạn thành viên đấu đội',
 'feedback-reward.base':'Cấp Plus 14 ngày từ feedback',
 'feedback-reward.bonus':'Tặng thêm Plus 16 ngày cho góp ý hữu ích',
 'promo-code.delete':'Xóa mã quà tặng','promo-code.create':'Tạo mã quà tặng','promo-code.update':'Cập nhật mã quà tặng',
 'registration.updated':'Cập nhật đăng ký',
 'lesson.updated':'Sửa nội dung bài học',
 'world-event.create':'Tạo sự kiện','world-event.update':'Cập nhật sự kiện',
 'data-challenge.create':'Tạo Data Challenge','data-challenge.update':'Sửa Data Challenge',
 'data-challenge.publish':'Công bố đề Challenge','data-challenge.results':'Công bố kết quả Challenge','data-challenge.grade':'Chấm bài Challenge',
 'data-challenge.delete':'Xóa Data Challenge','data-challenge.restore':'Khôi phục Data Challenge',
  'community-mission.review': 'Duyệt nhiệm vụ cộng đồng','gift.created':'Tạo link nhận quà','gift.published':'Xuất bản / đóng link nhận quà','gift.review':'Duyệt claim quà tặng','pro-claim.review':'Duyệt yêu cầu nhận Pro','notification.created':'Soạn thông báo','notification.updated':'Sửa thông báo','notification.published':'Gửi thông báo','notification.deleted':'Xóa thông báo','resource.created':'Thêm tài nguyên','resource.updated':'Sửa tài nguyên','resource.deleted':'Xóa tài nguyên','course.updated':'Sửa thông tin lớp','course.policy':'Đổi học phí / chế độ ghi danh','enrollment.deleted':'Xóa ghi danh','enrollment.review':'Duyệt / thu hồi quyền học','user.role':'Đổi quyền tài khoản','user.moderator':'Cấp / thu hồi quyền Mod','user.status':'Khóa / mở tài khoản'}
