// Pantalla de una actividad: muestra cada tipo (opciones, verdadero/falso, completar,
// ordenar, lectura y respuesta escrita) con las mismas reacciones del personaje.
import { useMemo, useState } from 'react'
import { BookOpen, Check, ChevronRight, PencilLine, RotateCcw, X } from 'lucide-react'
import type { AccessoryId, AnimalId, ItemId } from '../data/demo'
import { KIND_LABEL, norm, type Activity } from '../data/activities'
import { Mascot } from './mascot'
import { play } from '../lib/sound'
import { Button3D, SpeakButton, SpeechBubble } from './ui'

const CHEERS_OK = ['¡Bien ahí!', '¡Genial!', '¡Lo sabías!', '¡Excelente!', '¡Crack!']
const CHEERS_KO = ['Esta vez no. Leé cómo se hace.', 'No es esa. Fijate abajo cómo se resuelve.', 'Está mal, pero se aprende. Mirá la explicación.']
const PASTEL = [
  'bg-mint text-ink shadow-[0_5px_0_#8EDBBE]',
  'bg-pink text-ink shadow-[0_5px_0_#FFADC6]',
  'bg-butter text-ink shadow-[0_5px_0_#FFD86B]',
  'bg-lilac text-ink shadow-[0_5px_0_#BBA5F2]',
]
const RIGHT = 'bg-teal text-white shadow-[0_5px_0_#0E463F] anim-jump'
const WRONG = 'bg-coral-soft text-coral-dark ring-[3px] ring-coral-dark shadow-[0_5px_0_#B93A26] anim-wiggle'

export interface OpenAnswer {
  prompt: string
  text: string
}

export function ActivityView({
  a,
  animal,
  petName,
  equipped = [],
  item = null,
  onAnswered,
  onNext,
  nextLabel = 'Seguir',
}: {
  a: Activity
  animal: AnimalId
  petName: string
  equipped?: AccessoryId[]
  item?: ItemId | null
  onAnswered: (correct: boolean, open?: OpenAnswer, given?: string) => void
  onNext: () => void
  nextLabel?: string
}) {
  const [result, setResult] = useState<null | { ok: boolean; note?: string; given?: string }>(null)
  const answered = result !== null
  const cheer = useMemo(
    () => (result?.ok ? CHEERS_OK : CHEERS_KO)[Math.floor(Math.random() * 3)],
    [result?.ok, a.id],
  )

  const finish = (ok: boolean, note?: string, open?: OpenAnswer, given?: string) => {
    setResult({ ok, note, given })
    play(ok ? 'correct' : 'oops')
    onAnswered(ok, open, given)
  }

  const speak =
    a.kind === 'choice' || a.kind === 'reading'
      ? `${a.kind === 'reading' ? a.passage + '. ' : ''}${a.prompt}. ${a.options.join(', ')}`
      : a.kind === 'fill'
        ? `${a.prompt}. ${a.before} … ${a.after}`
        : a.prompt

  const neutral = a.kind === 'open'
  const bubble = answered ? (neutral ? result.note ?? '¡Gracias por escribir!' : cheer) : a.kind === 'open' ? 'No hay una sola respuesta: contame lo que pensás.' : null

  return (
    <div className="flex flex-1 flex-col">
      <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-extrabold text-ink-soft">
        {a.kind === 'reading' ? <BookOpen aria-hidden className="size-3.5" /> : a.kind === 'open' ? <PencilLine aria-hidden className="size-3.5" /> : null}
        {KIND_LABEL[a.kind]}
      </span>

      {a.kind === 'reading' && (
        <div className="mb-3 rounded-3xl bg-butter p-4 shadow-[0_4px_0_#FFD86B]">
          <p className="font-display text-base font-semibold text-ink">{a.title}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink">{a.passage}</p>
        </div>
      )}

      <div className="flex items-start gap-3">
        <h2 className="flex-1 font-display text-2xl font-semibold leading-snug text-ink">{a.prompt}</h2>
        <SpeakButton text={speak} />
      </div>

      <div className="mt-4">
        {(a.kind === 'choice' || a.kind === 'reading') && (
          <Options options={a.options} answer={a.answer} answered={answered} small={a.kind === 'reading'} onPick={(i) => finish(i === a.answer, undefined, undefined, a.options[i])} />
        )}
        {a.kind === 'truefalse' && <TrueFalse answer={a.answer} answered={answered} onPick={(v) => finish(v === a.answer, undefined, undefined, v ? 'Verdadero' : 'Falso')} />}
        {a.kind === 'fill' && <Fill a={a} answered={answered} onCheck={finish} />}
        {a.kind === 'order' && <Order a={a} answered={answered} onCheck={finish} />}
        {a.kind === 'open' && <Open a={a} answered={answered} onCheck={finish} />}
      </div>

      {answered && !neutral && <Feedback ok={result.ok} given={result.given} correct={correctAnswer(a)} explain={a.explain} />}

      <div className="mt-auto pt-5">
        <div className="flex items-end gap-3">
          <Mascot
            animal={animal}
            name={petName}
            equipped={equipped}
            item={item}
            size={a.kind === 'reading' || a.kind === 'open' ? 88 : 104}
            float={!answered}
            badges={false}
            pose={!answered ? 'idle' : result.ok ? (['festejo', 'ok', 'baile'] as const)[a.id.length % 3] : a.id.length % 2 ? 'ups' : 'pensando'}
          />
          {bubble && (
            <div className="flex-1 pb-2" aria-live="polite">
              <SpeechBubble tone={!answered || neutral ? 'white' : result.ok ? 'teal' : 'white'}>{bubble}</SpeechBubble>
            </div>
          )}
        </div>
        {answered && (
          <Button3D className="anim-pop mt-4 w-full" icon={ChevronRight} onClick={onNext}>
            {nextLabel}
          </Button3D>
        )}
      </div>
    </div>
  )
}

