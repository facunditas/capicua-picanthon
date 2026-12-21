import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Bell, BellOff, BookOpen, Calculator, ChevronRight, Clock, Coffee, FlaskConical, Flame, Gamepad2, Gift, House, Languages, Lock, PawPrint, PiggyBank, Play, Shield, Sparkles, Star, Trophy, X, Zap } from 'lucide-react'
import {
  ACCESSORIES,
  ITEMS,
  REWARDS,
  type AccessoryId,
  type ItemId,
  ANIMALS,
  FUN_FACTS,
  GAME_MINUTES,
  LEVELS_PER_UNIT,
  SUBJECTS,
  SUBJECT_ORDER,
  UNITS,
  type SubjectId,
} from '../data/demo'
import { GAME_STAGES, buildGame, type Stage } from '../data/activities'
import { money, shortDate, useActiveKid, useStore, type Screen } from '../state/store'
import { BottomNav, Button3D, Coin121, Confetti, ConfirmButton, GOAL_ICON_MAP, JarCard, PathNode, ProgressBar, SpeakButton, SpeechBubble, type NodeState } from '../components/ui'
import { Mascot, itemSrc, lookSrc, poseSrc, rewardSrc, type Pose } from '../components/mascot'
import { play, setSoundOn } from '../lib/sound'
import { ActivityView, correctAnswer, type OpenAnswer } from '../components/activity'

/* ---------- Frases de Cúa cuando lo tocan ---------- */

const TAP_LINES: { pose: Pose; text: string }[] = [
  { pose: 'festejo', text: '¡Jiji, me hacés cosquillas!' },
  { pose: 'baile', text: '¡Mirá cómo bailo!' },
  { pose: 'moneda', text: '¡Cada juego es una moneda más!' },
  { pose: 'pensando', text: 'Mmm… ¿qué aprendemos hoy?' },
  { pose: 'saludo', text: '¡Hola, hola! ¿Jugamos un ratito?' },
  { pose: 'ups', text: '¡Ups! Casi me caigo.' },
]

function useTapMascot(first: string) {
  const [i, setI] = useState(-1)
  const [bump, setBump] = useState(0)
  const [fact, setFact] = useState<string | null>(null)
  const tap = () => {
    play('boing')
    setBump((b) => b + 1)
    // Cada tanto, un dato curioso
    if (Math.random() < 0.3) {
      setFact(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)])
      setI((x) => (x + 1) % TAP_LINES.length)
    } else {
      setFact(null)
      setI((x) => (x + 1) % TAP_LINES.length)
    }
  }
  const pose: Pose = i < 0 ? 'idle' : TAP_LINES[i].pose
  const text = fact ? `¿Sabías? ${fact}` : i < 0 ? first : TAP_LINES[i].text
  return { pose, text, bump, tap }
}

/* ---------- Marco del modo chico ---------- */

const KID_TABS = [
  { id: 'kidHome', label: 'Inicio', icon: House },
  { id: 'kidGames', label: 'Juegos', icon: Gamepad2 },
  { id: 'kidCharacter', label: 'Personaje', icon: PawPrint },
  { id: 'kidPiggy', label: 'Alcancía', icon: PiggyBank },
] as const

export function SoundSync() {
  const { s } = useStore()
  useEffect(() => setSoundOn(s.soundOn), [s.soundOn])
  return null
}

export function KidShell({ children }: { children: ReactNode }) {
  const { s, d } = useStore()
  const kid = useActiveKid()
  return (
    <div className="kid-bg relative flex h-full flex-col">
      <header className="flex min-h-16 shrink-0 items-center gap-2 px-4">
        <span className="flex items-center gap-1.5 rounded-full bg-peach px-3 py-1.5 ring-2 ring-peach-deep">
          <Flame aria-hidden className="anim-float size-5 fill-coral text-coral-dark" strokeWidth={2.5} />
          <span className="font-display text-lg font-semibold leading-none text-coral-dark">{kid.streak}</span>
          <span className="text-sm font-extrabold text-coral-dark">{kid.streak === 1 ? 'día' : 'días'}</span>
        </span>
        <button
          type="button"
          onClick={() => d({ type: 'go', screen: 'kidPiggy', replace: true })}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-butter px-3 py-1 ring-2 ring-butter-deep"
          aria-label={`Tu alcancía: ${money(kid.balance)}`}
        >
          <Coin121 size={22} />
          <span className="font-display text-lg font-semibold leading-none text-butter-ink tabular-nums">{money(kid.balance)}</span>
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => d({ type: 'toggleSound' })}
          className="grid size-11 place-items-center rounded-xl bg-white shadow-[0_3px_0_#EADBC2]"
          aria-label={s.soundOn ? 'Apagar los ruiditos del juego' : 'Prender los ruiditos del juego'}
          aria-pressed={s.soundOn}
        >
          {s.soundOn ? <Bell aria-hidden className="size-5 text-teal-dark" /> : <BellOff aria-hidden className="size-5 text-ink-soft" />}
        </button>
      </header>
      <main key={s.screen} className="no-scrollbar flex-1 overflow-y-auto">{children}</main>
      <BottomNav
        items={[...KID_TABS]}
        active={s.screen as (typeof KID_TABS)[number]['id']}
        onSelect={(id) => {
          play('tap')
          d({ type: 'go', screen: id as Screen, replace: true })
        }}
      />
    </div>
  )
}

