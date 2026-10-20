import {useState} from 'react'
import {Heart,MessageCircle,Send,Trash2} from 'lucide-react'
import {useAuth} from './authState'
import MentionInput,{CommunityText,type Mention} from './CommunityMentions'
type Comment={id:number;authorId:string;authorName:string;content:string;createdAt:number;mentions?:Mention[]}
export default function CommunityInteractions({postId,likeCount=0,liked=false,commentCount=0,onReactions}:{postId:number;likeCount?:number;liked?:boolean;commentCount?:number;onReactions:(value:{likeCount?:number;liked?:boolean;commentCount?:number})=>void}){
 const {user,requestLogin}=useAuth()
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false)
 const [comments,setComments]=useState<Comment[]>([]),[page,setPage]=useState(1),[total,setTotal]=useState(commentCount)
 const [content,setContent]=useState(''),[mentions,setMentions]=useState<Mention[]>([]),[error,setError]=useState('')
 async function request(path:string,method:string,body:unknown){
  const response=await fetch(`/api/community/posts/${postId}/${path}`,{method,credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const data=await response.json();if(!response.ok)throw new Error(data.error || 'Chưa thực hiện được. Vui lòng thử lại.');return data
 }
 async function load(next=1){
  setLoading(true);setError('')
  try{const response=await fetch(`/api/community/posts/${postId}/comments?page=${next}`,{credentials:'same-origin'});const data=await response.json();if(!response.ok)throw new Error(data.error || 'Chưa tải được bình luận.');setComments(previous=>next===1?data.items:[...previous,...data.items]);setPage(next);setTotal(data.total);onReactions({commentCount:data.total})}
  catch(failure){setError(failure instanceof Error?failure.message:'Chưa tải được bình luận.')}
  finally{setLoading(false)}
 }
 async function heart(){
  if(!user){requestLogin();return}setBusy(true);setError('')
  try{onReactions(await request('likes','PUT',{liked:!liked}))}catch(failure){setError(failure instanceof Error?failure.message:'Chưa thả tim được.')}finally{setBusy(false)}
 }
 async function publish(){
  if(!user){requestLogin();return}setBusy(true);setError('')
  try{await request('comments','POST',{content,mentions:mentions.map(item=>item.id)});setContent('');setMentions([]);await load(1)}catch(failure){setError(failure instanceof Error?failure.message:'Chưa gửi được bình luận.')}finally{setBusy(false)}
 }
 async function remove(id:number){
  if(!window.confirm('Xóa bình luận này?'))return
  setBusy(true);setError('');try{await request('comments','DELETE',{id});await load(1)}catch(failure){setError(failure instanceof Error?failure.message:'Chưa xóa được bình luận.')}finally{setBusy(false)}
 }
 return <div className="community-interactions"><div className="community-reaction-bar"><button type="button" disabled={busy} aria-pressed={liked} aria-label={liked?'Bỏ thả tim':'Thả tim'} onClick={()=>void heart()}><Heart size={17} fill={liked?'currentColor':'none'}/><span>{likeCount}</span></button><button type="button" aria-expanded={open} onClick={()=>{setOpen(!open);if(!open)void load(1)}}><MessageCircle size={17}/>{commentCount} bình luận</button></div>
 {error && <p className="community-message" role="alert">{error}{open && <button type="button" disabled={loading || busy} onClick={()=>void load(1)}>Tải lại bình luận</button>}</p>}
 {open && <div className="community-comments"><div aria-busy={loading}>{comments.map(comment=><article className="community-comment" key={comment.id}><header><strong>{comment.authorName}</strong><time dateTime={new Date(comment.createdAt).toISOString()}>{new Date(comment.createdAt).toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})}</time>{user && (comment.authorId===user.id || user.role==='admin') && <button type="button" aria-label={`Xóa bình luận của ${comment.authorName}`} disabled={busy} onClick={()=>void remove(comment.id)}><Trash2 size={14}/></button>}</header><p><CommunityText content={comment.content} mentions={comment.mentions}/></p><button type="button" className="community-reply" onClick={()=>{if(!user){requestLogin();return}setContent('@'+comment.authorName+' ');setMentions([{id:comment.authorId,name:comment.authorName}]);document.getElementById(`comment-${postId}`)?.focus()}}>Trả lời</button></article>)}</div>
 {loading && <p role="status">Đang tải bình luận…</p>}{!loading && !comments.length && <p className="community-comment-empty">Chưa có bình luận. Cùng bắt đầu trao đổi nhé.</p>}{comments.length<total && <button className="community-load-more" disabled={loading} onClick={()=>void load(page+1)}>Xem thêm bình luận</button>}
 {user?<form className="community-comment-form" onSubmit={event=>{event.preventDefault();void publish()}}><MentionInput id={`comment-${postId}`} label="Viết bình luận" value={content} onChange={setContent} onMention={person=>setMentions(previous=>[...previous.filter(item=>item.id!==person.id),person])} disabled={busy}/><button type="submit" disabled={busy || !content.trim()}><Send size={15}/>Gửi bình luận</button></form>:<button className="community-load-more" onClick={()=>requestLogin()}>Đăng nhập để bình luận</button>}
 </div>}</div>
}
