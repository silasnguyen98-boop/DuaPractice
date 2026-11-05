import {CommunityMissionCard} from './CommunityMissionCard'
import {useCallback, useEffect, useState} from 'react'
import {ArrowUpRight, MessageCircle, Send, Trash2} from 'lucide-react'
import AppNavigation from './AppNavigation'
import {useAuth} from './authState'
import type {LearningRoute} from './routeModel'
import './CommunityPage.css'
import MentionInput,{CommunityText,type Mention} from './CommunityMentions'
import CommunityInteractions from './CommunityInteractions'

type Post = {id:number; authorId:string; authorName:string; content:string; createdAt:number;mentions?:Mention[];likeCount?:number;liked?:boolean;commentCount?:number}
export default function CommunityPage({language, onLanguage, onSection}: {language:LearningRoute['language']; onLanguage:(language:LearningRoute['language']) => void; onSection:(section:LearningRoute['section']) => void}) {
  const {user, requestLogin}=useAuth()
  const [posts,setPosts]=useState<Post[]>([])
  const [content,setContent]=useState('')
  const [mentions,setMentions]=useState<Mention[]>([])
  const [page,setPage]=useState(0)
  const [total,setTotal]=useState(0)
  const [loading,setLoading]=useState(true)
  const [saving,setSaving]=useState(false)
  const [error,setError]=useState('')
  const [notice,setNotice]=useState('')
  const load=useCallback(async(next:number,signal?:AbortSignal)=>{
    try{
      const response=await fetch(`/api/community/posts?page=${next}`,{credentials:'same-origin',signal})
      const data=await response.json()
      if(!response.ok) throw new Error(data.error || 'Chưa tải được bài đăng.')
      setError('')
      setPosts(previous=>next===1?data.items:[...previous,...data.items.filter((item:Post)=>!previous.some(post=>post.id===item.id))]);setPage(next);setTotal(data.total)
    }catch(failure){if(!signal?.aborted)setError(failure instanceof Error?failure.message:'Chưa tải được bài đăng.')}
    finally{if(!signal?.aborted)setLoading(false)}
  },[])
  useEffect(()=>{const controller=new AbortController();void load(1,controller.signal);return()=>controller.abort()},[load,user?.id])
  async function publish(){
    if(!user){requestLogin();return}
    setSaving(true);setError('');setNotice('')
    try{
      const response=await fetch('/api/community/posts',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({content,mentions:mentions.map(item=>item.id)})})
      const data=await response.json();if(!response.ok)throw new Error(data.error || 'Chưa đăng được bài. Vui lòng thử lại.')
      setContent('');setMentions([]);setNotice('Đã đăng chia sẻ của bạn.');await load(1)
    }catch(failure){setError(failure instanceof Error?failure.message:'Chưa đăng được bài.')}
    finally{setSaving(false)}
  }
  async function remove(post:Post){
    if(!window.confirm('Xóa bài đăng này khỏi cộng đồng?'))return
    setSaving(true);setError('');setNotice('')
    try{
      const response=await fetch('/api/community/posts',{method:'DELETE',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:post.id})})
      if(!response.ok){const data=await response.json();throw new Error(data.error || 'Chưa xóa được bài đăng.')}
      setNotice('Đã xóa bài đăng.');await load(1)
    }catch(failure){setError(failure instanceof Error?failure.message:'Chưa xóa được bài đăng.')}
    finally{setSaving(false)}
  }
  return <div className="app-shell general-shell"><AppNavigation section="community" language={language} onLanguage={onLanguage} onSection={onSection} trail="Cộng đồng"/>
    <main className="community-main"><CommunityMissionCard/><section className="community-panel" aria-labelledby="community-title">
      <header className="community-heading"><h1 id="community-title">Cùng học Data, cùng phát triển</h1><p>Chia sẻ hành trình học Data, đặt câu hỏi và gửi góp ý cùng cộng đồng DUA DataLab.</p></header>
      <div className="community-group-buttons"><a href="https://zalo.me/g/jklouwyv60291ncrfcq6" target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>Nhóm Zalo hỗ trợ<ArrowUpRight size={14}/></a><a href="https://www.facebook.com/groups/duaeducommunity" target="_blank" rel="noopener noreferrer"><span className="community-facebook-mark" aria-hidden="true">f</span>Cộng đồng Facebook học tập<ArrowUpRight size={14}/></a></div>
      {error && <div className="community-message" role="alert">{error}<button type="button" disabled={loading} onClick={()=>{setLoading(true);setError('');void load(page || 1)}}>Tải lại bài đăng</button></div>}{notice && <p className="community-notice" role="status">{notice}</p>}
      <section className="community-feed" aria-labelledby="community-feed-title" aria-busy={loading}><header><h2 id="community-feed-title">Chia sẻ từ cộng đồng</h2><span>{total} bài đăng</span></header>
      <form className="community-composer" onSubmit={event=>{event.preventDefault();void publish()}}>
        <MentionInput id="community-content" label="Bạn muốn chia sẻ điều gì?" value={content} onChange={setContent} onMention={person=>setMentions(previous=>[...previous.filter(item=>item.id!==person.id),person])} disabled={!user || saving} rows={4}/>
        <div className="community-composer-footer"><span>{user?'Bài đăng và tên của bạn sẽ hiển thị công khai.':'Đăng nhập để chia sẻ với cộng đồng.'}</span>{user?<button type="submit" disabled={saving || !content.trim()}><Send size={15}/>{saving?'Đang xử lý…':'Đăng chia sẻ'}</button>:<button type="button" onClick={()=>requestLogin()}>Đăng nhập để chia sẻ</button>}</div>
      </form>

        {!loading && !error && posts.length===0 && <div className="community-empty"><MessageCircle size={28}/><h3>Cùng bắt đầu cuộc trò chuyện</h3><p>Chia sẻ điều bạn đang học hoặc một câu hỏi để cộng đồng cùng trao đổi nhé.</p></div>}
        {posts.map(post=><article className="community-post" key={post.id}><header><span className="community-avatar" aria-hidden="true">{post.authorName?.trim().slice(0,1).toUpperCase() || 'D'}</span><div><h3>{post.authorName || 'Học viên DUA DataLab'}</h3><time dateTime={new Date(post.createdAt).toISOString()}>{new Date(post.createdAt).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}</time></div>{user && (user.id===post.authorId || user.role==='admin') && <button className="community-delete" type="button" aria-label={`Xóa bài đăng của ${post.authorName}`} disabled={saving} onClick={()=>void remove(post)}><Trash2 size={16}/></button>}</header><p><CommunityText content={post.content} mentions={post.mentions}/></p><CommunityInteractions postId={post.id} likeCount={post.likeCount} liked={post.liked} commentCount={post.commentCount} onReactions={value=>setPosts(previous=>previous.map(item=>item.id===post.id?{...item,...value}:item))}/></article>)}
        {loading && <p role="status">Đang tải chia sẻ…</p>}{posts.length<total && <button className="community-load-more" disabled={loading || saving} onClick={()=>{setLoading(true);setError('');void load(page+1)}}>Xem thêm chia sẻ</button>}
      </section>
    </section></main>
  </div>
}
