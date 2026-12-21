import { CalendarDays, Clock, Download, Flame, Lightbulb, PiggyBank, Share2, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { LEVEL_NAMES, SUBJECTS, SUBJECT_ORDER, reports, type MonthlyReport } from '../data/demo'
import { money, shortDate, useStore } from '../state/store'
import { Button3D, Card, Header, ProgressBar } from '../components/ui'
import { StruggleCard } from '../components/struggle'

/* Errores recientes: qué respondió, cuál era la respuesta y cómo se resuelve */
export function MistakesCard({ kidId, limit = 6 }: { kidId: string; limit?: number }) {
  const { s } = useStore()
  const list = s.mistakes.filter((m) => m.kidId === kidId)
  const bySubject = SUBJECT_ORDER.map((sub) => ({ sub, n: list.filter((m) => m.subject === sub).length })).filter((x) => x.n > 0)
  return (
    <Card title="Errores para repasar">
      {list.length === 0 ? (
        <p className="text-sm text-ink-soft">Todavía no hay errores anotados.</p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-2">
            {bySubject.map(({ sub, n }) => (
              <span key={sub} className="rounded-full px-3 py-1 text-sm font-bold" style={{ background: SUBJECTS[sub].pastel, color: SUBJECTS[sub].color }}>
                {SUBJECTS[sub].name}: {n}
              </span>
            ))}
          </div>
          <ul className="space-y-2.5">
            {list.slice(0, limit).map((m) => (
              <li key={m.id} className="rounded-2xl bg-mist p-3">
                <p className="text-xs font-bold text-ink-soft">
                  {SUBJECTS[m.subject].name} · {shortDate(m.date)}
                </p>
                <p className="font-bold text-ink">{m.prompt}</p>
                <p className="mt-1 text-sm">
                  <span className="text-coral-dark line-through decoration-2">{m.given || 'Sin respuesta'}</span>
                  <span className="mx-1.5 text-ink-soft">→</span>
                  <span className="font-extrabold text-mint-ink">{m.correct}</span>
                </p>
                <p className="mt-1 text-sm text-ink-soft">{m.explain}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  )
}

/* Gráfico de evolución de nivel por materia (SVG propio, sin librerías) */
function EvolutionChart({ r }: { r: MonthlyReport }) {
  const W = 320
  const H = 170
  const pad = { l: 28, r: 20, t: 10, b: 26 }
  const n = r.levels[0].series.length
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / (n - 1)
  const y = (v: number) => pad.t + ((5 - v) * (H - pad.t - pad.b)) / 4
  const labels = ['Inicio', 'Sem 1', 'Sem 2', 'Sem 3', 'Hoy']
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Evolución del nivel por materia durante el mes">
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#E3E8E6" strokeWidth="1" />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#4A5754">
              {v}
            </text>
          </g>
        ))}
        {labels.slice(0, n).map((l, i) => (
          <text key={l} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="#4A5754">
            {l}
          </text>
        ))}
        {r.levels.map((lv) => (
          <g key={lv.subject}>
            <polyline
              fill="none"
              stroke={SUBJECTS[lv.subject].color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={lv.series.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
            />
            <circle cx={x(n - 1)} cy={y(lv.series[n - 1])} r="4.5" fill={SUBJECTS[lv.subject].color} />
          </g>
        ))}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
        {r.levels.map((lv) => (
          <span key={lv.subject} className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-4 rounded-full" style={{ background: SUBJECTS[lv.subject].color }} />
            {SUBJECTS[lv.subject].name}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

function Trend({ v }: { v: number }) {
  if (v > 0)
    return (
      <span className="flex items-center gap-0.5 text-sm font-bold text-teal-dark">
        <TrendingUp aria-hidden className="size-4" /> +{v}
      </span>
    )
  if (v < 0)
    return (
      <span className="flex items-center gap-0.5 text-sm font-bold text-coral-dark">
        <TrendingDown aria-hidden className="size-4" /> {v}
      </span>
    )
  return (
    <span className="flex items-center gap-0.5 text-sm font-bold text-ink-soft">
      <Minus aria-hidden className="size-4" /> igual
    </span>
  )
}

export function AdultReport() {
  const { s, d } = useStore()
  const kid = s.kids.find((k) => k.id === s.viewKidId) ?? s.kids[0]
  const r = kid ? reports[kid.id] : undefined

  const share = async () => {
    if (!r || !kid) return
    const text = `Informe Capicúa de ${kid.name} · ${r.month}\n\n${r.summary.join('\n')}`
    if (navigator.share) {
      try {
        await navigator.share({ title: `Informe de ${kid.name}`, text })
      } catch {
        /* el usuario canceló */
      }
    } else {
      await navigator.clipboard?.writeText(text)
      d({ type: 'toast', text: 'Resumen copiado para compartir.' })
    }
  }

  return (
    <>
      <Header title="Informes" />
      <div className="space-y-4 px-4 pb-8">
        <div className="no-print flex gap-2" role="tablist" aria-label="Hijo">
          {s.kids.map((k) => (
            <button
              key={k.id}
              type="button"
              role="tab"
              aria-selected={k.id === kid?.id}
              onClick={() => d({ type: 'setViewKid', id: k.id })}
              className={`min-h-11 rounded-full px-4 font-bold ${k.id === kid?.id ? 'bg-lilac-deep text-ink' : 'bg-white text-ink-soft ring-1 ring-line'}`}
            >
              {k.name}
            </button>
          ))}
        </div>

        {!kid || !r ? (
          <Card>
            <p className="text-ink-soft">El primer informe aparece al terminar el primer mes de juego.</p>
          </Card>
        ) : (
          <>
            <section className="rounded-3xl bg-butter p-5 text-ink shadow-[0_5px_0_#FFD86B]">
              <p className="text-sm font-bold text-ink-soft">{r.month}</p>
              <h2 className="font-display text-2xl font-semibold">Cómo le fue a {kid.name}</h2>
              <ul className="mt-3 space-y-2">
                {r.summary.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-coin" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>

            <StruggleCard kid={kid} />

            <Card title="Nivel por materia">
              <p className="mb-2 text-sm text-ink-soft">De 1 (inicial) a 5 (maestro). El inicio es lo que mostró la nivelación.</p>
              <EvolutionChart r={r} />
              <ul className="mt-4 divide-y divide-line">
                {r.levels.map((lv) => (
                  <li key={lv.subject} className="flex items-center justify-between py-2">
                    <span className="font-bold">{SUBJECTS[lv.subject].name}</span>
                    <span className="text-sm text-ink-soft">
                      {LEVEL_NAMES[lv.start - 1]} → <strong className="text-ink">{LEVEL_NAMES[lv.now - 1]}</strong>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Habilidades">
              <div className="grid gap-3">
                <div className="rounded-2xl bg-mint p-3">
                  <p className="mb-1 font-bold text-teal-dark">Ya domina</p>
                  <ul className="space-y-1">
                    {r.mastered.map((m) => (
                      <li key={m}>✓ {m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-coin-soft p-3">
                  <p className="mb-1 font-bold text-butter-ink">A reforzar</p>
                  <ul className="space-y-1">
                    {r.reinforce.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Card>

            <Card title="Constancia">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-mist p-3">
                  <CalendarDays aria-hidden className="mx-auto size-5 text-teal-dark" />
                  <p className="font-display text-xl font-semibold">
                    {r.daysPlayed}/{r.daysInMonth}
                  </p>
                  <p className="text-xs text-ink-soft">días que jugó</p>
                </div>
                <div className="rounded-2xl bg-mist p-3">
                  <Flame aria-hidden className="mx-auto size-5 text-coral-dark" />
                  <p className="font-display text-xl font-semibold">{r.bestStreak}</p>
                  <p className="text-xs text-ink-soft">racha máxima</p>
                </div>
                <div className="rounded-2xl bg-mist p-3">
                  <Clock aria-hidden className="mx-auto size-5 text-butter-ink" />
                  <p className="font-display text-xl font-semibold">{r.avgMinutes}′</p>
                  <p className="text-xs text-ink-soft">por día</p>
                </div>
              </div>
              <p className="mb-2 mt-4 text-sm font-bold">¿Cuándo juega?</p>
              <ul className="space-y-2">
                {r.timeSlots.map((t) => (
                  <li key={t.label} className="flex items-center gap-3">
                    <span className="w-16 text-sm font-bold">{t.label}</span>
                    <div className="flex-1">
                      <ProgressBar value={t.pct} max={100} color="#1E7A70" height={10} label={`${t.label}: ${t.pct}%`} />
                    </div>
                    <span className="w-10 text-right text-sm font-bold text-ink-soft">{t.pct}%</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Precisión">
              <p className="mb-2 text-sm text-ink-soft">Porcentaje de respuestas bien, comparado con el mes pasado.</p>
              <ul className="space-y-3">
                {r.accuracy.map((a) => (
                  <li key={a.subject}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-bold">{SUBJECTS[a.subject].name}</span>
                      <span className="flex items-center gap-3">
                        <span className="font-display font-semibold">{a.pct}%</span>
                        <Trend v={a.trend} />
                      </span>
                    </div>
                    <ProgressBar value={a.pct} max={100} color={SUBJECTS[a.subject].color} height={10} label={`${SUBJECTS[a.subject].name}: ${a.pct}% de aciertos`} />
                  </li>
                ))}
              </ul>
            </Card>

            <MistakesCard kidId={kid.id} />

            <Card title="Para hacer en casa (sin pantalla)">
              <ul className="space-y-3">
                {r.tips.map((t) => (
                  <li key={t} className="flex gap-3">
                    <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-coin-dark" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card title="Capicoins">
              <div className="flex items-center gap-3">
                <PiggyBank aria-hidden className="size-8 text-teal-dark" />
                <div>
                  <p className="font-display text-2xl font-semibold text-teal-dark">{money(r.savedMonth)}</p>
                  <p className="text-sm text-ink-soft">ahorró este mes</p>
                </div>
              </div>
              {kid.goal.amount > 0 ? <>
                <div className="mt-3 flex justify-between text-sm font-bold">
                  <span>Meta: {kid.goal.name}</span>
                  <span>{Math.min(100, Math.round((kid.balance / kid.goal.amount) * 100))}%</span>
                </div>
                <div className="mt-1.5">
                  <ProgressBar value={kid.balance} max={kid.goal.amount} color="#FFC845" label={`Avance de la meta ${kid.goal.name}`} />
                </div>
              </> : <p className="mt-3 text-sm text-ink-soft">La familia todavía no definió una meta personal.</p>}
            </Card>

            <p className="px-1 text-sm text-ink-soft">Sin rankings ni comparaciones: cada chico se compara solo con sí mismo.</p>

            <div className="no-print grid grid-cols-2 gap-3">
              <Button3D variant="lilac" size="md" icon={Download} onClick={() => window.print()}>
                Descargar PDF
              </Button3D>
              <Button3D variant="white" size="md" icon={Share2} onClick={share}>
                Compartir
              </Button3D>
            </div>
          </>
        )}
      </div>
    </>
  )
}
