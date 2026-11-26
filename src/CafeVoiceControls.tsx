import {LogOut,Mic,MicOff,Volume2,VolumeX} from 'lucide-react'
import type useCafeVoice from './useCafeVoice'
import './CafeVoiceControls.css'
export default function CafeVoiceControls({voice}:{voice:ReturnType<typeof useCafeVoice>}){
 const active=voice.state==='on'||voice.state==='muted'
 return <div className="cafe-voice-controls" data-voice-state={voice.state}>
  <button type="button" className={`cafe-listen-toggle ${voice.listening?'is-on':''}`} aria-label={voice.listening?'Tắt nghe':'Bật nghe'} aria-pressed={voice.listening} title={voice.listening?'Tắt tiếng người cùng bàn, giữ nguyên mic':'Nghe người cùng bàn, không cần bật mic'} disabled={!voice.available||voice.state==='joining'} onClick={()=>void voice.toggleListening()}>{voice.listening?<Volume2 size={15}/>:<VolumeX size={15}/>}<span>{voice.listening?'Đang nghe':'Bật nghe'}</span></button>
  <button type="button" className={`cafe-mic-toggle ${voice.state==='on'?'is-on':''}`} aria-label={voice.state==='joining'?'Đang mở mic':voice.state==='on'?'Tắt mic':'Bật mic'} aria-pressed={voice.state==='on'} title={!voice.available?'Ngồi vào bàn để trò chuyện bằng mic':active?`${voice.connected} bạn đã kết nối âm thanh trong bàn`:'Người cùng bàn bật nghe sẽ nghe bạn nói'} disabled={!voice.available||voice.state==='joining'} onClick={()=>void voice.toggle()}>{voice.state==='on'?<Mic size={15}/>:<MicOff size={15}/>}<span>{voice.state==='joining'?'Đang mở…':voice.state==='on'?'Mic bật':voice.state==='muted'?'Mic tắt':'Bật mic'}</span>{active&&<small>{voice.connected}</small>}</button>
  {active&&<button type="button" aria-label="Rời trò chuyện âm thanh" title="Rời âm thanh và tắt microphone" onClick={voice.stop}><LogOut size={14}/></button>}
  {voice.error&&<p className="cafe-voice-error" role="alert">{voice.error}</p>}
  {voice.audioBlocked&&<button type="button" aria-label="Bật tiếng trò chuyện" onClick={voice.playRemote}><Volume2 size={15}/><span>Bật tiếng</span></button>}
 </div>
}