/* ---------- Corrección: directa y con la explicación ---------- */

export function correctAnswer(a: Activity): string {
  switch (a.kind) {
    case 'choice':
    case 'reading':
      return a.options[a.answer]
    case 'truefalse':
      return a.answer ? 'Verdadero' : 'Falso'
    case 'fill':
      return [a.before, a.accept[0], a.after].filter(Boolean).join(' ')
    case 'order':
      return a.words.join(a.joiner ?? ' ')
    default:
      return ''
  }
}

function Feedback({ ok, given, correct, explain }: { ok: boolean; given?: string; correct: string; explain: string }) {
  if (ok)
    return (
      <div className="anim-pop mt-4 rounded-2xl bg-mint p-4 ring-2 ring-mint-deep" role="status">
        <p className="flex items-center gap-2 font-display text-lg font-semibold text-mint-ink">
          <Check aria-hidden className="size-5" strokeWidth={3} /> Correcto
        </p>
        <p className="mt-1 text-[15px] font-semibold text-ink">{explain}</p>
      </div>
    )
  return (
    <div className="anim-pop mt-4 rounded-2xl bg-coral-soft p-4 ring-2 ring-coral" role="alert">
      <p className="flex items-center gap-2 font-display text-lg font-semibold text-coral-dark">
        <X aria-hidden className="size-5" strokeWidth={3} /> Está mal
      </p>
      <dl className="mt-2 space-y-1.5 text-[15px] text-ink">
        {given && (
          <div>
            <dt className="inline font-bold">Respondiste: </dt>
            <dd className="inline line-through decoration-coral-dark decoration-2">{given}</dd>
          </div>
        )}
        <div>
          <dt className="inline font-bold">La respuesta correcta es: </dt>
          <dd className="inline font-extrabold text-mint-ink">{correct}</dd>
        </div>
        <div>
          <dt className="font-bold">Cómo se resuelve:</dt>
          <dd>{explain}</dd>
        </div>
      </dl>
    </div>
  )
}

/* ---------- Opciones ---------- */

