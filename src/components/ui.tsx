import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bike,
  BookOpen,
  Check,
  ChevronLeft,
  Delete,
  Eye,
  EyeOff,
  Gamepad2,
  Gift,
  Lock,
  Plane,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { type AccessoryId, type AnimalId, type Movement } from '../data/demo'
import { Mascot, type Pose } from './mascot'
import { money, shortDate, useStore } from '../state/store'

/* ---------------- Botón con relieve ---------------- */

type Variant = 'coral' | 'teal' | 'coin' | 'white' | 'ghost' | 'danger' | 'mint' | 'lilac'

const VARIANTS: Record<Variant, string> = {
  // coral con texto oscuro: el blanco sobre coral no llega a AA
  coral: 'bg-coral text-ink shadow-[0_5px_0_#B93A26]',
  teal: 'bg-teal text-white shadow-[0_5px_0_#0E463F]',
  coin: 'bg-coin text-ink shadow-[0_5px_0_#C98F12]',
  mint: 'bg-mint text-teal-dark shadow-[0_5px_0_#8EDBBE]',
  lilac: 'bg-lilac text-lilac-ink shadow-[0_5px_0_#BBA5F2]',
  white: 'bg-white text-ink border-2 border-line shadow-[0_4px_0_#D5DCD9]',
  ghost: 'bg-transparent text-teal-dark',
  danger: 'bg-white text-coral-dark border-2 border-coral-soft shadow-[0_4px_0_#F3C9C0]',
}

export function Button3D({
  variant = 'coral',
  icon: Icon,
  children,
  className = '',
  size = 'lg',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: LucideIcon; size?: 'lg' | 'md' }) {
  const sizes = size === 'lg' ? 'min-h-14 px-6 text-lg' : 'min-h-12 px-4 text-base'
  return (
    <button
      type="button"
      {...rest}
      className={`btn-3d inline-flex items-center justify-center gap-2 rounded-2xl font-display font-semibold tracking-wide disabled:opacity-50 disabled:shadow-none ${sizes} ${VARIANTS[variant]} ${className}`}
    >
      {Icon && <Icon aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />}
      {children}
    </button>
  )
}

/* ---------------- Moneda 121 (identificador de marca) ---------------- */

export function Coin121({ size = 36, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="Capicoin">
      <circle cx="32" cy="34" r="28" fill="#C98F12" />
      <circle cx="32" cy="30" r="28" fill="#FFC845" />
      <circle cx="32" cy="30" r="21" fill="none" stroke="#E0A820" strokeWidth="3" />
      <text x="32" y="38" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="27" fill="#5A3B00">
        C
      </text>
    </svg>
  )
}

export function Logo({ light = false, sub }: { light?: boolean; sub?: string }) {
  return (
    <div className="flex items-center gap-2">
      <img src={`${import.meta.env.BASE_URL}img/capicua-logo.jpeg`} alt="" className="size-10 rounded-xl object-cover object-[center_42%] ring-2 ring-white/70" />
      <span className={`font-display text-2xl font-bold ${light ? 'text-white' : 'text-teal-dark'}`}>Capicúa</span>
      {sub && <span className="rounded-full bg-lilac px-2.5 py-0.5 font-display text-sm font-semibold text-lilac-ink">{sub}</span>}
    </div>
  )
}

/* ---------------- Personaje (ilustraciones de referencia) ---------------- */

export function MascotSlot({
  animal = 'capibara',
  name,
  size = 160,
  equipped = [],
  float = false,
  pose = 'idle',
  bump = 0,
  onTap,
}: {
  animal?: AnimalId
  name?: string
  size?: number
  equipped?: AccessoryId[]
  float?: boolean
  showLabel?: boolean
  pose?: Pose
  bump?: number
  onTap?: () => void
}) {
  return <Mascot animal={animal} name={name} size={size} equipped={equipped} float={float} pose={pose} bump={bump} onTap={onTap} />
}

