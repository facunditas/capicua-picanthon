import { useMemo, useState } from 'react'
import { ActivityView } from '../components/activity'
import { ChevronRight, Pause, Play, Sparkles, Star } from 'lucide-react'
import { LEVEL_NAMES, SUBJECTS, SUBJECT_ORDER, UNITS, type SubjectId } from '../data/demo'
import { Mascot } from '../components/mascot'
import { expectedDifficulty, makeQuestion, type Question } from '../data/questions'
import { useActiveKid, useStore } from '../state/store'
import { Button3D, Confetti, ProgressBar, SpeakButton } from '../components/ui'

/* ---------- Nivelación adaptativa ---------- */

const MIN_Q = 8
const MAX_Q = 12

interface SubjectRun {
  difficulty: number
  asked: number
  answers: { d: number; ok: boolean }[]
}

interface Progress {
  started: boolean
  index: number // materia actual
  runs: Record<SubjectId, SubjectRun>
  interstitial: SubjectId | null
}

// Guardamos el avance por chico para poder pausar y seguir después (solo durante la sesión)
const saved = new Map<string, Progress>()

function freshProgress(age: number): Progress {
  const d = expectedDifficulty(age)
  const run = (): SubjectRun => ({ difficulty: d, asked: 0, answers: [] })
  return { started: false, index: 0, runs: { mat: run(), ing: run(), len: run(), cie: run() }, interstitial: null }
}

// ¿Ya sabemos el nivel? Mínimo 8 preguntas; si las últimas respuestas siguen cambiando, hasta 12.
function isDone(r: SubjectRun) {
  if (r.asked >= MAX_Q) return true
  if (r.asked < MIN_Q) return false
  const last = r.answers.slice(-4).map((a) => a.d)
  return Math.max(...last) - Math.min(...last) <= 1
}

function levelOf(r: SubjectRun) {
  const ok = r.answers.filter((a) => a.ok).map((a) => a.d)
  const best = ok.length ? Math.max(...ok) : 1
  return Math.max(1, Math.min(5, Math.round((best + r.difficulty) / 2)))
}

