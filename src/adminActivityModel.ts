export type AdminEvent={id:number;action:string;target:string;actor:string;actorEmail:string;createdAt:number;detail:Record<string,unknown>}
export const adminActionLabels:Record<string,string>={'course.updated':'Sửa thông tin lớp','course.policy':'Đổi học phí / chế độ ghi danh','enrollment.review':'Duyệt / thu hồi quyền học','user.role':'Đổi quyền tài khoản','user.status':'Khóa / mở tài khoản'}