/* ---------- Sorpresa del día (no da plata: da un dato y un baile) ---------- */

function DailyChest() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const [open, setOpen] = useState(false)
  const fact = useMemo(() => FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)], [])
  if (s.chestOpened[kid.id] && !open) return null
  return (
    <>
      {!s.chestOpened[kid.id] && (
        <button
          type="button"
          onClick={() => {
            play('chest')
            setOpen(true)
            d({ type: 'openChest', kidId: kid.id })
          }}
          className="btn-3d mt-4 flex w-full items-center gap-4 rounded-3xl bg-butter p-4 text-left shadow-[0_5px_0_#FFD86B] ring-2 ring-butter-deep"
        >
          <span className="anim-chest grid size-14 shrink-0 place-items-center rounded-2xl bg-coral shadow-[0_4px_0_#B93A26]">
            <Gift aria-hidden className="size-8 text-ink" strokeWidth={2.5} />
          </span>
          <span>
            <span className="block font-display text-xl font-semibold text-ink">¡Sorpresa del día!</span>
            <span className="block text-sm font-bold text-ink-soft">Tocá para abrirla</span>
          </span>
        </button>
      )}
      {open && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink/50 px-6" role="dialog" aria-modal="true" aria-label="Sorpresa del día" onClick={() => setOpen(false)}>
          <Confetti />
          <div className="anim-pop w-full rounded-[32px] bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="-mt-20 flex justify-center">
              <Mascot animal={kid.animal} pose="baile" equipped={kid.equipped} item={kid.item} size={150} bump={1} />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-ink">¡Dato curioso!</p>
            <p className="mt-2 text-lg font-semibold text-ink-soft">{fact}</p>
            <div className="mt-2 flex justify-center">
              <SpeakButton text={`Dato curioso: ${fact}`} />
            </div>
            <Button3D className="mt-4 w-full" icon={Sparkles} onClick={() => setOpen(false)}>
              ¡Qué bueno!
            </Button3D>
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- Inicio ---------- */

export function KidHome() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const subject = kid.currentSubject
  const sub = SUBJECTS[subject]
  const { unit, level } = kid.progress[subject]
  const nextAcc = REWARDS.find((a) => a.games > kid.gamesTotal)
  const reply = s.answers.find((x) => x.kidId === kid.id && x.reply)
  const cua = useTapMascot(reply ? `¡${s.adult.name} leyó lo que escribiste! Te dijo: “${reply.reply}”` : `¡Hola, ${kid.name}! ¿Jugamos?`)

  type N = { key: string; state: NodeState; label: string; reward?: string; onClick?: () => void }
  const nodes: N[] = []
  if (unit === 0 || !kid.placementDone) {
    nodes.push({
      key: 'placement',
      state: kid.placementDone ? 'done' : 'placement',
      label: kid.placementDone ? 'Nivelación completada' : 'Nivelación: descubrí tus superpoderes',
      onClick: kid.placementDone ? undefined : () => d({ type: 'go', screen: 'placement' }),
    })
  }
  for (let i = 0; i < LEVELS_PER_UNIT; i++) {
    const st: NodeState = !kid.placementDone ? 'locked' : i < level ? 'done' : i === level ? 'current' : 'locked'
    nodes.push({
      key: `l${i}`,
      state: st,
      label: `Nivel ${i + 1}${st === 'done' ? ', completado: jugar otra vez' : st === 'current' ? ', empezar' : ', bloqueado'}`,
      onClick: () => {
        play('pop')
        d({ type: 'play', subject })
      },
    })
    // El próximo premio aparece justo después del nivel que toca jugar
    if (nextAcc && i === Math.min(level, LEVELS_PER_UNIT - 1)) {
      nodes.push({ key: 'reward', state: 'reward', label: `Premio: ${nextAcc.name}, faltan ${nextAcc.games - kid.gamesTotal} juegos`, reward: `${nextAcc.name} · ${nextAcc.games - kid.gamesTotal} juegos más` })
    }
  }
  const offsets = [0, -60, -84, -60, 0, 60, 84, 60]

  return (
    <div className="px-4 pb-10">
      {/* Cúa saluda y reacciona cuando lo tocan */}
      <div className="flex items-end gap-2">
        <Mascot animal={kid.animal} pose={cua.pose} equipped={kid.equipped} item={kid.item} size={112} name={kid.petName} float bump={cua.bump} onTap={cua.tap} />
        <div className="mb-5 flex-1">
          <SpeechBubble tone={reply ? 'lilac' : 'white'}>{cua.text}</SpeechBubble>
        </div>
      </div>

      <DailyChest />

      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Materia">
        {SUBJECT_ORDER.map((sid) => {
          const on = sid === subject
          const S = SUBJECTS[sid]
          return (
            <button
              key={sid}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => {
                play('tap')
                d({ type: 'updateKid', id: kid.id, patch: { currentSubject: sid } })
              }}
              className={`btn-3d min-h-12 shrink-0 rounded-2xl px-4 font-display font-semibold text-ink ${on ? 'ring-2 ring-ink/70' : ''}`}
              style={{ background: on ? S.deep : S.pastel, boxShadow: `0 4px 0 ${S.deep}` }}
            >
              {S.name}
            </button>
          )
        })}
      </div>

      <div className="relative mt-4 overflow-hidden rounded-3xl px-5 py-4" style={{ background: sub.pastel, boxShadow: `0 5px 0 ${sub.deep}` }}>
        <span aria-hidden className="absolute -right-6 -top-8 size-28 rounded-full opacity-60" style={{ background: sub.deep }} />
        <span aria-hidden className="absolute -bottom-10 right-16 size-16 rounded-full opacity-40" style={{ background: sub.deep }} />
        <p className="relative text-sm font-extrabold text-ink-soft">
          Unidad {unit + 1} · {sub.name}
        </p>
        <p className="relative font-display text-2xl font-semibold text-ink">{UNITS[subject][unit]}</p>
      </div>

      <ol className="relative mt-14 flex flex-col items-center gap-12" aria-label="Camino de niveles">
        {nodes.map((n, i) => {
          const cur = offsets[i % offsets.length]
          const prev = offsets[(i - 1 + offsets.length) % offsets.length]
          return (
            <li key={n.key} className="relative">
              {i > 0 &&
                [0.2, 0.5, 0.8].map((t) => (
                  <span
                    key={t}
                    aria-hidden
                    className="absolute left-1/2 size-2.5 rounded-full"
                    style={{ top: -48 + 48 * t - 5, transform: `translateX(${prev + (cur - prev) * t - 5}px)`, background: sub.deep }}
                  />
                ))}
              <PathNode
                state={n.state}
                label={n.label}
                onClick={n.onClick}
                offset={cur}
                rewardLabel={n.reward}
                rewardImg={n.state === 'reward' && nextAcc ? rewardSrc(nextAcc, kid.animal) : undefined}
                tint={{ bg: sub.deep, shadow: sub.color }}
              />
            </li>
          )
        })}
        <li className="flex flex-col items-center gap-2 pt-2 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-butter ring-4 ring-butter-deep">
            <Trophy aria-hidden className="size-8 text-coin-dark" />
          </span>
          <span className="text-sm font-bold text-ink-soft">Al terminar la unidad: ¡bonus por subir de nivel!</span>
        </li>
      </ol>
    </div>
  )
}

