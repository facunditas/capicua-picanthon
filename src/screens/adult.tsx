import { useEffect, useState, type ReactNode } from 'react'
import {
  ArrowUpRight,
  Bell,
  ChevronRight,
  FileText,
  Gift,
  Heart,
  KeyRound,
  LayoutGrid,
  LogOut,
  PiggyBank,
  Menu,
  MessageCircleHeart,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Target,
  Trash2,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react'
import { GAME_MINUTES, GOAL_ICONS, LEVEL_NAMES, SUBJECTS, SUBJECT_ORDER, type Goal, type Kid, type MovementType, type Rules } from '../data/demo'
import { money, newId, shortDate, useStore, type Screen } from '../state/store'
import { LinkCodeCard } from './onboarding'
import { MistakesCard } from './report'
import { StruggleCard, StruggleChip } from '../components/struggle'
import { Mascot } from '../components/mascot'
import {
  BottomNav,
  Button3D,
  ConfirmButton,
  Card,
  Field,
  GOAL_ICON_MAP,
  Header,
  MascotSlot,
  MovementCard,
  PinModal,
  ProgressBar,
  Sheet,
  Toggle,
  inputCls,
} from '../components/ui'

/* ---------- Hook: pedir PIN antes de una acción ---------- */

function usePinGate() {
  const [pending, setPending] = useState<null | { title: string; run: () => void }>(null)
  const ask = (title: string, run: () => void) => setPending({ title, run })
  const modal = (
    <PinModal
      open={!!pending}
      title={pending?.title}
      onClose={() => setPending(null)}
      onSuccess={() => {
        pending?.run()
        setPending(null)
      }}
    />
  )
  return { ask, modal }
}

/* ---------- Marco del modo adulto ---------- */

const ADULT_TABS = [
  { id: 'adultPanel', label: 'Inicio', icon: LayoutGrid },
  { id: 'adultReport', label: 'Informes', icon: FileText },
  { id: 'adultBalances', label: 'Alcancías', icon: PiggyBank },
  { id: 'adultMore', label: 'Más', icon: Menu },
] as const

const SUB_PARENT: Partial<Record<Screen, Screen>> = {
  adultFamily: 'adultMore',
  adultRules: 'adultMore',
  adultSettings: 'adultMore',
  adultGoals: 'adultBalances',
  adultKid: 'adultPanel',
}

export function AdultShell({ children }: { children: ReactNode }) {
  const { s, d } = useStore()
  const active = (SUB_PARENT[s.screen] ?? s.screen) as (typeof ADULT_TABS)[number]['id']
  // El aviso se va solo a los 2,5 segundos
  useEffect(() => {
    if (!s.toast) return
    const t = setTimeout(() => d({ type: 'toast', text: null }), 2500)
    return () => clearTimeout(t)
  }, [s.toast, d])
  return (
    <div className="family-bg relative flex h-full flex-col">
      <main className="print-area no-scrollbar flex-1 overflow-y-auto">{children}</main>
      <BottomNav tone="adult" items={[...ADULT_TABS]} active={active} onSelect={(id) => d({ type: 'go', screen: id as Screen, replace: true })} />
      {s.toast && (
        <div role="status" className="anim-pop absolute inset-x-4 bottom-24 z-40 rounded-2xl bg-ink px-4 py-3 text-center font-bold text-white shadow-lg">
          {s.toast}
        </div>
      )}
    </div>
  )
}

function LinkButton() {
  const { s } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-butter px-3 text-sm font-extrabold text-butter-ink ring-2 ring-butter-deep">
        <Smartphone aria-hidden className="size-4" /> Vincular celu
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Conectar el celu de tu hijo">
        <LinkCodeCard code={s.familyCode} />
        <p className="mt-3 text-sm text-ink-soft">
          En el celu o la tablet de tu hijo abrí <b>Capicúa Chicos</b>, tocá “Tengo mi código” y escribí este código. Esa app solo muestra
          lo que juntó en su alcancía.
        </p>
      </Sheet>
    </>
  )
}

/* ---------- Respuestas escritas de los chicos ---------- */

