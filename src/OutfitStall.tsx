import {useEffect, useState} from 'react'
import {ChevronLeft, ChevronRight, Coins} from 'lucide-react'
import {type OutfitPieces, type OutfitSlot, wornPieces} from '../shared/data-outfits.mjs'
import CompanionArt from './CompanionArt'
import {OutfitPiecePreview} from './OutfitPieceArt'
import type {Companion} from './LearningCompanion'
import {formatDua} from './duaCurrency.mjs'
import catalog from './duaStarterCatalog.json'
import './OutfitStall.css'

const categories = [
  {slot: 'top', label: 'Áo'},
  {slot: 'bottom', label: 'Quần'},
  {slot: 'accessory', label: 'Phụ kiện'},
  {slot: 'hair', label: 'Tóc'},
] as const

type Item = {id: string; name: string; price: number | null; enabled: boolean}
type FittingPet = {cardId: string; species: string}
type Props = {
  pet?: FittingPet
  baseStyle?: string
  outfits: Companion['outfits']
  items: Item[]
  owned: Set<string>
  coins: number
  busy: boolean
  onBuy: (id: string, cardId: string) => void
  onEquip: (outfit: string | null, slot: OutfitSlot, cardId: string) => void
}

function outfitPageSize() {
  if (typeof window === 'undefined') return 4
  if (window.matchMedia('(min-width: 1100px)').matches) return 8
  return window.matchMedia('(min-width: 820px)').matches ? 6 : 4
}

export default function OutfitStall({pet, baseStyle, outfits, items, owned, coins, busy, onBuy, onEquip}: Props) {
  const [pageSize, setPageSize] = useState(outfitPageSize)
  const [page, setPage] = useState(0)
  useEffect(() => {
    const queries = [window.matchMedia('(min-width: 820px)'), window.matchMedia('(min-width: 1100px)')]
    const update = () => {
      setPageSize(outfitPageSize())
      setPage(0)
    }
    queries.forEach(query => query.addEventListener('change', update))
    return () => queries.forEach(query => query.removeEventListener('change', update))
  }, [])
  const [slot, setSlot] = useState<OutfitSlot>('top')
  const [trying, setTrying] = useState<OutfitPieces>({})
  const cardId = pet?.cardId
  const equipped = wornPieces(cardId ? outfits?.[cardId] : undefined)
  const preview = {...equipped, ...trying}
  const trialNames = categories.flatMap(({slot}) => {
    const id = trying[slot]
    const item = id !== equipped[slot] && items.find(item => item.id === id)
    return item ? [item.name] : []
  })
  function tryItem(id: string) {
    setTrying(previous => ({...previous, [slot]: id}))
  }
  function clearCurrentTrial() {
    setTrying(previous => {
      const next = {...previous}
      delete next[slot]
      return next
    })
  }
  const products = items.filter(item => catalog.outfits.some(clothing => clothing.id === item.id && clothing.slot === slot))

  const pageCount = Math.ceil(products.length / pageSize)
  const currentPage = Math.min(page, Math.max(0, pageCount - 1))
  const visibleProducts = products.slice(currentPage * pageSize, (currentPage + 1) * pageSize)

  return <section className="outfit-stall" aria-label="Trang phục Biệt Đội Data">
    <h2>Sạp trang phục</h2>
    <div className="outfit-fitting">
      <div className="outfit-stage" role="img" aria-label={pet?'Bé Dứa của bạn':'Bé Dứa mẫu'}>
        <CompanionArt species={pet?.species??'data-starter-lime'} outfit={preview}/>
      </div>
    </div>

    <div className="outfit-toolbar">
      <div className="outfit-fitting-details">
        <p className="outfit-sample-note">{pet?'Dứa của bạn':'Bé Dứa mẫu'}</p>
        {baseStyle&&<p className="outfit-base-style">Trang phục gốc <strong>{baseStyle}</strong></p>}
        {trialNames.length>0&&<div className="outfit-fitting-actions">
          <span role="status">Đang ướm thử <strong>{trialNames.join(' · ')}</strong></span>
          <button type="button" onClick={()=>setTrying({})}>{cardId?'Về đồ đang mặc':'Bỏ đồ thử'}</button>
        </div>}
      </div>
      <div className="outfit-shelf-controls">
        <nav className="outfit-categories" aria-label="Loại trang phục">
          {categories.map(category => <button key={category.slot} type="button"
            aria-pressed={slot === category.slot} onClick={() => {setSlot(category.slot);setPage(0)}}
          >{category.label}</button>)}
        </nav>
        {pageCount>1&&<nav className="outfit-paging" aria-label="Trang kệ đồ">
          <button type="button" aria-label="Trang trước" disabled={currentPage===0} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={16}/></button>
          <span role="status" aria-label={`Trang ${currentPage+1} trên ${pageCount}`}>{currentPage+1} / {pageCount}</span>
          <button type="button" aria-label="Trang sau" disabled={currentPage===pageCount-1} onClick={()=>setPage(currentPage+1)}><ChevronRight size={16}/></button>
        </nav>}
      </div>
    </div>
    <div className="outfit-shelf">
      {visibleProducts.map(item => {
        const clothing = catalog.outfits.find(piece => piece.id === item.id)!
        const wearing = equipped[slot] === item.id
        const bought = owned.has(item.id)
        return <article key={item.id} className="outfit-item">
          <button type="button" className="outfit-try" aria-pressed={preview[slot] === item.id}
            disabled={busy} onClick={() => tryItem(item.id)} aria-label={`Ướm thử ${item.name}`}
          >
            <span className="outfit-item-art">
              <OutfitPiecePreview item={clothing}/>
            </span>
            <strong>{item.name}</strong>
            <small>{wearing ? 'Đang mặc' : 'Ướm thử'}</small>
          </button>
          <div className="outfit-item-actions">
            {!bought && item.price !== null && <span><Coins size={14}/>{formatDua(item.price)} DUA</span>}
            {bought ? <button type="button" disabled={!cardId || busy}
              onClick={() => {if(cardId){clearCurrentTrial();onEquip(wearing ? null : item.id, slot, cardId)}}}
            >{wearing ? 'Tháo' : 'Mặc'}</button> : <button type="button"
              disabled={!cardId || busy || !item.enabled || item.price===null || coins<item.price}
              onClick={() => {if(cardId){tryItem(item.id);onBuy(item.id,cardId)}}}
            >Mua</button>}
          </div>
        </article>
      })}
    </div>
  </section>
}