/* ---------------- Burbuja de diálogo del personaje ---------------- */

export function SpeechBubble({ children, tone = 'white' }: { children: ReactNode; tone?: 'white' | 'coin' | 'teal' | 'lilac' }) {
  const tones = { white: 'bg-white text-ink', coin: 'bg-coin-soft text-ink', teal: 'bg-teal-soft text-ink', lilac: 'bg-lilac text-ink' }
  return (
    <div className={`relative rounded-2xl px-4 py-3 text-base font-semibold leading-snug shadow-sm ${tones[tone]}`} aria-live="polite">
      {children}
    </div>
  )
}

/* ---------------- Escuchar en voz alta ---------------- */

export function SpeakButton({ text, className = '' }: { text: string; className?: string }) {
  const can = typeof window !== 'undefined' && 'speechSynthesis' in window
  if (!can) return null
  return (
    <button
      type="button"
      onClick={() => {
        window.speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(text)
        u.lang = 'es-AR'
        u.rate = 0.9
        window.speechSynthesis.speak(u)
      }}
      className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-teal-dark shadow-[0_3px_0_#D5DCD9] ring-2 ring-line ${className}`}
      aria-label="Escuchar en voz alta"
      title="Escuchar"
    >
      <Volume2 aria-hidden className="size-6" />
    </button>
  )
}

/* ---------------- Barra de progreso ---------------- */

export function ProgressBar({
  value,
  max,
  color = '#FFC845',
  track = 'rgba(0,0,0,0.08)',
  height = 14,
  label,
}: {
  value: number
  max: number
  color?: string
  track?: string
  height?: number
  label: string
}) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className="w-full overflow-hidden rounded-full"
      style={{ height, background: track }}
    >
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

/* ---------------- Chip de estadística ---------------- */

export function StatChip({ icon: Icon, value, label, tone = 'coral' }: { icon: LucideIcon; value: ReactNode; label: string; tone?: 'coral' | 'coin' | 'teal' }) {
  const tones = {
    coral: 'bg-coral-soft text-coral-dark',
    coin: 'bg-coin-soft text-butter-ink',
    teal: 'bg-teal-soft text-teal-dark',
  }
  return (
    <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${tones[tone]}`} title={label}>
      <Icon aria-hidden className="size-5" strokeWidth={2.5} />
      <span className="font-display text-lg font-semibold leading-none">{value}</span>
      <span className="sr-only">{label}</span>
    </div>
  )
}

/* ---------------- Tarjeta de saldo (app Familia) ---------------- */

export function BalanceCard({
  title,
  amount,
  goalName,
  goalAmount,
  footer,
}: {
  title: string
  amount: number
  goalName?: string
  goalAmount?: number
  variant?: 'kid' | 'adult'
  footer?: ReactNode
}) {
  const { s, d } = useStore()
  const hidden = s.hideBalance
  return (
    <section aria-label={title} className="relative overflow-hidden rounded-3xl bg-lilac p-5 text-ink shadow-[0_6px_0_#BBA5F2]">
      <div className="relative flex items-center justify-between">
        <p className="flex items-center gap-2 text-base font-bold text-ink-soft">{title}</p>
        <button
          type="button"
          onClick={() => d({ type: 'toggleHide' })}
          className="grid size-11 place-items-center rounded-xl bg-white/60 text-ink hover:bg-white/80"
          aria-label={hidden ? 'Mostrar monto' : 'Ocultar monto'}
          aria-pressed={hidden}
        >
          {hidden ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
        </button>
      </div>
      <p className="relative mt-1 font-display text-[2.6rem] font-semibold leading-tight tabular-nums">{hidden ? '•••••• capicoins' : money(amount)}</p>
      {goalName && goalAmount ? (
        <div className="relative mt-3">
          <div className="mb-1.5 flex items-center justify-between text-sm font-bold text-ink-soft">
            <span className="flex items-center gap-1.5">
              <Trophy aria-hidden className="size-4" /> {goalName}
            </span>
            <span>{hidden ? '••' : `${Math.min(100, Math.round((amount / goalAmount) * 100))}%`}</span>
          </div>
          <ProgressBar value={amount} max={goalAmount} color="#9B82E0" track="rgba(255,255,255,0.7)" label={`Progreso hacia ${goalName}`} />
        </div>
      ) : null}
      {footer && <div className="relative mt-3">{footer}</div>}
    </section>
  )
}

/* ---------------- Frasco de la alcancía (app Chicos: solo para mirar) ---------------- */

export function JarCard({ amount, goalName, goalAmount, title = 'Mi alcancía', compact = false }: { amount: number; goalName?: string; goalAmount?: number; title?: string; compact?: boolean }) {
  const pct = goalAmount ? Math.min(1, amount / goalAmount) : 0.5
  const coins = Math.max(1, Math.round(pct * 9))
  return (
    <section aria-label={title} className="relative overflow-hidden rounded-[28px] bg-mint p-4 shadow-[0_6px_0_#8EDBBE]">
      <div className="flex items-center gap-4">
        <Jar pct={pct} coins={coins} size={compact ? 86 : 104} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-ink-soft">{title}</p>
          <p className="font-display text-[2rem] font-semibold leading-tight text-ink tabular-nums">{money(amount)}</p>
          {goalName && goalAmount ? (
            <>
              <p className="mt-1 flex items-center gap-1.5 truncate text-sm font-bold text-ink">
                <Trophy aria-hidden className="size-4 shrink-0" /> {goalName} · {Math.round(pct * 100)}%
              </p>
              <div className="mt-1.5">
                <ProgressBar value={amount} max={goalAmount} color="#FF8A73" track="rgba(255,255,255,0.75)" height={12} label={`Progreso hacia ${goalName}`} />
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function Jar({ pct, coins, size }: { pct: number; coins: number; size: number }) {
  const fillTop = 92 - pct * 58
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="shrink-0">
      <defs>
        <clipPath id="jar-in">
          <path d="M26 30 h48 c6 0 10 5 10 11 v42 c0 7-6 12-13 12 H29 c-7 0-13-5-13-12 V41 c0-6 4-11 10-11z" />
        </clipPath>
      </defs>
      <rect x="30" y="14" width="40" height="12" rx="5" fill="#FFADC6" />
      <rect x="27" y="22" width="46" height="9" rx="4" fill="#FF8FB0" />
      <path d="M26 30 h48 c6 0 10 5 10 11 v42 c0 7-6 12-13 12 H29 c-7 0-13-5-13-12 V41 c0-6 4-11 10-11z" fill="#FFFFFF" fillOpacity="0.75" stroke="#8EDBBE" strokeWidth="3" />
      <g clipPath="url(#jar-in)">
        <rect x="10" y={fillTop} width="80" height="100" fill="#FFE9A8" />
        {Array.from({ length: coins }).map((_, i) => {
          const row = Math.floor(i / 3)
          const col = i % 3
          return (
            <g key={i} transform={`translate(${32 + col * 18 + (row % 2) * 6} ${86 - row * 13})`}>
              <ellipse rx="8" ry="5" fill="#E0A820" />
              <ellipse rx="8" ry="5" cy="-2" fill="#FFC845" />
            </g>
          )
        })}
      </g>
      <path d="M30 40 v30" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.9" />
    </svg>
  )
}

/* ---------------- Nodo del camino ---------------- */

export type NodeState = 'done' | 'current' | 'locked' | 'reward' | 'placement'

export function PathNode({
  state,
  label,
  onClick,
  offset = 0,
  rewardLabel,
  rewardImg,
  tint = { bg: '#FFD86B', shadow: '#E0B84A' },
}: {
  state: NodeState
  label: string
  onClick?: () => void
  offset?: number
  rewardLabel?: string
  rewardImg?: string
  tint?: { bg: string; shadow: string }
}) {
  const base = 'btn-3d grid place-items-center rounded-full'
  let inner: ReactNode
  let cls = ''
  if (state === 'done') {
    cls = 'size-[72px] text-ink'
    inner = <Check aria-hidden className="size-8" strokeWidth={3} />
  } else if (state === 'current' || state === 'placement') {
    cls = 'size-[84px] bg-coral text-ink shadow-[0_6px_0_#B93A26] anim-pulse'
    inner = state === 'placement' ? <Sparkles aria-hidden className="size-9" strokeWidth={2.5} /> : <Star aria-hidden className="size-9 fill-ink/10" strokeWidth={2.5} />
  } else if (state === 'reward') {
    cls = 'size-[80px] bg-white text-caramel shadow-[0_6px_0_#E3D3C1] ring-4 ring-butter-deep'
    inner = rewardImg ? <img src={rewardImg} alt="" className="max-h-14 max-w-14 object-contain" /> : <Gift aria-hidden className="size-8" strokeWidth={2.5} />
  } else {
    cls = 'size-[72px] bg-[#E9E2D6] text-[#7B7266] shadow-[0_6px_0_#D3C9BA]'
    inner = <Lock aria-hidden className="size-7" strokeWidth={2.5} />
  }
  const interactive = state === 'current' || state === 'placement' || state === 'done'
  return (
    <div className="relative flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
      {(state === 'current' || state === 'placement') && (
        <span className="anim-pop absolute -top-11 z-10 whitespace-nowrap rounded-xl bg-white px-3 py-1.5 font-display text-sm font-bold text-coral-dark shadow-md">
          {state === 'placement' ? '¡EMPEZÁ ACÁ!' : 'EMPEZAR'}
          <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-white" />
        </span>
      )}
      <button
        type="button"
        className={`${base} ${cls}`}
        style={state === 'done' ? { background: tint.bg, boxShadow: `0 6px 0 ${tint.shadow}` } : undefined}
        onClick={interactive ? onClick : undefined}
        aria-disabled={!interactive}
        aria-label={label}
        title={label}
      >
        {inner}
      </button>
      {state === 'reward' && rewardLabel && (
        <span className="mt-2 rounded-full bg-coin-soft px-2.5 py-0.5 text-xs font-extrabold text-butter-ink">{rewardLabel}</span>
      )}
    </div>
  )
}

/* ---------------- Tarjeta de movimiento ---------------- */

const MOV_META = {
  premio: { label: 'Premio por juego', icon: Gamepad2, cls: 'bg-teal-soft text-teal-dark', sign: '+' },
  bonus: { label: 'Bonus', icon: Star, cls: 'bg-coin-soft text-butter-ink', sign: '+' },
  carga: { label: 'Carga', icon: ArrowDownLeft, cls: 'bg-[#E7E4F7] text-lilac-ink', sign: '+' },
  retiro: { label: 'Gasto', icon: ArrowUpRight, cls: 'bg-coral-soft text-coral-dark', sign: '−' },
  canje: { label: 'Canje', icon: Gift, cls: 'bg-peach text-coral-dark', sign: '−' },
} as const

export function MovementCard({ m, who }: { m: Movement; who?: string }) {
  const meta = MOV_META[m.type]
  const I = meta.icon
  return (
    <li className="flex items-center gap-3 py-3">
      <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${meta.cls}`}>
        <I aria-hidden className="size-5" strokeWidth={2.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-ink">{m.label}</p>
        <p className="text-sm text-ink-soft">
          {meta.label}
          {who ? ` · ${who}` : ''} · {shortDate(m.date)}
        </p>
      </div>
      <div className="text-right">
        <p className={`font-display text-lg font-semibold tabular-nums ${m.type === 'retiro' || m.type === 'canje' ? 'text-coral-dark' : 'text-teal-dark'}`}>
          {meta.sign}
          {money(m.amount)}
        </p>
        {m.pending && <p className="text-xs font-bold text-butter-ink">Por aprobar</p>}
      </div>
    </li>
  )
}

/* ---------------- Interruptor ---------------- */

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  description?: string
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="font-bold text-ink">{label}</p>
        {description && <p className="text-sm text-ink-soft">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#9B82E0]' : 'bg-[#C6CFCC]'}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-[left] ${checked ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  )
}

/* ---------------- Modal genérico (hoja inferior) ---------------- */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('input,button,select,textarea')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      prev?.focus()
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="absolute inset-0 z-50 flex items-end bg-ink/45" onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="anim-pop max-h-[88%] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-xl hover:bg-mist" aria-label="Cerrar">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------------- Modal de PIN ---------------- */

export function PinModal({
  open,
  title = 'Ingresá tu PIN',
  subtitle,
  onSuccess,
  onClose,
}: {
  open: boolean
  title?: string
  subtitle?: string
  onSuccess: () => void
  onClose: () => void
}) {
  const { s } = useStore()
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (open) {
      setPin('')
      setError(false)
    }
  }, [open])

  useEffect(() => {
    if (pin.length === 4) {
      if (pin === s.adult.pin) {
        const t = setTimeout(() => {
          onSuccess()
          setPin('')
        }, 150)
        return () => clearTimeout(t)
      }
      setError(true)
      const t = setTimeout(() => setPin(''), 500)
      return () => clearTimeout(t)
    }
  }, [pin, s.adult.pin, onSuccess])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        setError(false)
        setPin((p) => (p.length < 4 ? p + e.key : p))
      } else if (e.key === 'Backspace') setPin((p) => p.slice(0, -1))
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  const press = (k: string) => {
    setError(false)
    setPin((p) => (p.length < 4 ? p + k : p))
  }
  return (
    <div className="absolute inset-0 z-[60] flex items-end bg-ink/55" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="anim-pop w-full rounded-t-3xl bg-white px-6 pb-8 pt-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
            <p className="mt-0.5 text-sm text-ink-soft">{subtitle ?? 'Es el PIN del adulto responsable.'}</p>
          </div>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-xl hover:bg-mist" aria-label="Cancelar">
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="my-6 flex justify-center gap-4" aria-live="assertive">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`size-5 rounded-full border-2 transition-colors ${
                error ? 'border-coral-dark bg-coral' : i < pin.length ? 'border-teal bg-teal' : 'border-[#B9C4C1] bg-transparent'
              }`}
            />
          ))}
          <span className="sr-only">{error ? 'PIN incorrecto, probá de nuevo' : `${pin.length} de 4 dígitos`}</span>
        </div>
        {error && <p className="-mt-3 mb-3 text-center text-sm font-bold text-coral-dark">PIN incorrecto. Probá de nuevo.</p>}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
            <button key={k} type="button" onClick={() => press(k)} className="btn-3d min-h-14 rounded-2xl bg-mist font-display text-2xl font-semibold text-ink shadow-[0_3px_0_#D5DCD9]">
              {k}
            </button>
          ))}
          <span />
          <button type="button" onClick={() => press('0')} className="btn-3d min-h-14 rounded-2xl bg-mist font-display text-2xl font-semibold text-ink shadow-[0_3px_0_#D5DCD9]">
            0
          </button>
          <button type="button" onClick={() => setPin((p) => p.slice(0, -1))} className="grid min-h-14 place-items-center rounded-2xl text-ink-soft" aria-label="Borrar">
            <Delete aria-hidden className="size-6" />
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-ink-soft">PIN de prueba: {s.adult.pin}</p>
      </div>
    </div>
  )
}

