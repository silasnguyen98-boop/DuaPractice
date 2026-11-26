import './CommunityGroupLink.css'

export default function CommunityGroupLink({compact=false}:{compact?:boolean}={}){
 return <a className={`community-group-link${compact?' is-compact':''}`} href="https://www.facebook.com/groups/duaeducommunity" target="_blank" rel="noopener noreferrer" aria-label="Tham gia nhóm học tập Facebook ↗"><span className="community-group-facebook" aria-hidden="true">f</span>{compact?<span>Tham gia nhóm học tập Facebook ↗</span>:<span>Tham gia nhóm học tập <strong>Facebook ↗</strong></span>}</a>
}
