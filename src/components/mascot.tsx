import { useEffect, useState } from 'react'
import { ANIMALS, type AccessoryId, type AnimalId, type ItemId, type Reward } from '../data/demo'

// Poses dibujadas para cada animal. "idle" muestra el look puesto (o el saludo si no tiene).
export type Pose = 'idle' | 'saludo' | 'festejo' | 'pensando' | 'ups' | 'baile' | 'moneda' | 'corre' | 'ok'
const POSES: Exclude<Pose, 'idle'>[] = ['saludo', 'festejo', 'pensando', 'ups', 'baile', 'moneda', 'corre', 'ok']

const IMG = (n: string) => `${import.meta.env.BASE_URL}img/${n}.webp`
export const lookSrc = (animal: AnimalId, look: AccessoryId) => IMG(`look-${animal}-${look}`)
export const itemSrc = (item: ItemId) => IMG(`item-${item}`)
export const poseSrc = (animal: AnimalId, pose: Exclude<Pose, 'idle'>) => IMG(`pose-${animal}-${pose}`)
export const rewardSrc = (r: Pick<Reward, 'kind' | 'id'>, animal: AnimalId) => (r.kind === 'look' ? lookSrc(animal, r.id as AccessoryId) : itemSrc(r.id as ItemId))

// Precarga las poses del animal la primera vez que aparece, para que los gestos no parpadeen
const preloaded = new Set<AnimalId>()
function preload(animal: AnimalId) {
  if (preloaded.has(animal) || typeof window === 'undefined') return
  preloaded.add(animal)
  POSES.forEach((p) => {
    const i = new Image()
    i.src = poseSrc(animal, p)
  })
}

export function ItemImg({ id, className = '' }: { id: ItemId; className?: string }) {
  return <img src={itemSrc(id)} alt="" draggable={false} className={`object-contain ${className}`} />
}

export function Mascot({
  animal = 'capibara',
  pose = 'idle',
  equipped = [],
  size = 160,
  name,
  float = false,
  bump = 0,
  onTap,
  badges: _badges = true,
  item = null,
}: {
  animal?: AnimalId
  pose?: Pose
  equipped?: AccessoryId[]
  size?: number
  name?: string
  float?: boolean
  bump?: number
  onTap?: () => void
  badges?: boolean
  item?: ItemId | null
}) {
  const a = ANIMALS.find((x) => x.id === animal) ?? ANIMALS[0]
  const look = equipped[0]
  const src = pose === 'idle' ? (look ? lookSrc(animal, look) : poseSrc(animal, 'saludo')) : poseSrc(animal, pose)
  useEffect(() => preload(animal), [animal])
  const [anim, setAnim] = useState('')
  // Cada vez que cambia el gesto (o se lo toca), se mueve
  useEffect(() => {
    const cls = pose === 'idle' ? '' : 'anim-pop'
    setAnim(bump > 0 && !cls ? 'anim-jump' : cls)
    const t = setTimeout(() => setAnim(''), 900)
    return () => clearTimeout(t)
  }, [pose, bump, animal])

  const label = `${name ?? a.name}, ${a.name.toLowerCase()}${look ? ` con ${look}` : ''}${item ? ` y ${item}` : ''}`
  const body = (
    <span className="relative flex h-full w-full items-end justify-center">
      <span aria-hidden className="absolute bottom-0 h-[7%] w-[55%] rounded-[50%] bg-ink/10 blur-[2px]" />
      <span className={`relative flex h-full w-full items-end justify-center ${float && !anim ? 'anim-breathe' : ''}`}>
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          className={`relative max-h-full max-w-full select-none object-contain ${anim}`}
          style={{ transformOrigin: '50% 100%' }}
        />
      </span>
      {item && size >= 70 && (
        // El objeto elegido va al lado del personaje, apoyado en el piso
        <ItemImg
          id={item}
          className="pointer-events-none absolute bottom-[1%] right-[-4%] h-[38%] w-[38%] rotate-[-8deg] drop-shadow-[0_3px_2px_rgba(45,42,62,0.18)]"
        />
      )}
    </span>
  )
  const style = { width: size, height: size }
  if (onTap)
    return (
      <button type="button" onClick={onTap} className="relative shrink-0 rounded-3xl" style={style} aria-label={`Tocar a ${label}`}>
        {body}
      </button>
    )
  return (
    <span role="img" aria-label={label} className="relative inline-block shrink-0" style={style}>
      {body}
    </span>
  )
}
