import data from './sqlAdvancedVisuals.json'
import {SqlDataVisual,type Visual} from './SqlDataVisual'
export {SqlDataVisual,type Visual} from './SqlDataVisual'
const visuals=data as Record<string,Visual>
export default function SqlAdvancedVisual({topicId}:{topicId:string}){return <SqlDataVisual visual={visuals[topicId]} label="Minh họa SQL nâng cao trên dữ liệu" note="Bảng kết quả cuối đã được đối chiếu trên SQL Server; sửa code ở phần Chạy thử để kiểm chứng cách khác."/>}
