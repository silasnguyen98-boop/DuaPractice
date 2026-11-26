import {ArrowRight,Trophy} from 'lucide-react'
import {useTeamBattleEngagement,ownTeam} from './teamBattleEngagementState'
import {battleAverage,battleNumber,battleMascot} from './teamBattleModel'
export default function TeamBattleHomeCard(){
 const {data}=useTeamBattleEngagement(),battle=data?.battle
 if(!battle)return null
 const team=ownTeam(battle)
 return <section className="home-battle-card" aria-label="Cập nhật đấu đội"><header><Trophy size={22}/><div><h2>{battle.title}</h2><p>{battle.status==='registration'?'Đang mở chọn đội':battle.status==='finished'?'Kết quả cuối trận':'Kết quả hiện tại · XP trung bình'}</p></div><a href={`/team-battle?round=${battle.id}`}>Xem trận<ArrowRight size={16}/></a></header><div className="home-battle-scores">{battle.teams.map(t=><div key={t.key}><img src={battleMascot(t.key)} alt="" width="50" height="50"/><strong>Đội {t.name}</strong><span>{battleAverage(t.averageXp??0)} XP/người</span></div>)}</div>{team&&<><h3>Thành viên tích cực đội {team.name} · XP cả trận</h3>{team.leaders?.length?<ol>{team.leaders.map(member=><li key={member.rank}><span>{member.name}{member.isMe?' (Bạn)':''}</span><strong>{battleNumber(member.xp)} XP</strong></li>)}</ol>:<p>Chưa có đóng góp XP. Cùng học bài đầu tiên nhé!</p>}</>}<a href={`/leaderboard?board=teams&round=${encodeURIComponent(battle.id)}`}>Xem BXH đội<ArrowRight size={16}/></a></section>
}
