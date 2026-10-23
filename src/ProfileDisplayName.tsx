import {useState} from 'react'
import {Pencil,Check} from 'lucide-react'
import {useAuth} from './authState'
export default function ProfileDisplayName(){
 const {user,refresh}=useAuth()
 const [editing,setEditing]=useState(false),[name,setName]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 if(!user)return null
 async function save(){
  setSaving(true);setError('');setNotice('')
  try{
   const response=await fetch('/api/auth/profile',{method:'PATCH',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})})
   const data=await response.json();if(!response.ok)throw new Error(data.error || 'Chưa lưu được tên hiển thị. Vui lòng thử lại.')
   await refresh();setEditing(false);setNotice('Đã cập nhật tên hiển thị.')
  }catch(failure){setError(failure instanceof Error?failure.message:'Chưa lưu được tên hiển thị.')}
  finally{setSaving(false)}
 }
 return <div className="profile-display-name">{!editing?<button type="button" aria-label="Đổi tên hiển thị" onClick={()=>{setName(user.name);setEditing(true);setError('');setNotice('')}}><Pencil size={15}/>Chỉnh sửa hồ sơ</button>:<form onSubmit={event=>{event.preventDefault();void save()}}><label htmlFor="profile-display-name">Tên hiển thị</label><input id="profile-display-name" autoComplete="nickname" autoFocus required minLength={2} maxLength={60} value={name} onChange={event=>setName(event.target.value)} disabled={saving}/><small>Tên này xuất hiện trên hồ sơ, bài đăng và bình luận của bạn.</small>{error && <p role="alert">{error}</p>}<div><button type="button" disabled={saving} onClick={()=>setEditing(false)}>Hủy</button><button type="submit" disabled={saving || !name.trim()}><Check size={14}/>{saving?'Đang lưu…':'Lưu tên'}</button></div></form>}{notice && <p role="status">{notice}</p>}</div>
}
