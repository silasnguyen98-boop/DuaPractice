import {useEffect, useRef, useState} from 'react'
import {ArrowRight, Check, X} from 'lucide-react'
import CompanionArt from './CompanionArt'
import catalog from './duaStarterCatalog.json'
import './CafeStarter.css'

export default function StarterPet({onClaim}: {onClaim: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const popup = dialog.current
    popup?.showModal()
    return () => popup?.close()
  }, [])

  async function claim() {
    if (busy || !selected) return
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/shop/starter-pet', {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({species: selected}),
      })
      const value = await response.json()
      if (!response.ok) throw Error(value.error ?? 'Chưa đón được bé. Bạn thử lại nhé.')
      window.dispatchEvent(new Event('datalab-shop-changed'))
      onClaim()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Chưa kết nối được. Bạn thử lại nhé.')
      setBusy(false)
    }
  }

  return <dialog
    className="cafe-drink-menu cafe-starter"
    ref={dialog}
    aria-labelledby="cafe-starter-title"
    onCancel={event => {
      event.preventDefault()
      if (!busy) window.location.assign('/shop')
    }}
  >
    <header className="cafe-starter-header">
      <h2 id="cafe-starter-title">Chọn một bé Dứa</h2>
      <a className="cafe-starter-close" href="/shop" aria-label="Về Tiệm DUA"><X size={19}/></a>
    </header>
    <div className="cafe-starter-options" role="group" aria-label="Hai bé Dứa khởi đầu">
      {catalog.starters.map(pet => {
        const isSelected = selected === pet.id
        return <button
          type="button" className="cafe-starter-option" key={pet.id}
          aria-pressed={isSelected} disabled={busy} onClick={() => setSelected(pet.id)}
        >
          <span className="cafe-starter-stage">
            <CompanionArt species={pet.id} mood={isSelected ? 'happy' : 'idle'} animated={false}/>
          </span>
          <strong>{pet.name}{isSelected && <Check size={12} aria-hidden="true"/>}</strong>
        </button>
      })}
    </div>
    {error && <p className="cafe-menu-error" role="alert">{error}</p>}
    <button type="button" className="cafe-menu-confirm cafe-starter-confirm" disabled={busy || !selected} onClick={() => void claim()}>
      {busy ? 'Đang đón bé…' : 'Vào Tiệm Trà'}<ArrowRight size={17} aria-hidden="true"/>
    </button>
  </dialog>
}
