import {Gem,Sparkles} from 'lucide-react'
import './RewardChest.css'

export default function ChestArt({tier,open=false}:{tier:'wood'|'silver'|'gold'|'diamond';open?:boolean}){
 return <span className="mission-chest-art" data-tier={tier} data-open={open||undefined} aria-hidden="true">
  <span className="mission-chest-glow"/><span className="mission-chest-base"/><span className="mission-chest-lid"/>
  <span className="mission-chest-lock">{tier==='diamond'?<Gem/>:<span/>}</span>
  <Sparkles className="mission-chest-sparkles"/>
 </span>
}