export function Placement() {
  const { d } = useStore()
  const kid = useActiveKid()
  const [p, setP] = useState<Progress>(() => saved.get(kid.id) ?? freshProgress(kid.age))
  const [paused, setPaused] = useState(false)
  const subject = SUBJECT_ORDER[p.index]
  const run = p.runs[subject]
  const used = useMemo(() => new Set<string>(), [])
  const [q, setQ] = useState<Question>(() => makeQuestion(subject, run.difficulty))
  const [lastOk, setLastOk] = useState<boolean | null>(null)

  const update = (np: Progress) => {
    saved.set(kid.id, np)
    setP(np)
  }

  const totalAsked = SUBJECT_ORDER.reduce((n, s) => n + Math.min(p.runs[s].asked, MIN_Q), 0)
  const totalExpected = SUBJECT_ORDER.length * MIN_Q

  const finish = (runs: Progress['runs']) => {
    const levels = Object.fromEntries(SUBJECT_ORDER.map((s) => [s, levelOf(runs[s])])) as Record<SubjectId, number>
    // A reforzar: la materia que quedó más abajo de lo esperado para su edad
    const exp = expectedDifficulty(kid.age)
    const weakest = [...SUBJECT_ORDER].sort((a, b) => levels[a] - exp - (levels[b] - exp))[0]
    saved.delete(kid.id)
    d({ type: 'finishPlacement', id: kid.id, levels, reinforce: `${UNITS[weakest][Math.max(0, levels[weakest] - 1)]} (${SUBJECTS[weakest].name})` })
    d({ type: 'go', screen: 'placementResult', replace: true })
  }

  const next = () => {
    if (lastOk === null) return
    used.add(q.prompt)
    const r = p.runs[subject]
    const nr: SubjectRun = {
      asked: r.asked + 1,
      answers: [...r.answers, { d: q.difficulty, ok: lastOk }],
      // Sube si acierta, baja si falla
      difficulty: Math.max(1, Math.min(5, r.difficulty + (lastOk ? 1 : -1))),
    }
    const runs = { ...p.runs, [subject]: nr }
    setLastOk(null)
    if (isDone(nr)) {
      if (p.index === SUBJECT_ORDER.length - 1) return finish(runs)
      update({ ...p, runs, interstitial: subject })
      return
    }
    update({ ...p, runs })
    setQ(makeQuestion(subject, nr.difficulty, [...used]))
  }

  const skipSubject = () => {
    // Atajo para demos: completa la materia con respuestas simuladas
    const r = p.runs[subject]
    const nr: SubjectRun = { ...r, asked: MIN_Q, answers: [...r.answers, ...Array.from({ length: MIN_Q }, () => ({ d: r.difficulty, ok: true }))] }
    const runs = { ...p.runs, [subject]: nr }
    setLastOk(null)
    if (p.index === SUBJECT_ORDER.length - 1) return finish(runs)
    update({ ...p, runs, interstitial: subject })
  }

  const continueAfter = () => {
    const ni = p.index + 1
    const ns = SUBJECT_ORDER[ni]
    update({ ...p, index: ni, interstitial: null })
    setQ(makeQuestion(ns, p.runs[ns].difficulty))
  }

  /* --- Intro --- */
  if (!p.started) {
    return (
      <div className="kid-bg flex h-full flex-col px-6 pb-8 pt-10">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-coin-soft px-3 py-1 text-sm font-extrabold text-butter-ink">Nivel 1</span>
          <SpeakButton text={`¡Descubramos tus superpoderes, ${kid.name}! Vamos a jugar con mate, inglés, lengua y ciencias. No es una prueba: si no sabés, no pasa nada.`} />
        </div>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Mascot animal={kid.animal} name={kid.petName} size={200} pose="saludo" float />
          <h1 className="mt-6 font-display text-3xl font-semibold leading-tight">
            ¡Descubramos tus
            <br />
            superpoderes!
          </h1>
          <p className="mt-2 max-w-72 text-ink-soft">
            Son preguntas de las 4 materias, unos 10 minutos. Sirven para saber qué tan difíciles hacer tus juegos. Si no sabés, ¡no pasa nada!
          </p>
          <div className="mt-5 flex gap-2">
            {SUBJECT_ORDER.map((s) => (
              <span key={s} className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: SUBJECTS[s].soft, color: SUBJECTS[s].color }}>
                {SUBJECTS[s].short}
              </span>
            ))}
          </div>
        </div>
        <Button3D icon={Sparkles} className="w-full" onClick={() => update({ ...p, started: true })}>
          ¡Vamos!
        </Button3D>
      </div>
    )
  }

  /* --- Entre materias --- */
  if (p.interstitial) {
    const done = p.interstitial
    const nextS = SUBJECT_ORDER[p.index + 1]
    return (
      <div className="kid-bg relative flex h-full flex-col px-6 pb-8 pt-10">
        <Confetti />
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Mascot animal={kid.animal} size={190} pose="baile" bump={p.index + 1} />
          <h1 className="mt-6 font-display text-3xl font-semibold">¡Superpoder de {SUBJECTS[done].short} descubierto!</h1>
          <p className="mt-2 text-ink-soft">Ahora: {SUBJECTS[nextS].name}</p>
        </div>
        <Button3D icon={ChevronRight} className="w-full" onClick={continueAfter}>
          Seguir
        </Button3D>
      </div>
    )
  }

  /* --- Pregunta --- */
  return (
    <div className="kid-bg relative flex h-full flex-col px-5 pb-6 pt-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setPaused(true)} className="grid size-12 place-items-center rounded-2xl bg-white shadow-[0_3px_0_#EADBC2]" aria-label="Pausar">
          <Pause aria-hidden className="size-6 text-ink" />
        </button>
        <div className="flex-1">
          <ProgressBar value={totalAsked} max={totalExpected} color="#FF6F59" label="Avance de la nivelación" />
        </div>
        <span className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: SUBJECTS[subject].soft, color: SUBJECTS[subject].color }}>
          {SUBJECTS[subject].short}
        </span>
      </div>
      <p className="mb-3 mt-2 text-sm font-bold text-ink-soft">Superpoderes · {p.index + 1} de 4</p>
      <ActivityView
        key={q.id}
        a={{ ...q, kind: 'choice' }}
        animal={kid.animal}
        petName={kid.petName}
        equipped={kid.equipped}
        onAnswered={(ok, _open, given) => {
          setLastOk(ok)
          if (!ok) d({ type: 'logMistake', rec: { kidId: kid.id, subject, prompt: q.prompt, given: given ?? '', correct: q.options[q.answer], explain: q.explain } })
        }}
        onNext={next}
      />
      <button type="button" onClick={skipSubject} className="mt-2 min-h-11 text-xs font-bold text-ink-soft underline underline-offset-4">
        Saltar materia (solo para la demo)
      </button>

      {paused && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-cream/95 px-8 text-center" role="dialog" aria-modal="true" aria-label="Pausa">
          <Mascot animal={kid.animal} name={kid.petName} size={150} pose="pensando" />
          <h2 className="font-display text-3xl font-semibold">¡Pausa!</h2>
          <p className="text-ink-soft">Tu avance queda guardado. Podés seguir cuando quieras.</p>
          <Button3D icon={Play} className="w-full" onClick={() => setPaused(false)}>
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

/* ---------- Mapa de superpoderes ---------- */

export function PlacementResult() {
  const { s, d } = useStore()
  const kid = useActiveKid()
  return (
    <div className="kid-bg relative flex h-full flex-col overflow-y-auto px-5 pb-6 pt-6">
      <Confetti />
      <div className="flex flex-col items-center text-center">
        <Mascot animal={kid.animal} name={kid.petName} size={150} pose="festejo" bump={1} />
        <h1 className="mt-2 font-display text-3xl font-semibold">¡Tu mapa de superpoderes!</h1>
        <p className="mt-1 text-ink-soft">Con esto elegimos qué tan difíciles son tus juegos en cada materia, {kid.name}. Si mejorás, suben solos.</p>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3">
        {SUBJECT_ORDER.map((sub, i) => {
          const lv = kid.levels[sub]
          return (
            <li key={sub} className="anim-pop rounded-3xl p-4" style={{ animationDelay: `${i * 120}ms`, background: SUBJECTS[sub].pastel, boxShadow: `0 5px 0 ${SUBJECTS[sub].deep}` }}>
              <p className="font-display text-lg font-semibold" style={{ color: SUBJECTS[sub].color }}>
                {SUBJECTS[sub].name}
              </p>
              <div className="mt-1 flex gap-0.5" aria-label={`Nivel ${lv} de 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} aria-hidden className={`size-5 ${n <= lv ? 'fill-coin text-coin-dark' : 'text-[#D9CDB8]'}`} />
                ))}
              </div>
              <p className="mt-1 text-sm font-bold text-ink-soft">{LEVEL_NAMES[lv - 1]}</p>
              <p className="mt-1 text-xs font-bold text-ink">Empezás en: {UNITS[sub][kid.progress[sub].unit]}</p>
            </li>
          )
        })}
      </ul>
      <div className="mt-4 rounded-3xl bg-coin-soft p-4">
        <p className="font-display text-lg font-semibold text-ink">Tu próximo superpoder</p>
        <p className="text-ink-soft">Vamos a entrenar: {kid.reinforce}</p>
      </div>
      <p className="mt-3 text-center text-sm text-ink-soft">Le mandamos el resumen a {s.adult.name} en Capicúa Familia.</p>
      <Button3D className="mt-4 w-full" icon={ChevronRight} onClick={() => d({ type: 'reset', screen: 'kidHome' })}>
        ¡A jugar!
      </Button3D>
    </div>
  )
}