/* ---------- Juegos ---------- */

const SUBJECT_ICON = { mat: Calculator, ing: Languages, len: BookOpen, cie: FlaskConical } as const

export function KidGames() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const [open, setOpen] = useState<SubjectId>(kid.currentSubject)
  return (
    <div className="space-y-4 px-4 pb-10">
      <div className="flex items-center gap-2 pt-1">
        <Mascot animal={kid.animal} pose="pensando" size={70} badges={false} />
        <h1 className="flex-1 font-display text-3xl font-semibold">¿A qué jugamos?</h1>
        <SpeakButton text="¿A qué jugamos? Elegí una materia y tocá jugar." />
      </div>
      {SUBJECT_ORDER.map((sid) => {
        const S = SUBJECTS[sid]
        const pr = kid.progress[sid]
        const isOpen = open === sid
        return (
          <section key={sid} className="overflow-hidden rounded-[28px]" style={{ background: S.pastel, boxShadow: `0 5px 0 ${S.deep}` }}>
            <button
              type="button"
              onClick={() => {
                play('tap')
                setOpen(sid)
              }}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-3 p-4 text-left"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-white shadow-[0_3px_0_rgba(0,0,0,0.06)]" style={{ color: S.color }}>
                {(() => {
                  const I = SUBJECT_ICON[sid]
                  return <I aria-hidden className="size-7" strokeWidth={2.5} />
                })()}
              </span>
              <span className="flex-1">
                <span className="block font-display text-xl font-semibold text-ink">{S.name}</span>
                <span className="block text-sm font-bold text-ink-soft">
                  Unidad {pr.unit + 1}: {UNITS[sid][pr.unit]}
                </span>
                {(kid.boost[sid] ?? 0) > 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-butter px-2.5 py-0.5 text-xs font-extrabold text-butter-ink ring-2 ring-butter-deep">
                    <Coin121 size={14} /> ¡Premio extra! +{money(kid.boost[sid] ?? 0)}
                  </span>
                )}
              </span>
              <span className="flex gap-0.5" aria-label={`Nivel ${kid.levels[sid]} de 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} aria-hidden className={`size-4 ${n <= kid.levels[sid] ? 'fill-coin text-coin-dark' : 'text-ink/20'}`} />
                ))}
              </span>
            </button>
            {isOpen && (
              <div className="mx-3 mb-3 rounded-3xl bg-white/80 p-4 pt-3">
                <ul className="space-y-2">
                  {UNITS[sid].map((u, i) => {
                    const done = i < pr.unit
                    const cur = i === pr.unit
                    return (
                      <li key={u} className="flex items-center gap-3 rounded-2xl p-2" style={cur ? { background: S.pastel } : undefined}>
                        <span
                          className="grid size-9 place-items-center rounded-full text-sm font-extrabold text-ink"
                          style={{ background: done ? S.deep : cur ? '#FF6F59' : '#EEE7DB' }}
                        >
                          {done ? '✓' : cur ? i + 1 : <Lock aria-hidden className="size-4 text-[#7B7266]" />}
                        </span>
                        <span className="flex-1">
                          <span className={`block font-bold ${done || cur ? 'text-ink' : 'text-ink-soft'}`}>{u}</span>
                          {cur && <ProgressBar value={pr.level} max={LEVELS_PER_UNIT} color={S.color} height={8} label={`Nivel ${pr.level} de ${LEVELS_PER_UNIT}`} />}
                        </span>
                        {!done && !cur && <span className="sr-only">Bloqueada</span>}
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-3 flex items-center justify-center gap-4 text-sm font-bold text-ink-soft">
                  <span className="flex items-center gap-1">
                    <Clock aria-hidden className="size-4" /> {GAME_STAGES} etapas · ≈ {GAME_MINUTES} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Coin121 size={18} /> premio {money(s.rules.gamePayouts[Math.min(4, pr.level)] + (kid.boost[sid] ?? 0))}
                  </span>
                </div>
                <Button3D
                  className="mt-3 w-full"
                  icon={Gamepad2}
                  onClick={() => {
                    play('pop')
                    d({ type: 'play', subject: sid })
                  }}
                >
                  {loadGame(kid.id, sid) ? `Seguir el juego (etapa ${loadGame(kid.id, sid)!.stage + 1} de ${GAME_STAGES})` : `Jugar nivel ${pr.level + 1}`}
                </Button3D>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

/* ---------- Juego: 4 etapas, unos 20 minutos. Se puede pausar ---------- */

interface SavedGame {
  subject: SubjectId
  stages: Stage[]
  stage: number
  item: number
  correct: number
  total: number
  startedAt: string
}

const gameKey = (kidId: string, subject: SubjectId) => `capicua-juego-${kidId}-${subject}`

export function loadGame(kidId: string, subject: SubjectId): SavedGame | null {
  try {
    const g = JSON.parse(localStorage.getItem(gameKey(kidId, subject)) || 'null') as SavedGame | null
    return g && g.stages?.length === GAME_STAGES ? g : null
  } catch {
    return null
  }
}

export function KidPlay() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const subject = s.playSubject
  const S = SUBJECTS[subject]
  const [g, setG] = useState<SavedGame>(
    () =>
      loadGame(kid.id, subject) ?? {
        subject,
        stages: buildGame(subject, kid.levels[subject]),
        stage: 0,
        item: 0,
        correct: 0,
        total: 0,
        startedAt: new Date().toISOString(),
      },
  )
  const [resumed] = useState(() => g.item > 0 || g.stage > 0)
  const [last, setLast] = useState<boolean | null>(null)
  const [combo, setCombo] = useState(0)
  const [between, setBetween] = useState(false)
  const [leaving, setLeaving] = useState(false)

  // Guarda el avance cada vez que cambia: si sale, sigue después desde acá
  useEffect(() => {
    localStorage.setItem(gameKey(kid.id, subject), JSON.stringify(g))
  }, [g, kid.id, subject])

  const stage = g.stages[g.stage]
  const q = stage.items[g.item]
  const isLastItem = g.item + 1 >= stage.items.length
  const isLastStage = g.stage + 1 >= g.stages.length
  const doneItems = g.stages.slice(0, g.stage).reduce((n, st) => n + st.items.length, 0) + g.item + (last !== null ? 1 : 0)
  const allItems = g.stages.reduce((n, st) => n + st.items.length, 0)

  const answered = (ok: boolean, open?: OpenAnswer, given?: string) => {
    setLast(ok)
    if (!ok && !open) d({ type: 'logMistake', rec: { kidId: kid.id, subject, prompt: q.prompt, given: given ?? '', correct: correctAnswer(q), explain: q.explain } })
    // Las respuestas escritas no se corrigen: no suman ni cortan la racha
    if (!open) setCombo((c) => (ok ? c + 1 : 0))
    if (open) d({ type: 'submitAnswer', kidId: kid.id, subject, prompt: open.prompt, text: open.text })
  }

  const next = () => {
    const correct = g.correct + (last ? 1 : 0)
    const total = g.total + 1
    setLast(null)
    if (!isLastItem) {
      setG({ ...g, item: g.item + 1, correct, total })
      return
    }
    if (isLastStage) {
      localStorage.removeItem(gameKey(kid.id, subject))
      d({ type: 'completeGame', subject, correct, total })
      return
    }
    play('win')
    setG({ ...g, stage: g.stage + 1, item: 0, correct, total })
    setBetween(true)
  }

  if (between) {
    const done = g.stages[g.stage - 1]
    return (
      <div className="kid-bg flex h-full flex-col items-center px-6 pb-8 pt-10 text-center">
        <Confetti />
        <StageDots stages={g.stages} current={g.stage} />
        <Mascot animal={kid.animal} name={kid.petName} equipped={kid.equipped} item={kid.item} size={170} pose="baile" bump={g.stage} />
        <h1 className="mt-3 font-display text-3xl font-semibold text-ink">¡Terminaste: {done.name}!</h1>
        <p className="mt-1 font-bold text-ink-soft">
          Etapa {g.stage} de {g.stages.length}. El premio se suma al terminar las {g.stages.length}.
        </p>
        <div className="mt-5 w-full rounded-3xl p-4 text-left" style={{ background: S.pastel, boxShadow: `0 5px 0 ${S.deep}` }}>
          <p className="text-sm font-extrabold text-ink-soft">Lo que sigue · unos {stage.minutes} min</p>
          <p className="font-display text-xl font-semibold text-ink">{stage.name}</p>
          <p className="text-sm font-semibold text-ink">{stage.goal}</p>
        </div>
        <div className="mt-auto w-full space-y-3">
          <Button3D className="w-full" icon={ChevronRight} onClick={() => setBetween(false)}>
            Seguir
          </Button3D>
          <Button3D variant="white" className="w-full" icon={Coffee} onClick={() => d({ type: 'reset', screen: 'kidHome' })}>
            Descansar y seguir después
          </Button3D>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
    <div className="kid-bg no-scrollbar flex h-full flex-col overflow-y-auto px-5 pb-6 pt-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setLeaving(true)} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white shadow-[0_3px_0_#EADBC2]" aria-label="Pausar el juego">
          <X aria-hidden className="size-6" />
        </button>
        <div className="flex-1">
          <ProgressBar value={doneItems} max={allItems} color={S.color} track="#F0E6D6" height={16} label={`Actividad ${doneItems} de ${allItems}`} />
        </div>
        <span className="rounded-full bg-white px-3 py-1.5 text-sm font-extrabold text-ink-soft ring-2 ring-line">
          Etapa {g.stage + 1}/{g.stages.length}
        </span>
      </div>
      <div className="mb-3 mt-2 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-ink-soft">
          {S.name} · {stage.name} · {g.item + 1} de {stage.items.length}
        </p>
        {combo >= 2 && (
          <span key={combo} className="anim-pop flex items-center gap-1 rounded-full bg-coral px-3 py-1 text-sm font-extrabold text-ink">
            <Zap aria-hidden className="size-4 fill-ink" /> ¡{combo} seguidas!
          </span>
        )}
      </div>
      {resumed && g.item === 0 && g.stage > 0 && last === null && (
        <p className="mb-3 rounded-2xl bg-white/80 px-3 py-2 text-sm font-bold text-ink-soft">Seguís donde dejaste: etapa {g.stage + 1} de {g.stages.length}.</p>
      )}
      <ActivityView
        key={q.id}
        a={q}
        animal={kid.animal}
        petName={kid.petName}
        equipped={kid.equipped}
        item={kid.item}
        onAnswered={answered}
        onNext={next}
        nextLabel={isLastItem ? (isLastStage ? 'Terminar el juego' : 'Terminar la etapa') : 'Seguir'}
      />
    </div>
      {leaving && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-cream/95 px-8 text-center" role="dialog" aria-modal="true" aria-label="Pausa">
          <Mascot animal={kid.animal} name={kid.petName} equipped={kid.equipped} item={kid.item} size={140} pose="pensando" />
          <h2 className="font-display text-3xl font-semibold">¿Hacemos una pausa?</h2>
          <p className="font-semibold text-ink-soft">
            Tu avance queda guardado. Te faltan {allItems - doneItems} actividades y el premio se suma cuando termines las {g.stages.length} etapas.
          </p>
          <Button3D className="w-full" icon={Play} onClick={() => setLeaving(false)}>
            Seguir jugando
          </Button3D>
          <Button3D variant="white" className="w-full" onClick={() => d({ type: 'reset', screen: 'kidHome' })}>
            Seguir más tarde
          </Button3D>
        </div>
      )}
    </div>
  )
}

function StageDots({ stages, current }: { stages: Stage[]; current: number }) {
  return (
    <ol className="mb-4 flex gap-2" aria-label={`Etapa ${current + 1} de ${stages.length}`}>
      {stages.map((st, i) => (
        <li key={st.name} className={`h-3 w-12 rounded-full ${i < current ? 'bg-teal' : i === current ? 'bg-coral' : 'bg-white ring-2 ring-line'}`}>
          <span className="sr-only">{st.name}</span>
        </li>
      ))}
    </ol>
  )
}

/* ---------- Resultado: lluvia de monedas ---------- */

function useCountUp(target: number, ms = 900) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setV(target)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return v
}

export function KidResult() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const r = s.lastResult
  const total = r ? r.earned + r.bonus : 0
  const shown = useCountUp(total)
  useEffect(() => {
    play('win')
    if (total > 0) {
      const t = [500, 700, 900].map((ms) => setTimeout(() => play('coin'), ms))
      return () => t.forEach(clearTimeout)
    }
  }, [total])
  if (!r) return null
  const acc = r.newReward
  const mistakes = s.mistakes.filter((m) => m.kidId === kid.id && m.subject === r.subject).slice(0, Math.min(3, r.total - r.correct))
  const perfect = r.correct === r.total
  const stars = Math.max(1, Math.round((r.correct / r.total) * 5))
  const message = perfect
    ? `¡Perfecto! Las ${r.total} bien.`
    : stars >= 4
      ? `${r.correct} de ${r.total} bien. ¡Cada vez te sale mejor!`
      : `${r.correct} de ${r.total} bien. Practicando, sale.`
  return (
    <div className="kid-bg relative flex h-full flex-col overflow-y-auto px-5 pb-6 pt-6">
      <Confetti />
      <div className="flex flex-col items-center text-center">
        <Mascot animal={kid.animal} pose={perfect ? 'festejo' : 'baile'} equipped={kid.equipped} item={kid.item} size={170} bump={1} />
        <h1 className="mt-2 font-display text-3xl font-semibold">¡Terminaste las 4 etapas!</h1>
        <div className="mt-1 flex gap-1" aria-label={`${r.correct} de ${r.total} bien`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} aria-hidden className={`anim-pop size-8 ${i < stars ? 'fill-coin text-coin-dark' : 'text-ink/20'}`} style={{ animationDelay: `${200 + i * 120}ms` }} />
          ))}
        </div>
        <p className="mt-1 font-bold text-ink-soft">{message}</p>
      </div>

      {/* Primero lo que aprendió */}
      <section className="anim-pop mt-4 rounded-[28px] bg-white p-5 shadow-[0_5px_0_#EBE5F2]" aria-label="Lo que aprendiste">
        <p className="text-sm font-extrabold text-ink-soft">{SUBJECTS[r.subject].name} · {UNITS[r.subject][kid.progress[r.subject].unit]}</p>
        {r.levelUp ? (
          <p className="font-display text-2xl font-semibold text-mint-ink">¡Subiste de nivel en {SUBJECTS[r.subject].name}!</p>
        ) : (
          <p className="font-display text-2xl font-semibold text-ink">
            Nivel {kid.progress[r.subject].level} de {LEVELS_PER_UNIT} de la unidad
          </p>
        )}
        <div className="mt-3">
          <ProgressBar value={kid.progress[r.subject].level} max={LEVELS_PER_UNIT} color={SUBJECTS[r.subject].color} track="#F1ECF8" height={12} label="Avance de la unidad" />
        </div>
        {mistakes.length > 0 && (
          <div className="mt-4 rounded-2xl bg-coral-soft p-3">
            <p className="font-bold text-coral-dark">Para repasar ({r.total - r.correct})</p>
            <ul className="mt-1 space-y-1.5 text-sm text-ink">
              {mistakes.map((m) => (
                <li key={m.id}>
                  {m.prompt} <span className="font-extrabold text-mint-ink">→ {m.correct}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Después, el premio */}
      <div className="anim-pop relative mt-3 flex items-center gap-3 rounded-[24px] bg-butter p-4 ring-2 ring-butter-deep" style={{ animationDelay: '200ms' }}>
        {total > 0 &&
          Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              aria-hidden
              className="coin-fly pointer-events-none absolute left-10 top-2"
              style={{ ['--tx' as string]: `${(i - 2.5) * 18}px`, ['--ty' as string]: `${40 + (i % 3) * 10}px`, animationDelay: `${300 + i * 70}ms`, opacity: 0 }}
            >
              <Coin121 size={22} />
            </span>
          ))}
        <Coin121 size={40} />
        <div className="flex-1">
          {total > 0 ? (
            <>
              <p className="font-display text-xl font-semibold tabular-nums text-butter-ink">
                Premio: +{money(shown)} {r.pending && <span className="text-sm font-bold">(falta que lo aprueben)</span>}
              </p>
              <p className="text-sm font-bold text-ink-soft">
                {r.bonus > 0 ? `${money(r.earned)} por el juego + ${money(r.bonus)} por subir de nivel. ` : ''}En tu alcancía: {money(kid.balance)}
              </p>
            </>
          ) : (
            <p className="font-bold text-ink">Llegaste al tope de premios de la semana. ¡Lo que aprendiste igual cuenta!</p>
          )}
        </div>
      </div>

      {acc && (
        <div className="anim-pop mt-4 flex items-center gap-4 rounded-[28px] bg-butter p-4 shadow-[0_5px_0_#FFD86B] ring-2 ring-butter-deep" style={{ animationDelay: '300ms' }}>
          <span className="anim-chest grid size-16 shrink-0 place-items-center rounded-2xl bg-white">
            <img src={rewardSrc(acc, kid.animal)} alt="" className="max-h-14 max-w-14 object-contain" />
          </span>
          <div>
            <p className="font-display text-xl font-semibold text-ink">
              ¡Desbloqueaste {acc.kind === 'look' ? 'un look' : 'un objeto'}: {acc.name}!
            </p>
            <p className="text-sm font-bold text-ink">Por terminar {acc.games} juegos. Elegilo en Personaje.</p>
          </div>
        </div>
      )}

      <div className="mt-auto space-y-3 pt-6">
        <Button3D className="w-full" icon={Gamepad2} onClick={() => d({ type: 'reset', screen: 'kidHome' })}>
          Seguir
        </Button3D>
        {acc && (
          <Button3D variant="lilac" className="w-full" icon={Sparkles} onClick={() => d({ type: 'reset', screen: 'kidCharacter' })}>
            Ir a Personaje
          </Button3D>
        )}
      </div>
    </div>
  )
}

/* ---------- Personaje: vestirlo y hacerlo moverse ---------- */

export function KidCharacter() {
  const { d } = useStore()
  const kid = useActiveKid()
  const [tab, setTab] = useState<'look' | 'item'>('look')
  const [bump, setBump] = useState(0)
  const wear = (patch: { look?: AccessoryId | null; item?: ItemId | null }) => {
    play('pop')
    d({ type: 'wear', ...patch })
    setBump((b) => b + 1)
  }
  const look = kid.equipped[0] ?? null
  const list = tab === 'look' ? ACCESSORIES : ITEMS
  const unlockedCount = list.filter((x) => kid.gamesTotal >= x.games).length
  return (
    <div className="px-4 pb-10">
      <div className="flex items-center gap-3 pt-1">
        <h1 className="flex-1 font-display text-3xl font-semibold">{kid.petName}</h1>
        <SpeakButton text={`Elegí el look y el objeto de ${kid.petName}. Se desbloquean terminando juegos.`} />
      </div>
      <div className="relative mt-3 flex justify-center rounded-[32px] bg-lilac pb-4 pt-6 shadow-[0_5px_0_#BBA5F2]">
        <span aria-hidden className="absolute bottom-5 left-1/2 h-6 w-44 -translate-x-1/2 rounded-[50%] bg-white/60" />
        <Mascot
          animal={kid.animal}
          equipped={kid.equipped}
          item={kid.item}
          size={210}
          name={kid.petName}
          float
          bump={bump}
          onTap={() => {
            play('boing')
            setBump((b) => b + 1)
          }}
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 shadow-[0_3px_0_#EBE5F2]" role="tablist" aria-label="Qué cambiar">
        {(
          [
            ['look', 'Looks'],
            ['item', 'Objetos'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              play('tap')
              setTab(id)
            }}
            className={`min-h-11 rounded-xl font-display text-lg font-semibold ${tab === id ? 'bg-lilac text-lilac-ink' : 'text-ink-soft'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-sm font-bold text-ink-soft">
        {unlockedCount} de {list.length} desbloqueados. Se ganan terminando juegos{tab === 'item' ? ': elegí uno para que te acompañe.' : '.'}
      </p>

      <ul className="mt-3 grid grid-cols-3 gap-3" role="radiogroup" aria-label={tab === 'look' ? 'Looks' : 'Objetos'}>
        <li>
          <RewardTile
            on={tab === 'look' ? !look : !kid.item}
            unlocked
            name={tab === 'look' ? 'Clásico' : 'Ninguno'}
            note={tab === 'look' ? 'Sin ropa' : 'Manos libres'}
            onClick={() => wear(tab === 'look' ? { look: null } : { item: null })}
          >
            {tab === 'look' ? <img src={poseSrc(kid.animal, 'saludo')} alt="" className="absolute inset-0 size-full object-contain" /> : <X aria-hidden className="size-8 text-ink-soft" />}
          </RewardTile>
        </li>
        {list.map((x) => {
          const unlocked = kid.gamesTotal >= x.games
          const on = tab === 'look' ? look === x.id : kid.item === x.id
          return (
            <li key={x.id}>
              <RewardTile
                on={on}
                unlocked={unlocked}
                name={x.name}
                note={unlocked ? (on ? 'Elegido' : 'Elegir') : `${x.games - kid.gamesTotal} juegos más`}
                onClick={() => wear(tab === 'look' ? { look: x.id as AccessoryId } : { item: x.id as ItemId })}
              >
                <img
                  src={tab === 'look' ? lookSrc(kid.animal, x.id as AccessoryId) : itemSrc(x.id as ItemId)}
                  alt=""
                  className={`absolute inset-0 size-full object-contain ${unlocked ? '' : 'opacity-35 grayscale'}`}
                />
              </RewardTile>
            </li>
          )
        })}
      </ul>

      <h2 className="mt-8 font-display text-xl font-semibold">Cambiar de compañero</h2>
      <div className="mt-3 grid grid-cols-4 gap-2.5" role="radiogroup" aria-label="Animales">
        {ANIMALS.map((a) => {
          const on = a.id === kid.animal
          return (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                play('pop')
                d({ type: 'setCharacter', id: kid.id, animal: a.id, petName: kid.petName })
                setBump((b) => b + 1)
              }}
              className={`btn-3d flex flex-col items-center gap-1 rounded-2xl p-2 ${on ? 'bg-butter shadow-[0_4px_0_#FFD86B] ring-2 ring-coin-dark' : 'bg-white shadow-[0_4px_0_#EBE5F2]'}`}
            >
              <Mascot animal={a.id} size={58} badges={false} />
              <span className="text-xs font-extrabold">{a.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function RewardTile({ on, unlocked, name, note, onClick, children }: { on: boolean; unlocked: boolean; name: string; note: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      disabled={!unlocked}
      onClick={onClick}
      aria-label={unlocked ? `${name}${on ? ', elegido' : ''}` : `${name}, bloqueado: ${note}`}
      className={`btn-3d flex w-full flex-col items-center gap-1 rounded-3xl p-2.5 ${
        on ? 'bg-butter shadow-[0_4px_0_#FFD86B] ring-[3px] ring-coral' : unlocked ? 'bg-white shadow-[0_4px_0_#EBE5F2]' : 'bg-[#F1ECE4]'
      }`}
    >
      <span className="relative grid h-20 w-full place-items-center overflow-hidden">
        {children}
        {!unlocked && <Lock aria-hidden className="absolute size-6 text-[#7B7266]" />}
      </span>
      <span className="text-center text-sm font-extrabold leading-tight text-ink">{name}</span>
      <span className={`text-xs font-bold ${on ? 'text-coral-dark' : 'text-ink-soft'}`}>{note}</span>
    </button>
  )
}

/* ---------- Alcancía ---------- */

export function KidPiggy() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  const left = Math.max(0, kid.goal.amount - kid.balance)
  const avg = Math.round(s.rules.gamePayouts.reduce((n, value) => n + value, 0) / s.rules.gamePayouts.length)
  const gamesLeft = Math.ceil(left / avg)
  const mine = s.movements.filter((m) => m.kidId === kid.id && m.type !== 'carga').slice(0, 4)
  const GoalIcon = GOAL_ICON_MAP[kid.goal.icon] ?? Trophy
  return (
    <div className="space-y-4 px-4 pb-10">
      <div className="flex items-end gap-2 pt-1">
        <h1 className="flex-1 pb-3 font-display text-3xl font-semibold">Mi alcancía</h1>
        <Mascot animal={kid.animal} pose="moneda" size={96} badges={false} />
      </div>
      <JarCard title="Lo que juntaste" amount={kid.balance} />

      {kid.goal.amount > 0 ? <section className="rounded-[28px] bg-butter p-4 shadow-[0_5px_0_#FFD86B]" aria-label="Mi meta">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-2xl bg-white">
            <GoalIcon aria-hidden className="size-8 text-butter-ink" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold text-ink-soft">Mi meta</p>
            <p className="font-display text-xl font-semibold">{kid.goal.name}</p>
          </div>
          <p className="font-display text-lg font-semibold text-teal-dark">{money(kid.goal.amount)}</p>
        </div>
        <div className="mt-3">
          <ProgressBar value={kid.balance} max={kid.goal.amount} color="#FF8A75" track="rgba(255,255,255,0.8)" height={18} label={`Progreso hacia ${kid.goal.name}`} />
        </div>
        {left > 0 ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-3 text-center">
              <p className="text-sm font-bold text-ink-soft">Me falta</p>
              <p className="font-display text-xl font-semibold">{money(left)}</p>
            </div>
            <div className="rounded-2xl bg-white p-3 text-center">
              <p className="text-sm font-bold text-ink-soft">Más o menos</p>
              <p className="font-display text-xl font-semibold">{gamesLeft} juegos</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-2xl bg-white p-3 text-center font-bold text-teal-dark">¡Llegaste a tu meta! Contale a mamá o papá.</p>
        )}
      </section> : <p className="rounded-2xl bg-butter p-4 text-sm font-bold text-butter-ink">Tu familia todavía no eligió una meta. Mirá los premios para canjear o preguntales qué podés ganar.</p>}

      <section className="rounded-[28px] bg-white p-4 shadow-[0_5px_0_#EADBC2]" aria-label="Lo último que gané">
        <h2 className="font-display text-lg font-semibold">Lo último que gané</h2>
        <ul className="mt-2 divide-y divide-[#F5EBDA]">
          {mine.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <span className={`grid size-10 place-items-center rounded-xl ${m.type === 'retiro' || m.type === 'canje' ? 'bg-peach' : m.type === 'bonus' ? 'bg-butter' : 'bg-mint'}`}>
                {m.type === 'retiro' || m.type === 'canje' ? (
                  <PiggyBank aria-hidden className="size-5 text-coral-dark" />
                ) : m.type === 'bonus' ? (
                  <Star aria-hidden className="size-5 fill-coin text-coin-dark" />
                ) : (
                  <Gamepad2 aria-hidden className="size-5 text-teal" />
                )}
              </span>
              <span className="flex-1">
                <span className="block font-bold">{m.label}</span>
                <span className="block text-xs text-ink-soft">{shortDate(m.date)}</span>
              </span>
              <span className={`font-display font-semibold ${m.type === 'retiro' || m.type === 'canje' ? 'text-coral-dark' : 'text-teal-dark'}`}>
                {m.type === 'retiro' || m.type === 'canje' ? '−' : '+'}
                {money(m.amount)}
              </span>
            </li>
          ))}
          {mine.length === 0 && <li className="py-2 text-ink-soft">Todavía no ganaste nada. ¡Jugá tu primer juego!</li>}
        </ul>
      </section>

      <section className="rounded-[28px] bg-white p-4 shadow-[0_5px_0_#EADBC2]" aria-label="Premios para canjear">
        <div className="flex items-center gap-2">
          <Gift aria-hidden className="size-6 text-coral-dark" />
          <h2 className="font-display text-xl font-semibold">Premios para canjear</h2>
        </div>
        {s.prizeCatalog.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-mist p-3 text-sm font-semibold text-ink-soft">Tu familia todavía no cargó premios. ¡Preguntales qué podés ganar!</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {s.prizeCatalog.map((reward) => (
              <li key={reward.id} className="flex flex-col rounded-2xl bg-mist p-3">
                <span className="grid h-24 place-items-center rounded-xl bg-white">
                  {reward.image ? <img src={reward.image} alt="" className="h-full max-h-24 w-full rounded-xl object-cover" /> : <Gift aria-hidden className="size-10 text-butter-ink" />}
                </span>
                <span className="mt-2 line-clamp-2 min-h-10 font-bold leading-tight">{reward.name}</span>
                <span className="mt-1 flex items-center gap-1 text-sm font-semibold text-teal-dark"><Coin121 size={18} /> {money(reward.cost)}</span>
                {kid.balance >= reward.cost ? (
                  <ConfirmButton
                    size="md"
                    variant="lilac"
                    className="mt-2 w-full px-2 text-sm"
                    confirmText="¿Canjear ahora?"
                    onConfirm={() => d({ type: 'redeemReward', rewardId: reward.id })}
                  >
                    Canjear
                  </ConfirmButton>
                ) : (
                  <p className="mt-3 text-center text-xs font-bold text-ink-soft">Te faltan {money(reward.cost - kid.balance)}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs font-semibold text-ink-soft">Cuando confirmes un canje, avisale a tu familia para que te entregue el premio.</p>
      </section>

      <div className="flex items-start gap-3 rounded-[28px] bg-mint p-4 ring-2 ring-mint-deep" role="note">
        <Shield aria-hidden className="mt-0.5 size-6 shrink-0 text-teal-dark" />
        <p className="font-bold text-teal-dark">Los capicoins se ganan jugando y se canjean por los premios que eligió tu familia.</p>
      </div>
    </div>
  )
}