function AnswersCard({ kidId }: { kidId?: string }) {
  const { s, d } = useStore()
  const [replyFor, setReplyFor] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const list = s.answers.filter((x) => !kidId || x.kidId === kidId).slice(0, kidId ? 10 : 3)
  const unread = list.filter((x) => !x.read).length
  if (!list.length) return null
  return (
    <section id="respuestas" className="scroll-mt-4 rounded-3xl bg-white p-4 ring-1 ring-line" aria-label="Respuestas para leer">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        <MessageCircleHeart aria-hidden className="size-5 text-[#9B82E0]" /> Respuestas para leer
        {unread > 0 && <span className="rounded-full bg-pink px-2 py-0.5 text-xs font-extrabold text-pink-ink">{unread} nuevas</span>}
      </h2>
      <p className="text-sm text-ink-soft">Preguntas para pensar. No hay una única respuesta.</p>
      <ul className="mt-3 space-y-3">
        {list.map((x) => {
          const k = s.kids.find((kk) => kk.id === x.kidId)
          return (
            <li key={x.id} className={`rounded-2xl p-3 ${x.read ? 'bg-mist' : 'bg-lilac'}`}>
              <p className="text-xs font-extrabold text-ink-soft">
                {k?.name} · {SUBJECTS[x.subject].name} · {shortDate(x.date)}
              </p>
              <p className="mt-1 font-bold text-ink">{x.prompt}</p>
              <p className="mt-1 rounded-xl bg-white p-2.5 text-ink">“{x.text}”</p>
              {x.reply && <p className="mt-1.5 text-sm font-bold text-teal-dark">Tu respuesta: {x.reply}</p>}
              {!x.read && replyFor !== x.id && (
                <div className="mt-2 flex gap-2">
                  <Button3D size="md" variant="lilac" icon={Heart} onClick={() => d({ type: 'readAnswer', id: x.id, reply: '¡Me encantó lo que escribiste!' })}>
                    Me encantó
                  </Button3D>
                  <Button3D size="md" variant="white" onClick={() => { setReplyFor(x.id); setReply('') }}>
                    Responder
                  </Button3D>
                </div>
              )}
              {replyFor === x.id && (
                <form
                  className="mt-2 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!reply.trim()) return
                    d({ type: 'readAnswer', id: x.id, reply: reply.trim() })
                    setReplyFor(null)
                  }}
                >
                  <input className={inputCls + ' flex-1'} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Escribile algo lindo" aria-label="Tu respuesta" />
                  <Button3D size="md" variant="lilac" type="submit" disabled={!reply.trim()}>
                    Enviar
                  </Button3D>
                </form>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------- Panel familiar ---------- */

export function AdultPanel() {
  const { s, d } = useStore()
  const total = s.kids.reduce((n, k) => n + k.balance, 0)
  const pending = s.movements.filter((m) => m.pending)
  const unread = s.answers.filter((x) => !x.read).length
  const weekAgo = Date.now() - 7 * 864e5
  const mistakesWeek = s.mistakes.filter((m) => new Date(m.date).getTime() > weekAgo).length
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <>
      <Header title={`Hola, ${s.adult.name}`} right={<LinkButton />} />
      <div className="space-y-5 px-4 pb-8">
        <section aria-label="Para revisar">
          <h2 className="mb-2 font-display text-lg font-semibold">Para revisar</h2>
          <div className="grid grid-cols-3 gap-2.5">
            <Tile tone="lilac" icon={MessageCircleHeart} value={unread} label="Respuestas nuevas" onClick={() => jump('respuestas')} />
            <Tile tone="butter" icon={ShieldCheck} value={pending.length} label="Premios por aprobar" onClick={() => (pending.length ? jump('aprobar') : d({ type: 'go', screen: 'adultBalances', replace: true }))} />
            <Tile tone="pink" icon={RotateCcw} value={mistakesWeek} label="Errores para repasar" onClick={() => d({ type: 'go', screen: 'adultReport', replace: true })} />
          </div>
        </section>

        <section aria-label="Tus hijos" className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Cómo vienen</h2>
          {s.kids.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => {
                d({ type: 'setViewKid', id: k.id })
                d({ type: 'go', screen: 'adultKid' })
              }}
              className="block w-full rounded-3xl bg-white p-4 text-left ring-1 ring-line hover:ring-lilac-deep"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-lilac">
                  <Mascot animal={k.animal} equipped={k.equipped} size={52} badges={false} />
                </span>
                <div className="flex-1">
                  <p className="font-display text-xl font-semibold leading-tight">{k.name}</p>
                  <p className="text-sm text-ink-soft">
                    {k.gamesWeek} juegos esta semana · racha {k.streak} días
                  </p>
                  <StruggleChip kid={k} />
                </div>
                <ChevronRight aria-hidden className="size-5 text-ink-soft" />
              </div>
              {k.placementDone ? (
                <ul className="mt-3 grid grid-cols-4 gap-2">
                  {SUBJECT_ORDER.map((sub) => (
                    <li key={sub} className="rounded-xl px-2 py-1.5 text-center" style={{ background: SUBJECTS[sub].pastel }}>
                      <p className="text-xs font-bold" style={{ color: SUBJECTS[sub].color }}>
                        {SUBJECTS[sub].short}
                      </p>
                      <p className="font-display text-base font-semibold text-ink">Nv. {k.levels[sub]}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl bg-butter px-3 py-2 text-sm font-bold text-butter-ink">Falta la nivelación: la hace al entrar a Capicúa Chicos.</p>
              )}
            </button>
          ))}
        </section>

        {pending.length > 0 && (
          <section id="aprobar" className="scroll-mt-4">
            <Card title={`Premios por aprobar (${pending.length})`}>
              <ul className="divide-y divide-line">
                {pending.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-2">
                    <div className="flex-1">
                      <p className="font-bold">
                        {s.kids.find((k) => k.id === m.kidId)?.name}: {money(m.amount)}
                      </p>
                      <p className="text-sm text-ink-soft">{m.label}</p>
                    </div>
                    <Button3D size="md" variant="lilac" onClick={() => d({ type: 'approve', movementId: m.id })}>
                      Aprobar
                    </Button3D>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        )}

        <AnswersCard />

        <button
          type="button"
          onClick={() => d({ type: 'go', screen: 'adultBalances', replace: true })}
          className="flex w-full items-center gap-3 rounded-3xl bg-mint p-4 text-left"
        >
          <PiggyBank aria-hidden className="size-6 text-mint-ink" />
          <span className="flex-1">
            <span className="block text-sm font-bold text-mint-ink">En las alcancías</span>
            <span className="block font-display text-xl font-semibold text-ink">{s.hideBalance ? '••••' : money(total)}</span>
          </span>
          <span className="text-sm font-bold text-mint-ink">Ver</span>
          <ChevronRight aria-hidden className="size-5 text-mint-ink" />
        </button>
      </div>
    </>
  )
}

const TILE_TONE = {
  lilac: 'bg-lilac text-lilac-ink',
  butter: 'bg-butter text-butter-ink',
  pink: 'bg-pink text-pink-ink',
} as const

function Tile({ tone, icon: Icon, value, label, onClick }: { tone: keyof typeof TILE_TONE; icon: typeof Users; value: number; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`btn-3d flex min-h-28 flex-col justify-between rounded-3xl p-3 text-left ${TILE_TONE[tone]}`}>
      <Icon aria-hidden className="size-5" />
      <span>
        <span className="block font-display text-3xl font-semibold leading-none text-ink">{value}</span>
        <span className="mt-1 block text-xs font-extrabold leading-tight">{label}</span>
      </span>
    </button>
  )
}

/* ---------- Detalle de un hijo (incluye resumen de la nivelación) ---------- */

export function AdultKid() {
  const { s, d } = useStore()
  const kid = s.kids.find((k) => k.id === s.viewKidId) ?? s.kids[0]
  const gate = usePinGate()
  if (!kid) return null
  const sorted = [...SUBJECT_ORDER].sort((a, b) => kid.levels[b] - kid.levels[a])
  return (
    <>
      <Header title={kid.name} onBack={() => d({ type: 'back' })} />
      <div className="space-y-4 px-4 pb-8">
        <div className="flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-line">
          <MascotSlot animal={kid.animal} name={kid.petName} size={80} equipped={kid.equipped} showLabel={false} />
          <div>
            <p className="font-display text-2xl font-semibold">{kid.name}</p>
            <p className="text-ink-soft">
              {kid.age} años · {kid.grade} · juega con {kid.petName}
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-teal-dark">{money(kid.balance)} ahorrados</p>
          </div>
        </div>

        <StruggleCard kid={kid} />

        <Card title="Resultado de la nivelación">
          {kid.placementDone ? (
            <>
              <ul className="space-y-2.5">
                {SUBJECT_ORDER.map((sub) => (
                  <li key={sub}>
                    <div className="mb-1 flex justify-between text-sm font-bold">
                      <span>{SUBJECTS[sub].name}</span>
                      <span className="text-ink-soft">
                        Nivel {kid.levels[sub]} · {LEVEL_NAMES[kid.levels[sub] - 1]}
                      </span>
                    </div>
                    <ProgressBar value={kid.levels[sub]} max={5} color={SUBJECTS[sub].color} height={10} label={`${SUBJECTS[sub].name}: nivel ${kid.levels[sub]} de 5`} />
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-mint p-3">
                  <p className="font-bold text-teal-dark">Fortaleza</p>
                  <p className="text-ink">{SUBJECTS[sorted[0]].name}</p>
                </div>
                <div className="rounded-2xl bg-coin-soft p-3">
                  <p className="font-bold text-butter-ink">A reforzar</p>
                  <p className="text-ink">{kid.reinforce}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-ink-soft">Todavía no hizo la nivelación. Es el primer nivel del camino: la hace jugando en Capicúa Chicos.</p>
          )}
          <ConfirmButton
            variant="white"
            size="md"
            icon={RotateCcw}
            className="mt-4 w-full"
            confirmText={`Tocá de nuevo: ${kid.name} la vuelve a hacer`}
            onConfirm={() => {
              d({ type: 'updateKid', id: kid.id, patch: { placementDone: false } })
              d({ type: 'toast', text: `${kid.name} va a repetir la nivelación en su app.` })
            }}
          >
            Repetir nivelación
          </ConfirmButton>
        </Card>

        <div className="grid grid-cols-2 gap-3">
          <Button3D variant="white" size="md" icon={FileText} onClick={() => d({ type: 'go', screen: 'adultReport' })}>
            Informe
          </Button3D>
          <Button3D variant="white" size="md" icon={Target} onClick={() => d({ type: 'go', screen: 'adultGoals' })}>
            Su meta
          </Button3D>
        </div>
        <MistakesCard kidId={kid.id} limit={4} />
        <AnswersCard kidId={kid.id} />
      </div>
      {gate.modal}
    </>
  )
}

/* ---------- Balances ---------- */

const FILTERS: { id: 'todos' | MovementType; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'premio', label: 'Premios' },
  { id: 'bonus', label: 'Bonus' },
  { id: 'canje', label: 'Canjes' },
  { id: 'retiro', label: 'Gastos' },
]

export function AdultBalances() {
  const { s, d } = useStore()
  const [filter, setFilter] = useState<'todos' | MovementType>('todos')
  const [kidFilter, setKidFilter] = useState<string>('todos')
  const [spendFor, setSpendFor] = useState<Kid | null>(null)
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const gate = usePinGate()
  const list = s.movements.filter((m) => m.type !== 'carga' && (filter === 'todos' || m.type === filter) && (kidFilter === 'todos' || m.kidId === kidFilter))
  const n = Number(amount.replace(/\D/g, ''))
  const max = spendFor?.balance ?? 0
  const valid = n > 0 && n <= max && note.trim().length > 0

  const openSpend = (k: Kid) => {
    setAmount('')
    setNote('')
    setSpendFor(k)
  }

  return (
    <>
      <Header title="Alcancías" />
      <div className="space-y-4 px-4 pb-8">
        <p className="rounded-2xl bg-butter px-4 py-3 text-sm font-bold text-butter-ink">
          Los capicoins son puntos de juego, no plata real. Acá ves lo que ganan, los canjes y los gastos que registres.
        </p>

        {s.kids.map((k) => {
          const pct = k.goal.amount > 0 ? Math.min(100, Math.round((k.balance / k.goal.amount) * 100)) : 0
          const G = GOAL_ICON_MAP[k.goal.icon] ?? Trophy
          return (
            <section key={k.id} className="rounded-3xl bg-white p-4 ring-1 ring-line" aria-label={`Alcancía de ${k.name}`}>
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-mint">
                  <Mascot animal={k.animal} equipped={k.equipped} size={52} badges={false} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-ink-soft">Alcancía de {k.name}</p>
                  <p className="font-display text-2xl font-semibold text-ink tabular-nums">{s.hideBalance ? '••••' : money(k.balance)}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-sm font-bold">
                <G aria-hidden className="size-4 text-butter-ink" />
                <span className="flex-1">Meta: {k.goal.amount > 0 ? k.goal.name : 'Sin definir'}</span>
                <span className="text-ink-soft">
                  {k.goal.amount > 0 ? `${pct}% de ${money(k.goal.amount)}` : 'Elegila en Premios y objetivos'}
                </span>
              </div>
              {k.goal.amount > 0 && <div className="mt-1.5">
                <ProgressBar value={k.balance} max={k.goal.amount} color="#FFC845" height={10} label={`Avance de la meta ${k.goal.name}`} />
              </div>}
              {pct >= 100 && <p className="mt-2 rounded-xl bg-mint px-3 py-2 text-sm font-bold text-mint-ink">¡Llegó a la meta! Cuando se la compres, registrá el gasto.</p>}
              <Button3D variant="lilac" size="md" icon={ArrowUpRight} className="mt-3 w-full" disabled={k.balance <= 0} onClick={() => openSpend(k)}>
                Registrar un gasto
              </Button3D>
            </section>
          )
        })}

        <Card title="Historial">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrar por tipo">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`min-h-11 shrink-0 rounded-full px-3.5 text-sm font-bold ${filter === f.id ? 'bg-lilac-deep text-ink' : 'bg-white text-ink-soft ring-1 ring-line'}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="mt-2 flex items-center gap-2 text-sm font-bold text-ink-soft">
            Hijo:
            <select value={kidFilter} onChange={(e) => setKidFilter(e.target.value)} className="min-h-11 rounded-xl border-2 border-line bg-white px-2 font-bold text-ink">
              <option value="todos">Todos</option>
              {s.kids.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </select>
          </label>
          <ul className="mt-1 divide-y divide-line">
            {list.map((m) => (
              <MovementCard key={m.id} m={m} who={m.kidId ? s.kids.find((k) => k.id === m.kidId)?.name : undefined} />
            ))}
            {list.length === 0 && <li className="py-4 text-center text-ink-soft">No hay nada con este filtro.</li>}
          </ul>
        </Card>
      </div>

      <Sheet open={!!spendFor} onClose={() => setSpendFor(null)} title={`Gasto de ${spendFor?.name ?? ''}`}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!valid || !spendFor) return
            const k = spendFor
            gate.ask(`Confirmá el gasto de ${money(n)}`, () => {
              d({ type: 'fundMove', kind: 'retiro', amount: n, kidId: k.id, label: note.trim() })
              d({ type: 'toast', text: `Listo: la alcancía de ${k.name} bajó ${money(n)}.` })
              setSpendFor(null)
            })
          }}
        >
          <Field label="¿Qué le compraste o le diste?">
            <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Ej.: ${spendFor?.goal.name ?? 'entrada al cine'}`} />
          </Field>
          <Field label="¿Cuánto?" hint={`En la alcancía: ${money(max)}`}>
            <input className={`${inputCls} font-display text-2xl`} inputMode="numeric" value={amount ? money(n) : ''} onChange={(e) => setAmount(e.target.value)} placeholder="0 capicoins" />
          </Field>
          <div className="flex flex-wrap gap-2">
            {spendFor && spendFor.goal.amount > 0 && spendFor.balance >= spendFor.goal.amount && (
              <button type="button" onClick={() => { setAmount(String(spendFor.goal.amount)); setNote(spendFor.goal.name) }} className="min-h-11 rounded-full bg-mist px-4 font-bold ring-1 ring-line">
                Su meta: {money(spendFor.goal.amount)}
              </button>
            )}
            <button type="button" onClick={() => setAmount(String(max))} className="min-h-11 rounded-full bg-mist px-4 font-bold ring-1 ring-line">
              Todo: {money(max)}
            </button>
          </div>
          {n > max && <p className="font-bold text-coral-dark">Es más de lo que tiene en la alcancía.</p>}
          <Button3D type="submit" variant="lilac" className="w-full" icon={KeyRound} disabled={!valid}>
            Confirmar con PIN
          </Button3D>
        </form>
      </Sheet>
      {gate.modal}
    </>
  )
}

/* ---------- Objetivos ---------- */

export function AdultGoals() {
  const { s, d } = useStore()
  const [edit, setEdit] = useState<Kid | null>(null)
  const [draft, setDraft] = useState<Goal | null>(null)
  const [rewardName, setRewardName] = useState('')
  const [rewardCost, setRewardCost] = useState('')
  const [rewardImage, setRewardImage] = useState<string | null>(null)
  const [editingReward, setEditingReward] = useState<string | null>(null)
  return (
    <>
      <Header title="Objetivos" />
      <div className="space-y-4 px-4 pb-8">
        <p className="text-ink-soft">Definí qué premios puede canjear cada hijo y cuántos capicoins cuesta cada uno.</p>
        {s.kids.map((k) => {
          const G = GOAL_ICON_MAP[k.goal.icon] ?? Trophy
          const pct = k.goal.amount > 0 ? Math.min(100, Math.round((k.balance / k.goal.amount) * 100)) : 0
          return (
            <Card key={k.id}>
              <div className="flex items-center gap-3">
                <span className="grid size-14 place-items-center rounded-2xl bg-coin-soft">
                  <G aria-hidden className="size-7 text-butter-ink" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-ink-soft">Meta de {k.name}</p>
                  <p className="font-display text-xl font-semibold">{k.goal.amount > 0 ? k.goal.name : 'Meta sin definir'}</p>
                  {k.goal.date && <p className="text-xs text-ink-soft">Para el {new Date(k.goal.date + 'T12:00').toLocaleDateString('es-AR')}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEdit(k)
                    setDraft({ ...k.goal })
                  }}
                  className="grid size-11 place-items-center rounded-xl hover:bg-mist"
                  aria-label={`Editar la meta de ${k.name}`}
                >
                  <Pencil aria-hidden className="size-5" />
                </button>
              </div>
              {k.goal.amount > 0 ? <div className="mt-3 flex justify-between text-sm font-bold">
                <span>
                  {money(k.balance)} de {money(k.goal.amount)}
                </span>
                <span className="text-teal-dark">{pct}%</span>
              </div> : <p className="mt-3 text-sm font-semibold text-ink-soft">Elegí una meta o usá el catálogo de premios para que {k.name} pueda canjear.</p>}
              {k.goal.amount > 0 && <div className="mt-1.5">
                <ProgressBar value={k.balance} max={k.goal.amount} color="#1E7A70" label={`Progreso de ${k.name}`} />
              </div>}
              {k.goal.amount > 0 && (k.goal.done ? (
                <p className="mt-3 rounded-xl bg-mint px-3 py-2 text-center font-bold text-teal-dark">¡Meta cumplida!</p>
              ) : (
                <ConfirmButton
                  size="md"
                  variant={pct >= 100 ? 'lilac' : 'white'}
                  className="mt-3 w-full"
                  confirmText="Tocá de nuevo para confirmar"
                  onConfirm={() => {
                    d({ type: 'setGoal', kidId: k.id, goal: { ...k.goal, done: true } })
                    d({ type: 'toast', text: `Meta de ${k.name} marcada como cumplida.` })
                  }}
                >
                  Marcar como cumplida
                </ConfirmButton>
              ))}
            </Card>
          )
        })}
        <Card title="Premios para canjear">
          <p className="mb-3 text-sm text-ink-soft">El catálogo está vacío hasta que vos cargues tus premios. Los chicos solo van a ver lo que agregues acá.</p>
          <form
            className="space-y-3 rounded-2xl bg-mist p-3"
            onSubmit={(e) => {
              e.preventDefault()
              const cost = Number(rewardCost)
              if (!rewardName.trim() || !Number.isFinite(cost) || cost <= 0) return
              const reward = { id: editingReward ?? newId(), name: rewardName.trim(), cost, image: rewardImage }
              const rewards = editingReward
                ? s.prizeCatalog.map((x) => (x.id === editingReward ? reward : x))
                : [...s.prizeCatalog, reward]
              d({ type: 'setPrizeCatalog', rewards })
              setRewardName('')
              setRewardCost('')
              setRewardImage(null)
              setEditingReward(null)
            }}
          >
            <Field label="Nombre del premio">
              <input className={inputCls} value={rewardName} onChange={(e) => setRewardName(e.target.value)} placeholder="Ej.: Helado, juguete, ir a la cancha" maxLength={48} required />
            </Field>
            <Field label="Costo en capicoins">
              <input className={inputCls} inputMode="numeric" value={rewardCost} onChange={(e) => setRewardCost(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Ej.: 50" required />
            </Field>
            <Field label="Foto real del premio (opcional)" hint="Elegí una foto del celu o la compu. Hasta 650 KB.">
              <input className={inputCls} type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                if (file.size > 650 * 1024) {
                  d({ type: 'toast', text: 'La foto pesa más de 650 KB. Elegí una más liviana.' })
                  e.currentTarget.value = ''
                  return
                }
                const reader = new FileReader()
                reader.onload = () => setRewardImage(typeof reader.result === 'string' ? reader.result : null)
                reader.readAsDataURL(file)
              }} />
              {rewardImage && <img src={rewardImage} alt="Vista previa del premio" className="mt-2 h-24 w-24 rounded-2xl object-cover ring-1 ring-line" />}
            </Field>
            <div className="flex gap-2">
              <Button3D type="submit" size="md" variant="lilac" className="flex-1" disabled={!rewardName.trim() || Number(rewardCost) <= 0}>
                {editingReward ? 'Guardar cambios' : 'Agregar premio'}
              </Button3D>
              {editingReward && <Button3D type="button" size="md" variant="white" onClick={() => { setEditingReward(null); setRewardName(''); setRewardCost(''); setRewardImage(null) }}>Cancelar</Button3D>}
            </div>
          </form>
          {s.prizeCatalog.length > 0 && (
            <ul className="mt-3 space-y-2">
              {s.prizeCatalog.map((reward) => (
                <li key={reward.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                  <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-butter-soft">
                    {reward.image ? <img src={reward.image} alt="" className="size-full object-cover" /> : <Gift aria-hidden className="size-7 text-butter-ink" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{reward.name}</span>
                    <span className="text-sm font-semibold text-teal-dark">{money(reward.cost)}</span>
                  </span>
                  <button type="button" className="grid size-10 place-items-center rounded-xl hover:bg-mist" aria-label={`Editar ${reward.name}`} onClick={() => { setEditingReward(reward.id); setRewardName(reward.name); setRewardCost(String(reward.cost)); setRewardImage(reward.image) }}><Pencil aria-hidden className="size-4" /></button>
                  <button type="button" className="grid size-10 place-items-center rounded-xl text-coral-dark hover:bg-coral-soft" aria-label={`Borrar ${reward.name}`} onClick={() => d({ type: 'setPrizeCatalog', rewards: s.prizeCatalog.filter((x) => x.id !== reward.id) })}><Trash2 aria-hidden className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit ? `Meta de ${edit.name}` : ''}>
        {edit && draft && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!draft.name.trim() || draft.amount <= 0) return
              d({ type: 'setGoal', kidId: edit.id, goal: { ...draft, done: false } })
              setEdit(null)
            }}
          >
            <Field label="¿Para qué ahorra?">
              <input className={inputCls} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </Field>
            <Field label="Monto">
              <input className={inputCls} inputMode="numeric" value={money(draft.amount)} onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value.replace(/\D/g, '')) })} />
            </Field>
            <fieldset>
              <legend className="mb-1.5 font-bold">Ícono</legend>
              <div className="grid grid-cols-6 gap-2">
                {GOAL_ICONS.map((ic) => {
                  const I = GOAL_ICON_MAP[ic]
                  const on = draft.icon === ic
                  return (
                    <button key={ic} type="button" onClick={() => setDraft({ ...draft, icon: ic })} aria-pressed={on} aria-label={ic} className={`grid aspect-square place-items-center rounded-xl ${on ? 'bg-coin ring-2 ring-coin-dark' : 'bg-mist'}`}>
                      <I aria-hidden className="size-6" />
                    </button>
                  )
                })}
              </div>
              <p className="mt-1 text-xs text-ink-soft">Subir una foto queda para la versión real.</p>
            </fieldset>
            <Field label="Fecha (opcional)">
              <input type="date" className={inputCls} value={draft.date ?? ''} onChange={(e) => setDraft({ ...draft, date: e.target.value || undefined })} />
            </Field>
            <Button3D type="submit" variant="lilac" className="w-full">
              Guardar meta
            </Button3D>
          </form>
        )}
      </Sheet>
    </>
  )
}

/* ---------- Cuánto cuesta por mes (para que el adulto calcule) ---------- */

const hours = (min: number) => {
  const h = Math.floor(min / 60), m = min % 60
  return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`
}

function BudgetEstimate({ rules }: { rules: Rules }) {
  const [perWeek, setPerWeek] = useState(5)
  const avg = rules.gamePayouts.reduce((n, x) => n + x, 0) / rules.gamePayouts.length
  const week = Math.min(rules.weeklyCap, perWeek * avg)
  const month = Math.round((week * 52) / 12)
  return (
    <div className="mt-4 rounded-2xl bg-lilac p-4">
      <label htmlFor="juegos-semana" className="flex items-center justify-between text-sm font-bold text-ink">
        <span>Si juega {perWeek} {perWeek === 1 ? 'juego' : 'juegos'} por semana</span>
        <span className="text-ink-soft">{hours(perWeek * GAME_MINUTES)} de estudio</span>
      </label>
      <input
        id="juegos-semana"
        type="range"
        min={1}
        max={14}
        value={perWeek}
        onChange={(e) => setPerWeek(Number(e.target.value))}
        className="mt-2 w-full accent-[#9B82E0]"
      />
      <p className="mt-2 font-display text-2xl font-semibold text-ink tabular-nums">
        {money(month)} <span className="text-base font-bold text-ink-soft">por mes, por hijo</span>
      </p>
      {week >= rules.weeklyCap && <p className="mt-1 text-xs font-bold text-ink-soft">Llega al tope semanal de {money(rules.weeklyCap)}.</p>}
    </div>
  )
}

/* ---------- Más ---------- */

export function AdultMore() {
  const { d } = useStore()
  const items: { screen: Screen; label: string; desc: string; icon: typeof Users }[] = [
    { screen: 'adultGoals', label: 'Premios y objetivos', desc: 'Qué premios canjean y cuánto cuestan', icon: Target },
    { screen: 'adultFamily', label: 'Cuentas familiares', desc: 'Hijos y otros adultos', icon: Users },
    { screen: 'adultRules', label: 'Reglas y valores', desc: 'Cuánto vale cada juego, topes y bonus', icon: SlidersHorizontal },
    { screen: 'adultSettings', label: 'Seguridad y ajustes', desc: 'PIN, avisos y tiempo de pantalla', icon: ShieldCheck },
  ]
  return (
    <>
      <Header title="Más" right={<LinkButton />} />
      <div className="space-y-3 px-4 pb-8">
        {items.map((it) => (
          <button key={it.screen} type="button" onClick={() => d({ type: 'go', screen: it.screen })} className="flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-left ring-1 ring-line hover:ring-lilac-deep">
            <span className="grid size-12 place-items-center rounded-2xl bg-mint text-teal-dark">
              <it.icon aria-hidden className="size-6" />
            </span>
            <span className="flex-1">
              <span className="block font-display text-lg font-semibold">{it.label}</span>
              <span className="block text-sm text-ink-soft">{it.desc}</span>
            </span>
            <ChevronRight aria-hidden className="size-5 text-ink-soft" />
          </button>
        ))}
        <Button3D variant="danger" className="mt-4 w-full" icon={LogOut} onClick={() => d({ type: 'reset', screen: 'welcome' })}>
          Salir
        </Button3D>
      </div>
    </>
  )
}

/* ---------- Cuentas familiares ---------- */

const GRADES = ['1.º grado', '2.º grado', '3.º grado', '4.º grado', '5.º grado', '6.º grado', '7.º grado']

export function AdultFamily() {
  const { s, d } = useStore()
  const [kidSheet, setKidSheet] = useState<null | { id?: string; name: string; age: number; grade: string }>(null)
  const [inv, setInv] = useState<null | { name: string; contact: string; permission: 'ver' | 'administrar' }>(null)
  return (
    <>
      <Header title="Cuentas familiares" onBack={() => d({ type: 'back' })} />
      <div className="space-y-4 px-4 pb-8">
        <Card title="Hijos" action={<Button3D size="md" variant="white" icon={Plus} onClick={() => setKidSheet({ name: '', age: 8, grade: GRADES[2] })}>Agregar</Button3D>}>
          <ul className="divide-y divide-line">
            {s.kids.map((k) => (
              <li key={k.id} className="flex items-center gap-3 py-2.5">
                <MascotSlot animal={k.animal} size={44} showLabel={false} />
                <div className="flex-1">
                  <p className="font-bold">{k.name}</p>
                  <p className="text-sm text-ink-soft">
                    {k.age} años · {k.grade}
                  </p>
                </div>
                <button type="button" onClick={() => setKidSheet({ id: k.id, name: k.name, age: k.age, grade: k.grade })} className="grid size-11 place-items-center rounded-xl hover:bg-mist" aria-label={`Editar a ${k.name}`}>
                  <Pencil aria-hidden className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Adultos" action={<Button3D size="md" variant="white" icon={UserPlus} onClick={() => setInv({ name: '', contact: '', permission: 'ver' })}>Invitar</Button3D>}>
          <ul className="divide-y divide-line">
            <li className="flex items-center gap-3 py-2.5">
              <span className="grid size-11 place-items-center rounded-xl bg-lilac-deep text-ink font-display font-semibold">{s.adult.name[0]}</span>
              <div className="flex-1">
                <p className="font-bold">{s.adult.name} (vos)</p>
                <p className="text-sm text-ink-soft">Titular · administra todo</p>
              </div>
            </li>
            {s.invites.map((i) => (
              <li key={i.id} className="flex items-center gap-3 py-2.5">
                <span className="grid size-11 place-items-center rounded-xl bg-mint font-display font-semibold text-teal-dark">{i.name[0]}</span>
                <div className="flex-1">
                  <p className="font-bold">{i.name}</p>
                  <p className="text-sm text-ink-soft">
                    {i.permission === 'ver' ? 'Solo ver' : 'Administrar'} · {i.status === 'activo' ? 'Activo' : 'Invitación enviada'}
                  </p>
                </div>
                <button type="button" onClick={() => d({ type: 'removeInvite', id: i.id })} className="grid size-11 place-items-center rounded-xl text-coral-dark hover:bg-coral-soft" aria-label={`Quitar a ${i.name}`}>
                  <Trash2 aria-hidden className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Sheet open={!!kidSheet} onClose={() => setKidSheet(null)} title={kidSheet?.id ? 'Editar perfil' : 'Agregar hijo'}>
        {kidSheet && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (kidSheet.name.trim().length < 2) return
              if (kidSheet.id) d({ type: 'updateKid', id: kidSheet.id, patch: { name: kidSheet.name.trim(), age: kidSheet.age, grade: kidSheet.grade } })
              else {
                d({ type: 'addKid', name: kidSheet.name.trim(), age: kidSheet.age, grade: kidSheet.grade })
                d({ type: 'toast', text: `${kidSheet.name.trim()} va a hacer la nivelación al entrar a jugar.` })
              }
              setKidSheet(null)
            }}
          >
            <Field label="Nombre">
              <input className={inputCls} value={kidSheet.name} onChange={(e) => setKidSheet({ ...kidSheet, name: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Edad">
                <select className={inputCls} value={kidSheet.age} onChange={(e) => setKidSheet({ ...kidSheet, age: Number(e.target.value) })}>
                  {[7, 8, 9, 10, 11, 12].map((a) => (
                    <option key={a} value={a}>
                      {a} años
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Grado">
                <select className={inputCls} value={kidSheet.grade} onChange={(e) => setKidSheet({ ...kidSheet, grade: e.target.value })}>
                  {GRADES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Button3D type="submit" variant="lilac" className="w-full">
              Guardar
            </Button3D>
          </form>
        )}
      </Sheet>

      <Sheet open={!!inv} onClose={() => setInv(null)} title="Invitar a otro adulto">
        {inv && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (inv.name.trim().length < 2 || inv.contact.trim().length < 5) return
              d({ type: 'invite', invite: { id: newId(), name: inv.name.trim(), contact: inv.contact.trim(), permission: inv.permission, status: 'pendiente' } })
              d({ type: 'toast', text: 'Invitación simulada (no se envía nada).' })
              setInv(null)
            }}
          >
            <Field label="Nombre">
              <input className={inputCls} value={inv.name} onChange={(e) => setInv({ ...inv, name: e.target.value })} placeholder="Ej.: Diego (papá)" />
            </Field>
            <Field label="Email o celular">
              <input className={inputCls} value={inv.contact} onChange={(e) => setInv({ ...inv, contact: e.target.value })} />
            </Field>
            <fieldset>
              <legend className="mb-1.5 font-bold">Permisos</legend>
              <div className="grid grid-cols-2 gap-2">
                {(['ver', 'administrar'] as const).map((p) => (
                  <label key={p} className={`flex min-h-14 cursor-pointer flex-col justify-center rounded-2xl p-3 ring-2 ${inv.permission === p ? 'bg-lilac ring-lilac-deep' : 'bg-mist ring-line'}`}>
                    <input type="radio" name="perm" className="sr-only" checked={inv.permission === p} onChange={() => setInv({ ...inv, permission: p })} />
                    <span className="font-bold">{p === 'ver' ? 'Solo ver' : 'Administrar'}</span>
                    <span className="text-xs text-ink-soft">{p === 'ver' ? 'Ve alcancías e informes' : 'También aprueba premios y cambia reglas'}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Button3D type="submit" variant="lilac" className="w-full" icon={UserPlus}>
              Enviar invitación
            </Button3D>
          </form>
        )}
      </Sheet>
    </>
  )
}

/* ---------- Reglas y valores ---------- */

function MoneyInput({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <Field label={label} hint={hint}>
      <input className={inputCls} inputMode="numeric" value={money(value)} onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '')))} />
    </Field>
  )
}

export function AdultRules() {
  const { s, d } = useStore()
  const [r, setR] = useState<Rules>(s.rules)
  const gate = usePinGate()
  const changed = JSON.stringify(r) !== JSON.stringify(s.rules)
  return (
    <>
      <Header title="Reglas y valores" onBack={() => d({ type: 'back' })} />
      <div className="space-y-4 px-4 pb-8">
        <Card title="Capicoins por dificultad">
          <p className="mb-3 text-sm text-ink-soft">
            Cada juego dura unos {GAME_MINUTES} minutos (4 etapas). El premio se suma al terminarlo y crece con el nivel de dificultad.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {r.gamePayouts.map((value, i) => (
              <MoneyInput key={i} label={`Dificultad ${i + 1}`} value={value} onChange={(v) => setR({ ...r, gamePayouts: r.gamePayouts.map((x, index) => index === i ? v : x) as Rules['gamePayouts'] })} />
            ))}
          </div>
          <BudgetEstimate rules={r} />
        </Card>
        <Card title="Límites y bonus">
          <div className="space-y-4">
            <MoneyInput label="Tope por semana (por hijo)" value={r.weeklyCap} onChange={(v) => setR({ ...r, weeklyCap: v })} hint="Al llegar al tope, sigue jugando pero no suma a la alcancía." />
            <MoneyInput label="Bonus por racha de 5 días" value={r.streakBonus} onChange={(v) => setR({ ...r, streakBonus: v })} />
            <MoneyInput label="Bonus por subir de nivel" value={r.levelBonus} onChange={(v) => setR({ ...r, levelBonus: v })} />
          </div>
        </Card>
        <Card>
          <Toggle
            checked={r.autoCredit}
            onChange={(v) => setR({ ...r, autoCredit: v })}
            label="Acreditar premios solos"
            description={r.autoCredit ? 'Se suman a la alcancía al terminar cada juego.' : 'Cada premio espera tu aprobación en el panel.'}
          />
        </Card>
        <Button3D
          variant="lilac"
          className="w-full"
          icon={KeyRound}
          disabled={!changed}
          onClick={() =>
            gate.ask('Confirmá los cambios', () => {
              d({ type: 'setRules', rules: r })
              d({ type: 'toast', text: 'Reglas guardadas.' })
            })
          }
        >
          Guardar con PIN
        </Button3D>
      </div>
      {gate.modal}
    </>
  )
}

/* ---------- Seguridad y ajustes ---------- */

export function AdultSettings() {
  const { s, d } = useStore()
  const set = s.settings
  const gate = usePinGate()
  const [pinSheet, setPinSheet] = useState(false)
  const [p1, setP1] = useState('')
  const [p2, setP2] = useState('')
  return (
    <>
      <Header title="Seguridad y ajustes" onBack={() => d({ type: 'back' })} />
      <div className="space-y-4 px-4 pb-8">
        <Card title="Seguridad">
          <button
            type="button"
            onClick={() =>
              gate.ask('Ingresá tu PIN actual', () => {
                setP1('')
                setP2('')
                setPinSheet(true)
              })
            }
            className="flex min-h-14 w-full items-center gap-3 text-left"
          >
            <KeyRound aria-hidden className="size-5 text-teal-dark" />
            <span className="flex-1 font-bold">Cambiar PIN</span>
            <ChevronRight aria-hidden className="size-5 text-ink-soft" />
          </button>
          <p className="text-sm text-ink-soft">El PIN protege esta app y los cambios de reglas. Los capicoins son puntos de juego; los premios reales los elegís y entregás vos.</p>
        </Card>
        <Card title="Avisos">
          <Toggle checked={set.notifications} onChange={(v) => d({ type: 'setSettings', settings: { ...set, notifications: v } })} label="Notificaciones" description="Premios, metas cumplidas e informe mensual." />
        </Card>
        <Card title="Tiempo de pantalla">
          <Field label="Límite por día" hint="Al llegar, el personaje lo invita a descansar.">
            <select className={inputCls} value={set.screenLimitMin} onChange={(e) => d({ type: 'setSettings', settings: { ...set, screenLimitMin: Number(e.target.value) } })}>
              {[15, 30, 45, 60, 90].map((m) => (
                <option key={m} value={m}>
                  {m} minutos
                </option>
              ))}
            </select>
          </Field>
        </Card>
        <Card title="Accesorios">
          <Toggle
            checked={set.brandAccessories}
            onChange={(v) => d({ type: 'setSettings', settings: { ...set, brandAccessories: v } })}
            label="Accesorios de marcas"
            description="Apagado por defecto. Si lo prendés, pueden aparecer accesorios de marcas aliadas."
          />
        </Card>
        <p className="flex items-center gap-2 px-1 text-sm text-ink-soft">
          <Bell aria-hidden className="size-4" /> Prototipo: los cambios duran mientras la página esté abierta.
        </p>
      </div>
      <Sheet open={pinSheet} onClose={() => setPinSheet(false)} title="Nuevo PIN">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!/^\d{4}$/.test(p1) || p1 !== p2) return
            d({ type: 'setPin', pin: p1 })
            d({ type: 'toast', text: 'PIN actualizado.' })
            setPinSheet(false)
          }}
        >
          <Field label="Nuevo PIN (4 números)">
            <input className={inputCls} type="password" inputMode="numeric" value={p1} onChange={(e) => setP1(e.target.value.replace(/\D/g, '').slice(0, 4))} autoComplete="new-password" />
          </Field>
          <Field label="Repetilo">
            <input className={inputCls} type="password" inputMode="numeric" value={p2} onChange={(e) => setP2(e.target.value.replace(/\D/g, '').slice(0, 4))} autoComplete="new-password" />
          </Field>
          {p2.length === 4 && p1 !== p2 && <p className="font-bold text-coral-dark">No coinciden.</p>}
          <Button3D type="submit" variant="lilac" className="w-full" disabled={!/^\d{4}$/.test(p1) || p1 !== p2}>
            Guardar PIN
          </Button3D>
        </form>
      </Sheet>
      {gate.modal}
    </>
  )
}
