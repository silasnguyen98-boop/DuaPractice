import {memo, useEffect, useRef} from 'react'
import CompanionArt from './CompanionArt'
import {cafeGuestPresent} from './cafeGuestActivity'
import {cafeWalkIsClear,cafeWalkPoint} from '../shared/pet-cafe.mjs'
import './CafeGuests.css'

const guests = [
  {name: 'Mai Anh', species: 'cat', x: 39, y: 32},
  {name: 'Minh Khang', species: 'sprout', x: 48, y: 35},
  {name: 'Ngọc Linh', species: 'cat', x: 60, y: 35},
  {name: 'Gia Hân', species: 'rabbit', x: 17, y: 35},
  {name: 'Hoàng Nam', species: 'bear', x: 82, y: 37},
  {name: 'Bảo Trân', species: 'sprout', x: 40, y: 44},
  {name: 'Quốc Huy', species: 'otter', x: 59, y: 45},
  {name: 'Khánh Vy', species: 'rabbit', x: 17, y: 53},
  {name: 'Tuệ Minh', species: 'cat', x: 32, y: 55},
  {name: 'An Nhiên', species: 'sprout', x: 42, y: 53},
  {name: 'Đức Anh', species: 'capybara', x: 61, y: 55},
  {name: 'Thanh Hà', species: 'sprout', x: 77, y: 54},
  {name: 'Phương Thảo', species: 'cat', x: 38, y: 62},
  {name: 'Nhật Minh', species: 'bear', x: 56, y: 64},
  {name: 'Hải Yến', species: 'cat', x: 47, y: 73},
  {name: 'Thiên Phúc', species: 'otter', x: 59, y: 81},
  {name: 'Linh Chi', species: 'cat', x: 40, y: 84},
]

function Guest({guest}: {guest: typeof guests[number]}) {
  const {name,species}=guest
  const {x,y}=cafeWalkPoint(guest)
  const character = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = character.current
    if (!element) return
    const world=element.closest<HTMLElement>('.pet-room-board')
    if(!world)return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    let currentX = 0
    let currentY = 0
    const random = (min: number, max: number) => min + Math.random() * (max - min)
    const resting = [1.8, 1, 1.35, 0.75][Math.floor(x) % 4]
    const stride = 24 + (y % 5) * 3
    const pause = () => {
      const linger = Math.random() < 0.24
      timer = window.setTimeout(walk, resting * (linger ? random(20000, 38000) : random(3500, 14500)))
    }

    function walk() {
      if (!element || reducedMotion.matches || document.hidden) {
        pause()
        return
      }
      if (Math.random() < 0.22) {
        element.style.setProperty('--pet-facing', Math.random() < 0.5 ? '1' : '-1')
        pause()
        return
      }
      const targetX = random(-stride, stride)
      const targetY = random(-stride / 2, stride / 2)
      const nextX = Math.hypot(targetX - currentX, targetY - currentY) < 16
        ? (currentX > 0 ? -24 : 24)
        : targetX
      const width=world!.clientWidth,height=world!.clientHeight
      const point=(px:number,py:number)=>({x:x+100*px/width,y:y+100*py/height})
      if(!width||!height||!cafeWalkIsClear(point(currentX,currentY),point(nextX,targetY))){
        pause()
        return
      }
      const stepTime = random(270, 530)
      const duration = Math.hypot(nextX - currentX, targetY - currentY) * (stepTime / 14)
      element.style.setProperty('--guest-step-time', `${stepTime}ms`)
      element.style.setProperty('--pet-facing', nextX > currentX ? '1' : '-1')
      element.style.transitionDuration = `${duration}ms`
      element.classList.add('is-strolling')
      element.style.transform = `translate(${nextX}px, ${targetY}px)`
      currentX = nextX
      currentY = targetY
      timer = window.setTimeout(() => {
        element.classList.remove('is-strolling')
        pause()
      }, duration)
    }

    timer = window.setTimeout(walk, random(2000, 14500))
    return () => window.clearTimeout(timer)
  }, [x, y])

  return <div
    className="pet-room-player cafe-guest"
    style={{left: `${x}%`, top: `${y}%`, zIndex: Math.round(y)}}
    role="group"
    aria-label={name}
  >
    <div
      className="cafe-guest-character"
      ref={character}
      onPointerDown={event => event.stopPropagation()}
      onPointerUp={event => event.stopPropagation()}
    >
      <div className="pet-room-avatar"><CompanionArt species={species} animated={false}/></div>
      <span className="pet-room-name"><span>{name}</span></span>
    </div>
  </div>
}

export default memo(function CafeGuests({minute}: {minute: number}) {
  return <div className="cafe-guests" role="group" aria-label="Khách mô phỏng của Tiệm Trà">
    {guests.filter((_, index) => cafeGuestPresent(index, minute * 60000)).map(guest => <Guest key={guest.name} guest={guest}/>)}
  </div>
})
