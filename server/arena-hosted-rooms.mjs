const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
export function createHostedRooms(db,now){
 db.exec(`CREATE TABLE IF NOT EXISTS arena_room_controls(room_id TEXT PRIMARY KEY REFERENCES arena_friend_rooms(id) ON DELETE CASCADE,public INTEGER NOT NULL DEFAULT 0,started INTEGER NOT NULL DEFAULT 0);`)
 if(!db.prepare('PRAGMA table_info(arena_room_controls)').all().some(c=>c.name==='name'))db.exec("ALTER TABLE arena_room_controls ADD COLUMN name TEXT NOT NULL DEFAULT ''")
 db.prepare(`INSERT OR IGNORE INTO arena_room_controls(room_id,public,started) SELECT f.id,COALESCE(c.public,0),CASE WHEN m.starts_at>? THEN 0 ELSE 1 END FROM arena_friend_rooms f LEFT JOIN arena_custom_rooms c ON c.id=f.id LEFT JOIN arena_matches m ON m.room_id=f.id`).run(now)
 return {
  get(id){return db.prepare('SELECT public,started,name FROM arena_room_controls WHERE room_id=?').get(id)},
  visibility(value){if(value!==undefined&&!['public','private'].includes(value))fail(400,'Chọn phòng công khai hoặc riêng tư.');return value==='public'?1:0},
  name(value,fallback){if(value===undefined)return String(fallback).slice(0,80);if(typeof value!=='string'||!value.trim()||value.trim().length>80)fail(400,'Tên phòng cần có từ 1 đến 80 ký tự.');return value.trim().replace(/\s+/g,' ')},
  create(id,visibility,name){db.prepare('INSERT INTO arena_room_controls(room_id,public,started,name) VALUES(?,?,0,?)').run(id,this.visibility(visibility),name)},
  owner(id,user){const row=db.prepare('SELECT owner_id FROM arena_friend_rooms WHERE id=?').get(id);if(!row||row.owner_id!==user.id)fail(403,'Chỉ chủ phòng mới có quyền thực hiện thao tác này.')},
  active(id,matchId,now){return db.prepare(`SELECT p.user_id AS id FROM arena_presence p JOIN arena_members m ON m.room_id=p.room_id AND m.user_id=p.user_id JOIN users u ON u.id=p.user_id
    WHERE p.room_id=? AND m.match_id=? AND m.eligible=1 AND p.last_seen_at>=? AND u.disabled=0`).all(id,matchId,now-30000)},
  begin(id,matchId,players,now){
   db.exec('SAVEPOINT arena_host_start')
   try{
    db.prepare('DELETE FROM arena_members WHERE room_id=? AND match_id=?').run(id,matchId)
    for(const player of players)db.prepare('INSERT INTO arena_members(match_id,room_id,user_id,eligible) VALUES(?,?,?,1)').run(String(now),id,player.id)
    db.prepare('UPDATE arena_matches SET starts_at=?,finished_at=NULL WHERE room_id=?').run(now,id)
    db.prepare('UPDATE arena_room_controls SET started=1 WHERE room_id=?').run(id)
    db.exec('RELEASE arena_host_start')
   }catch(error){db.exec('ROLLBACK TO arena_host_start');db.exec('RELEASE arena_host_start');throw error}
  },
 }
}