/* ---------------- Navegación inferior ---------------- */

export function BottomNav<T extends string>({
  items,
  active,
  onSelect,
  tone = 'kid',
}: {
  items: { id: T; label: string; icon: LucideIcon }[]
  active: T
  onSelect: (id: T) => void
  tone?: 'kid' | 'adult'
}) {
  return (
    <nav aria-label="Secciones" className={`no-print grid shrink-0 border-t-2 px-2 pb-3 pt-2 ${tone === 'kid' ? 'border-[#F0E3CC] bg-white' : 'border-line bg-white'}`} style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
      {items.map((it) => {
        const on = it.id === active
        const I = it.icon
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onSelect(it.id)}
            aria-current={on ? 'page' : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-extrabold ${
              on ? (tone === 'kid' ? 'bg-coral-soft text-coral-dark' : 'bg-lilac text-lilac-ink') : 'text-ink-soft'
            }`}
          >
            <I aria-hidden className="size-6" strokeWidth={on ? 2.75 : 2.25} />
            {it.label}
          </button>
        )
      })}
    </nav>
  )
}

/* ---------------- Encabezado con volver ---------------- */

export function Header({ title, onBack, right, tone = 'adult' }: { title: string; onBack?: () => void; right?: ReactNode; tone?: 'adult' | 'kid' }) {
  return (
    <header className={`no-print flex min-h-16 shrink-0 items-center gap-2 px-3 ${tone === 'adult' ? 'bg-mist' : 'bg-cream'}`}>
      {onBack ? (
        <button type="button" onClick={onBack} className="grid size-11 place-items-center rounded-xl hover:bg-black/5" aria-label="Volver">
          <ChevronLeft aria-hidden className="size-6" />
        </button>
      ) : (
        <span className="w-2" />
      )}
      <h1 className={`flex-1 truncate font-display font-semibold text-ink ${tone === 'adult' ? 'text-2xl' : 'text-xl'}`}>{title}</h1>
      {right}
    </header>
  )
}

/* ---------------- Botón que pide confirmar con un segundo toque ---------------- */

export function ConfirmButton({
  confirmText,
  onConfirm,
  children,
  ...rest
}: Omit<Parameters<typeof Button3D>[0], 'onClick'> & { confirmText: string; onConfirm: () => void }) {
  const [asking, setAsking] = useState(false)
  useEffect(() => {
    if (!asking) return
    const t = setTimeout(() => setAsking(false), 5000)
    return () => clearTimeout(t)
  }, [asking])
  return (
    <Button3D
      {...rest}
      variant={asking ? 'coral' : rest.variant}
      aria-live="polite"
      onClick={() => {
        if (asking) {
          setAsking(false)
          onConfirm()
        } else setAsking(true)
      }}
    >
      {asking ? confirmText : children}
    </Button3D>
  )
}

/* ---------------- Tarjeta blanca ---------------- */

export function Card({ children, className = '', title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={`rounded-3xl bg-white p-4 shadow-[0_1px_0_#E3E8E6] ring-1 ring-line ${className}`} aria-label={title}>
      {title && (
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/* ---------------- Íconos de metas ---------------- */

export const GOAL_ICON_MAP: Record<string, LucideIcon> = {
  bici: Bike,
  juego: Gamepad2,
  pelota: Trophy,
  libro: BookOpen,
  viaje: Plane,
  regalo: Gift,
}

/* ---------------- Festejo (confeti) ---------------- */

export function Confetti() {
  const colors = ['#FFC845', '#FF8A75', '#8EDBBE', '#BBA5F2', '#FFADC6', '#FFD86B']
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
      {Array.from({ length: 36 }).map((_, i) => (
        <span
          key={i}
          className="confetti-piece absolute block rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            top: -20,
            width: 8 + (i % 3) * 3,
            height: 12 + (i % 4) * 2,
            background: colors[i % colors.length],
            animationDelay: `${(i % 9) * 0.08}s`,
          }}
        />
      ))}
    </div>
  )
}

/* ---------------- Campo de formulario ---------------- */

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-bold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-ink-soft">{hint}</span>}
    </label>
  )
}

export const inputCls =
  'w-full min-h-14 rounded-2xl border-2 border-line bg-white px-4 text-lg font-semibold text-ink placeholder:text-[#7D8986] focus:border-teal focus:outline-none'