function Options({ options, answer, answered, small, onPick }: { options: string[]; answer: number; answered: boolean; small?: boolean; onPick: (i: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className={`grid gap-3 ${small ? 'grid-cols-1' : 'grid-cols-2'}`} role="group" aria-label="Respuestas">
      {options.map((o, i) => {
        let cls = PASTEL[i % 4]
        if (answered && i === answer) cls = RIGHT
        else if (answered && i === picked) cls = WRONG
        else if (answered) cls += ' opacity-50'
        return (
          <button
            key={i}
            type="button"
            disabled={answered}
            onClick={() => {
              setPicked(i)
              onPick(i)
            }}
            className={`btn-3d rounded-2xl px-3 font-display font-semibold ${small ? 'min-h-13 text-lg' : 'min-h-20 text-xl'} ${cls} disabled:cursor-default`}
          >
            <span className="flex items-center justify-center gap-2">
              {answered && i === answer && <Check aria-hidden className="size-5" strokeWidth={3} />}
              {answered && i === picked && i !== answer && <X aria-hidden className="size-5" strokeWidth={3} />}
              {o}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Verdadero o falso ---------- */

function TrueFalse({ answer, answered, onPick }: { answer: boolean; answered: boolean; onPick: (v: boolean) => void }) {
  const [picked, setPicked] = useState<boolean | null>(null)
  const btn = (v: boolean) => {
    let cls = v ? PASTEL[0] : PASTEL[1]
    if (answered && v === answer) cls = RIGHT
    else if (answered && v === picked) cls = WRONG
    else if (answered) cls += ' opacity-50'
    const Icon = v ? Check : X
    return (
      <button
        type="button"
        disabled={answered}
        onClick={() => {
          setPicked(v)
          onPick(v)
        }}
        className={`btn-3d flex min-h-28 flex-col items-center justify-center gap-2 rounded-3xl font-display text-xl font-semibold ${cls}`}
      >
        <Icon aria-hidden className="size-8" strokeWidth={3} />
        {v ? 'Verdadero' : 'Falso'}
      </button>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-3">
      {btn(true)}
      {btn(false)}
    </div>
  )
}

/* ---------- Completar ---------- */

function Fill({ a, answered, onCheck }: { a: Extract<Activity, { kind: 'fill' }>; answered: boolean; onCheck: (ok: boolean, note?: string, open?: OpenAnswer, given?: string) => void }) {
  const [text, setText] = useState('')
  const [ok, setOk] = useState<boolean | null>(null)
  const check = () => {
    const good = a.accept.some((x) => norm(x) === norm(text))
    setOk(good)
    onCheck(good, undefined, undefined, text.trim())
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim() && !answered) check()
      }}
    >
      <div className="flex flex-wrap items-center gap-2 rounded-3xl bg-lilac p-4 font-display text-2xl font-semibold text-ink shadow-[0_4px_0_#BBA5F2]">
        <span>{a.before}</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={answered}
          inputMode={a.numeric ? 'numeric' : 'text'}
          autoComplete="off"
          aria-label="Tu respuesta"
          placeholder="…"
          className={`w-32 min-w-0 flex-1 rounded-2xl border-[3px] bg-white px-3 py-2 text-center outline-none focus:border-teal ${
            ok === null ? 'border-lilac-deep' : ok ? 'border-teal bg-mint' : 'border-coral-dark bg-coral-soft anim-wiggle'
          }`}
        />
        {a.after && <span>{a.after}</span>}
      </div>
      {!answered && (
        <Button3D className="mt-3 w-full" variant="mint" icon={Check} disabled={!text.trim()} type="submit">
          Comprobar
        </Button3D>
      )}
    </form>
  )
}

/* ---------- Ordenar ---------- */

function Order({ a, answered, onCheck }: { a: Extract<Activity, { kind: 'order' }>; answered: boolean; onCheck: (ok: boolean, note?: string, open?: OpenAnswer, given?: string) => void }) {
  const shuffled = useMemo(() => {
    const idx = a.words.map((_, i) => i)
    do {
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[idx[i], idx[j]] = [idx[j], idx[i]]
      }
    } while (idx.every((v, i) => v === i))
    return idx
  }, [a.id])
  const [chosen, setChosen] = useState<number[]>([])
  const [ok, setOk] = useState<boolean | null>(null)
  const sep = a.joiner ?? ' '
  const full = chosen.length === a.words.length

  const check = () => {
    const good = chosen.map((i) => a.words[i]).join(sep) === a.words.join(sep)
    setOk(good)
    onCheck(good, undefined, undefined, chosen.map((i) => a.words[i]).join(sep))
  }

  return (
    <div>
      <div
        className={`flex min-h-20 flex-wrap content-start items-center gap-2 rounded-3xl border-[3px] border-dashed p-3 ${
          ok === null ? 'border-lilac-deep bg-white/70' : ok ? 'border-teal bg-mint' : 'border-coral-dark bg-coral-soft'
        }`}
        aria-label="Tu respuesta"
      >
        {chosen.length === 0 && <span className="px-1 text-sm font-bold text-ink-soft">Tocá las palabras en orden</span>}
        {chosen.map((i, k) => (
          <button
            key={i}
            type="button"
            disabled={answered}
            onClick={() => setChosen((c) => c.filter((x) => x !== i))}
            className="btn-3d rounded-xl bg-white px-3 py-2 font-display text-lg font-semibold text-ink shadow-[0_3px_0_#BBA5F2]"
          >
            {k > 0 && a.joiner ? <span className="mr-1 text-ink-soft">{a.joiner.trim()}</span> : null}
            {a.words[i]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {shuffled.map((i, k) =>
          chosen.includes(i) ? (
            <span key={i} className="rounded-xl bg-line/60 px-3 py-2 font-display text-lg font-semibold text-transparent">
              {a.words[i]}
            </span>
          ) : (
            <button
              key={i}
              type="button"
              disabled={answered}
              onClick={() => {
                play('pop')
                setChosen((c) => [...c, i])
              }}
              className={`btn-3d rounded-xl px-3 py-2 font-display text-lg font-semibold ${PASTEL[k % 4]}`}
            >
              {a.words[i]}
            </button>
          ),
        )}
      </div>
      {!answered && (
        <div className="mt-3 flex gap-2">
          <Button3D variant="ghost" icon={RotateCcw} onClick={() => setChosen([])} disabled={!chosen.length} aria-label="Empezar de nuevo">
            {''}
          </Button3D>
          <Button3D className="flex-1" variant="mint" icon={Check} disabled={!full} onClick={check}>
            Comprobar
          </Button3D>
        </div>
      )}
    </div>
  )
}

/* ---------- Respuesta escrita (desarrollo) ---------- */

function Open({ a, answered, onCheck }: { a: Extract<Activity, { kind: 'open' }>; answered: boolean; onCheck: (ok: boolean, note?: string, open?: OpenAnswer) => void }) {
  const [text, setText] = useState('')
  const [tooShort, setTooShort] = useState(false)
  const send = () => {
    const t = text.trim()
    if (t.length < a.minChars) {
      setTooShort(true)
      play('boing')
      return
    }
    const words = norm(t)
    const hit = a.keywords.length === 0 || a.keywords.some((k) => words.includes(norm(k)))
    onCheck(true, hit ? '¡Gracias por contarlo!' : '¡Gracias por escribir!', { prompt: a.prompt, text: t })
  }
  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setTooShort(false)
        }}
        disabled={answered}
        rows={4}
        aria-label="Tu respuesta"
        placeholder="Escribí acá…"
        className={`w-full resize-none rounded-3xl border-[3px] bg-white p-4 text-lg font-semibold text-ink outline-none focus:border-teal ${
          answered ? 'border-teal bg-mint' : tooShort ? 'border-coral' : 'border-lilac-deep'
        }`}
      />
      {tooShort && (
        <p className="mt-1 flex items-center gap-1 text-sm font-bold text-coral-dark" role="alert">
          <X aria-hidden className="size-4" /> Contame un poquito más.
        </p>
      )}
      {answered && a.model && (
        <div className="mt-2 rounded-2xl bg-butter p-3 text-sm text-ink">
          <span className="font-extrabold">Una idea de respuesta: </span>
          {a.model}
        </div>
      )}
      {answered && <p className="mt-2 text-xs font-bold text-ink-soft">Tu respuesta le llega a tu familia para que la lean con vos.</p>}
      {!answered && (
        <Button3D className="mt-3 w-full" variant="mint" icon={PencilLine} disabled={!text.trim()} onClick={send}>
          Enviar respuesta
        </Button3D>
      )}
    </div>
  )
}
