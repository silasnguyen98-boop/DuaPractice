import type {GardenState} from './gardenModel'
export type KeeperTopic='garden'|'coins'|'story'
export function keeperGardenAdvice(garden:GardenState){
 const planted=garden.plots.filter(Boolean).length
 if(!planted)return 'Ô đất đang chờ bạn đó! Chọn một ô trống rồi gieo hạt nhé. Mình sẽ ở đây chăm vườn cùng bạn!'
 if(garden.water===0)return 'Bình nước của mình đang cạn rồi! Hoàn thành bài học hoặc nhiệm vụ để nhận thêm nước, rồi mình cùng chăm cây nhé.'
 if(garden.plots.some(plot=>plot?.readyAt&&plot.readyAt<=(garden.serverTime??Date.now())))return 'Có cây đã đến giờ thu hoạch rồi kìa! Chạm vào cây để xem, rồi cùng nhận thành quả nhé!'
 return 'Vườn mình có mầm xanh rồi nè! Chạm vào cây để xem lúc nào cần tưới. Cây cũng cần thời gian lớn, bạn cứ thong thả nhé.'
}
export function keeperIdleLines(garden:GardenState){return [
 'Dứa đây! Mừng bạn về vườn. Ghé nói chuyện với mình nha!',
 keeperGardenAdvice(garden),
 (garden.missions??[]).some(m=>!m.done)?'Mình còn nhiệm vụ cho bạn nè! Chạm vào mình để cùng mở sổ tay nhé.':'Hôm nay bạn đã chăm chỉ rồi. Nghỉ một chút và ngắm vườn cùng mình nha!',
 'Một bài học nhỏ, một mầm cây mới. Mình cùng lớn lên mỗi ngày nhé!',
]}
export function keeperReply(topic:KeeperTopic,garden:GardenState,story=0){
 if(topic==='garden')return keeperGardenAdvice(garden)
 if(topic==='coins')return 'Bạn có thể nhận DUA khi thu hoạch cây, hoàn thành nhiệm vụ hoặc trả lời đúng trong Arena dùng bộ câu hỏi hệ thống. Mở tab Nhiệm vụ bên dưới để xem quà của mình nha!'
 return [
 'Sáng nay mình thử đếm lá trên đầu… đếm được ba chiếc thì một chú bướm bay qua. Thế là quên mất! Bạn đếm cùng mình không?',
 'Có một mầm cây hỏi: “Bao giờ mình cao bằng cái cây kia?” Mình bảo: “Cứ thêm một chiếc lá mỗi ngày thôi!” Học điều mới cũng vậy đó.',
 'Bình tưới của mình bé xíu, nhưng đủ để làm một mầm cây vui cả ngày. Một việc nhỏ bạn làm hôm nay cũng đáng quý như thế đó!',
 ][story%3]
}
