import { useState } from 'react'
import { GraduationCap, Lightbulb, TrendingDown } from 'lucide-react'
import { SUBJECTS, type Kid, type SubjectId } from '../data/demo'
import { struggleOf, struggleReasons } from '../data/insights'
import { money, useStore } from '../state/store'
import { Button3D, PinModal } from './ui'

/* Chip corto para el Inicio: qué le cuesta */
export function StruggleChip({ kid }: { kid: Kid }) {
  const { s } = useStore()
  const st = struggleOf(kid, s.mistakes)
  if (!st) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-pink px-2.5 py-1 text-xs font-extrabold text-pink-ink">
      <TrendingDown aria-hidden className="size-3.5" /> Le cuesta {SUBJECTS[st.subject].name.toLowerCase()}
    </span>
  )
}

/* Tarjeta completa: por qué, qué hacer y la opción de subir el premio de esa materia */
export function StruggleCard({ kid }: { kid: Kid }) {
  const { s, d } = useStore()
  const [ask, setAsk] = useState<null | { subject: SubjectId; amount: number }>(null)
  const st = struggleOf(kid, s.mistakes)
  if (!st) return null
  const S = SUBJECTS[st.subject]
  const base = s.rules.gamePayouts[Math.min(4, kid.progress[st.subject].level)]
  const extra = kid.boost[st.subject] ?? 0
  const options = [5, 10]
  return (
    <section className="rounded-3xl bg-white p-4 ring-1 ring-line" aria-label="Lo que más le cuesta">
      <p className="text-sm font-bold text-ink-soft">Lo que más le cuesta a {kid.name}</p>
      <h2 className="font-display text-2xl font-semibold" style={{ color: S.color }}>
        {S.name}
      </h2>
      <ul className="mt-2 space-y-1 text-[15px] text-ink">
        {struggleReasons(st).map((r) => (
          <li key={r} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: S.deep }} />
            {r}
          </li>
        ))}
      </ul>

      <div className="mt-3 space-y-2 rounded-2xl bg-mist p-3 text-[15px]">
        <p className="flex gap-2">
          <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0 text-butter-ink" />
          <span>
            Repasen juntos 15 minutos <b>{st.unit}</b>. Pedile que te explique un ejercicio: si lo puede contar, lo entendió.
          </span>
        </p>
        {st.severe && (
          <p className="flex gap-2">
            <GraduationCap aria-hidden className="mt-0.5 size-5 shrink-0 text-lilac-ink" />
            <span>Si en dos semanas no mejora, conviene hablar con su maestra o buscar un profe particular.</span>
          </p>
        )}
      </div>

      <div className="mt-4 rounded-2xl p-3" style={{ background: S.pastel }}>
        {extra > 0 ? (
          <>
            <p className="font-bold text-ink">
              Premio de {S.name.toLowerCase()}: {money(base + extra)} <span className="text-ink-soft">({money(base)} + {money(extra)} extra)</span>
            </p>
            <p className="text-sm text-ink-soft">{kid.name} lo ve marcado como “¡Premio extra!” en sus juegos.</p>
            <Button3D variant="white" size="md" className="mt-2 w-full" onClick={() => setAsk({ subject: st.subject, amount: 0 })}>
              Volver al premio normal
            </Button3D>
          </>
        ) : (
          <>
            <p className="font-bold text-ink">¿Le subís el premio de {S.name.toLowerCase()} para que juegue más?</p>
            <p className="text-sm text-ink-soft">Hoy vale {money(base)} por juego. Solo cambia para {kid.name}.</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {options.map((o) => (
                <Button3D key={o} variant="white" size="md" onClick={() => setAsk({ subject: st.subject, amount: o })}>
                  +{money(o)}
                </Button3D>
              ))}
            </div>
          </>
        )}
      </div>

      <PinModal
        open={!!ask}
        title={ask?.amount ? `Subir el premio de ${S.name.toLowerCase()} a ${money(base + ask.amount)}` : 'Volver al premio normal'}
        onClose={() => setAsk(null)}
        onSuccess={() => {
          if (!ask) return
          d({ type: 'setBoost', id: kid.id, subject: ask.subject, amount: ask.amount })
          d({ type: 'toast', text: ask.amount ? `Listo: ${S.name.toLowerCase()} ahora vale ${money(base + ask.amount)} para ${kid.name}.` : 'Premio normal otra vez.' })
          setAsk(null)
        }}
      />
    </section>
  )
}
