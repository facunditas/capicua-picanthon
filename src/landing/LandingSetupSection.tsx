// src/landing/LandingSetupSection.tsx
import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Check, ChevronDown, Lock, Pause, Play } from 'lucide-react'
import { Coin121 } from '../components/ui'

const AUTO_ADVANCE_MS = 4500

type SetupStep = { title: string; body: string }

const STEPS: SetupStep[] = [
  {
    title: 'Creás tu familia y definís los premios',
    body: 'Fijás cuántos capicoins paga cada dificultad, el tope semanal y los premios reales que quieran cargar con su propia foto.',
  },
  {
    title: 'Vinculás el celular con un código de 3 números',
    body: 'Tu hijo abre Capicúa Chicos, ingresa el código familiar (en la demo es 121) y elige su personaje. Sin mail ni contraseñas.',
  },
  {
    title: 'Nivela, aprende y desbloquea accesorios',
    body: 'Una prueba corta ubica Matemática, Inglés, Lengua y Ciencias a su ritmo. Cada partida suma capicoins y viste a Cúa.',
  },
  {
    title: 'Ves qué le cuesta y aprobás cada canje',
    body: 'En Capicúa Familia ves sus errores reales, leés sus respuestas abiertas y aprobás cada premio con tu PIN.',
  },
]

const PRIVACY_CARDS: SetupStep[] = [
  {
    title: 'Sin custodia de dinero',
    body: 'Los chicos ven capicoins de juego, nunca manejan plata real ni tarjetas. Vos entregás o comprás el premio desde tu cuenta.',
  },
  {
    title: 'Datos mínimos y cero publicidad',
    body: 'Solo apodo, edad y grado. Sin anuncios, sin chat con desconocidos ni venta de datos a terceros.',
  },
  {
    title: 'Control total con PIN',
    body: 'Reglas, topes, premios y reportes viven en Capicúa Familia protegidos con PIN, y podés borrar todo cuando quieras.',
  },
]

// PLACEHOLDER: illustrative values copied from the demo family in src/data/demo.ts (Laura, Martina, weekly cap 250, Patineta 320); not real usage data.
const CATALOG = [
  { name: 'Helado', image: 'item-helado.webp' },
  { name: 'Libro', image: 'item-libro.webp' },
  { name: 'Patineta', image: 'item-patineta.webp' },
]

const LEVELS = [
  { label: 'Mate', level: 3, tone: 'bg-sky text-sky-ink' },
  { label: 'Lengua', level: 4, tone: 'bg-pink text-pink-ink' },
  { label: 'Inglés', level: 2, tone: 'bg-lilac text-lilac-ink' },
  { label: 'Ciencias', level: 3, tone: 'bg-mint text-mint-ink' },
]

/**
 * Resolves a public image path against Vite's base URL.
 * @param name File name inside `public/img`.
 * @returns The absolute URL for the image.
 */
function img(name: string): string {
  return `${import.meta.env.BASE_URL}img/${name}`
}

/**
 * Tracks the user's `prefers-reduced-motion` setting live.
 * @returns True when the user asked for reduced motion.
 */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/**
 * Reports whether an element is at least partly inside the viewport.
 * @param ref Element to observe.
 * @returns True while the element intersects the viewport.
 */
function useInView(ref: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return inView
}

/**
 * Dark app-window chrome shared by the stage scenes.
 * @param title Window title shown in the bar.
 * @param children Window content.
 * @returns The framed window.
 */
function StageWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="w-full max-w-[330px] overflow-hidden rounded-2xl bg-ink text-cream shadow-[0_22px_48px_rgba(45,42,62,0.28)] ring-1 ring-white/10">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-3.5 py-2.5">
        <span className="size-2.5 rounded-full bg-pink-deep" />
        <span className="size-2.5 rounded-full bg-butter-deep" />
        <span className="size-2.5 rounded-full bg-mint-deep" />
        <span className="flex-1 pr-8 text-center text-[11px] font-bold text-cream/60">{title}</span>
      </div>
      {children}
    </div>
  )
}

/**
 * Step 1 scene: the family rules card with weekly cap, payout and catalog.
 * @returns The rules window.
 */
function RulesScene() {
  return (
    <StageWindow title="Capicúa Familia · Reglas">
      <dl className="divide-y divide-white/10 px-4 text-sm">
        <div className="flex items-center justify-between gap-3 py-3">
          <dt className="font-semibold text-cream/70">Tope semanal</dt>
          <dd className="flex items-center gap-1.5 font-display font-semibold">
            <Coin121 size={20} /> 250 capicoins
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 py-3">
          <dt className="font-semibold text-cream/70">Dificultad 4</dt>
          <dd className="flex items-center gap-1.5 font-display font-semibold text-mint-deep">
            <Coin121 size={20} /> +18
          </dd>
        </div>
        <div className="py-3">
          <dt className="font-semibold text-cream/70">Catálogo</dt>
          <dd className="mt-2.5 flex gap-2">
            {CATALOG.map((item) => (
              <span key={item.name} className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-white/8 px-1.5 py-2">
                <img src={img(item.image)} alt="" className="size-9 object-contain" />
                <span className="text-[11px] font-bold text-cream/85">{item.name}</span>
              </span>
            ))}
          </dd>
        </div>
      </dl>
      <div className="flex items-center gap-2 border-t border-white/10 bg-white/5 px-4 py-2.5 text-[11px] font-bold text-cream/60">
        <Coin121 size={24} /> Capicoins de juego, nunca plata real
      </div>
    </StageWindow>
  )
}

/**
 * Step 2 scene: two app tiles joined by a dotted arrow carrying the family code.
 * @returns The linking window.
 */
function LinkScene() {
  return (
    <StageWindow title="Vincular celular">
      <div className="flex items-center justify-between gap-2 px-5 py-7 sm:px-6">
        <figure className="flex flex-col items-center gap-2">
          <span className="grid size-16 place-items-center rounded-2xl bg-lilac shadow-[0_8px_18px_rgba(0,0,0,0.25)]">
            <Lock aria-hidden className="size-7 text-lilac-ink" strokeWidth={2.4} />
          </span>
          <figcaption className="text-center text-[11px] font-bold leading-tight text-cream/80">
            Capicúa
            <br />
            Familia
          </figcaption>
        </figure>
        <div className="relative flex flex-1 flex-col items-center gap-2 self-start pt-4">
          <span className="rounded-full bg-coin px-2.5 py-1 font-display text-xs font-semibold whitespace-nowrap text-ink shadow-sm">Código 121</span>
          <svg viewBox="0 0 100 10" className="h-2.5 w-full text-cream/50" aria-hidden preserveAspectRatio="none">
            <line x1="2" y1="5" x2="90" y2="5" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M88 1 L97 5 L88 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <figure className="flex flex-col items-center gap-2">
          <img
            src={img('capicua-logo.jpeg')}
            alt=""
            className="size-16 rounded-2xl object-cover object-[center_42%] shadow-[0_8px_18px_rgba(0,0,0,0.25)] ring-2 ring-white/80"
          />
          <figcaption className="text-center text-[11px] font-bold leading-tight text-cream/80">
            Capicúa
            <br />
            Chicos
          </figcaption>
        </figure>
      </div>
      <p className="border-t border-white/10 bg-white/5 px-4 py-2.5 text-center text-[11px] font-bold text-cream/60">Sin mail ni contraseñas</p>
    </StageWindow>
  )
}

/**
 * Step 3 scene: Cúa wearing a cap, an unlocked item and the four subject levels.
 * @returns The kid progress card.
 */
function KidScene() {
  return (
    <div className="flex w-full max-w-[330px] items-center gap-3 rounded-2xl bg-white p-4 shadow-[0_22px_48px_rgba(45,42,62,0.14)] ring-1 ring-line">
      <div className="relative w-[42%] shrink-0">
        <img src={img('look-capibara-gorra.webp')} alt="Cúa con gorra" className="mx-auto h-36 w-auto object-contain sm:h-40" />
        <img
          src={img('item-libro.webp')}
          alt=""
          className="anim-landing-float-b absolute -right-1 bottom-2 size-11 rounded-xl bg-butter object-contain p-1 shadow-md ring-2 ring-white"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-display text-base font-semibold text-ink">Martina</p>
        <p className="text-[11px] font-bold text-ink-soft">Nivelación lista</p>
        <ul className="mt-3 grid grid-cols-2 gap-1.5">
          {LEVELS.map((l) => (
            <li key={l.label} className={`rounded-xl px-2 py-1.5 text-center ${l.tone}`}>
              <span className="block text-[11px] font-bold leading-tight">{l.label}</span>
              <span className="font-display text-sm font-semibold">N{l.level}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * Step 4 scene: the parent's insight on what costs effort and a PIN-approved prize.
 * @returns The family report card.
 */
function ReportScene() {
  return (
    <div className="w-full max-w-[330px] rounded-2xl bg-white p-4 shadow-[0_22px_48px_rgba(45,42,62,0.14)] ring-1 ring-line">
      <p className="text-[11px] font-bold tracking-[0.12em] text-ink-soft uppercase">Hola, Laura</p>
      <p className="mt-1 font-display text-base font-semibold text-ink">A Martina le cuesta</p>
      <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-peach px-3 py-2.5 text-sm font-bold text-peach-ink">
        <span className="size-2 shrink-0 rounded-full bg-coral" />
        Restas que llevan · 3 errores
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-cream p-2.5 ring-1 ring-line">
        <img src={img('item-patineta.webp')} alt="" className="size-14 shrink-0 rounded-lg bg-white object-contain p-1" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 whitespace-nowrap">
            <span className="text-sm font-bold text-ink">Patineta</span>
            <span className="flex items-center gap-1 text-xs font-bold text-ink-soft">
              <Coin121 size={14} /> 320 capicoins
            </span>
          </div>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-mint-ink">
            <Check aria-hidden className="size-3.5" strokeWidth={3} /> Aprobado con PIN
          </span>
        </div>
      </div>
    </div>
  )
}

const SCENES = [RulesScene, LinkScene, KidScene, ReportScene]

/**
 * Circular countdown drawn around the play/pause button; restarts whenever its key changes.
 * @param running Whether the countdown should fill.
 * @returns The SVG ring.
 */
function ProgressRing({ running }: { running: boolean }) {
  const [filled, setFilled] = useState(false)
  useEffect(() => {
    if (!running) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setFilled(true)))
    return () => cancelAnimationFrame(id)
  }, [running])
  const c = 2 * Math.PI * 16
  return (
    <svg viewBox="0 0 36 36" className="pointer-events-none absolute inset-0 size-full -rotate-90" aria-hidden>
      <circle
        cx="18"
        cy="18"
        r="16"
        fill="none"
        stroke="#FFC845"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={running && filled ? 0 : c}
        style={{ transition: running && filled ? `stroke-dashoffset ${AUTO_ADVANCE_MS}ms linear` : 'none' }}
      />
    </svg>
  )
}

/**
 * Visual stage on the left: crossfades a mini product scene per step and hosts the auto-advance toggle.
 * @param activeStep Index of the visible step.
 * @param playing Whether auto-advance is running.
 * @param canPlay Whether auto-advance is allowed at all (reduced motion disables it).
 * @param onToggle Toggles auto-advance.
 * @returns The stage card.
 */
function SetupStage({ activeStep, playing, canPlay, onToggle }: { activeStep: number; playing: boolean; canPlay: boolean; onToggle: () => void }) {
  const Scene = SCENES[activeStep]
  return (
    <div className="relative flex min-h-[364px] items-center justify-center overflow-hidden rounded-[28px] bg-gradient-to-br from-peach/70 via-cream to-mint/70 p-6 shadow-[0_18px_46px_rgba(45,42,62,0.08)] ring-1 ring-line sm:min-h-[380px] sm:p-8">
      <span className="absolute top-4 left-4 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] text-ink-soft uppercase">
        Ejemplo de la demo
      </span>
      <div key={activeStep} className="anim-landing-fade flex w-full justify-center pt-4">
        <Scene />
      </div>
      {canPlay && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={playing ? 'Pausar recorrido' : 'Reanudar recorrido'}
          className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-ink/80 text-white backdrop-blur transition hover:bg-ink active:scale-95"
        >
          <ProgressRing key={`${activeStep}-${playing}`} running={playing} />
          {playing ? <Pause aria-hidden className="size-3.5" fill="currentColor" /> : <Play aria-hidden className="ml-0.5 size-3.5" fill="currentColor" />}
        </button>
      )}
    </div>
  )
}

/**
 * Numbered step accordion on the right; exactly one step is open at a time.
 * @param activeStep Index of the open step.
 * @param onSelect Opens the given step.
 * @returns The accordion list.
 */
function StepAccordion({ activeStep, onSelect }: { activeStep: number; onSelect: (i: number) => void }) {
  const baseId = useId()
  return (
    <ol className="divide-y divide-line">
      {STEPS.map((step, i) => {
        const open = i === activeStep
        const panelId = `${baseId}-panel-${i}`
        return (
          <li key={step.title}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-expanded={open}
              aria-controls={panelId}
              className="flex w-full items-center gap-4 py-4 text-left"
            >
              <span
                className={`landing-spring grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-semibold transition-colors duration-300 ${
                  open ? 'bg-teal text-white' : 'bg-white text-ink-soft ring-1 ring-line'
                }`}
              >
                {i + 1}
              </span>
              <span className={`flex-1 font-display text-[17px] font-semibold transition-colors duration-300 sm:text-lg ${open ? 'text-ink' : 'text-ink-soft'}`}>
                {step.title}
              </span>
              <ChevronDown
                aria-hidden
                className={`landing-spring size-5 shrink-0 text-ink-soft transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              />
            </button>
            <div id={panelId} role="region" className="accordion-grid" data-open={open}>
              <div>
                <p className="pb-5 pl-12 text-[15px] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/**
 * Collapsible privacy band under the steps.
 * @returns The privacy drawer.
 */
function PrivacyDrawer() {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div className="mx-auto mt-14 max-w-4xl px-5">
      <div className="border-y border-line">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-center justify-center gap-2 py-4 text-sm font-bold text-ink-soft transition-colors hover:text-ink"
        >
          <Lock aria-hidden className="size-4" />
          ¿Qué pasa con la plata y los datos de mi hijo?
          <ChevronDown aria-hidden className={`landing-spring size-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
        <div id={panelId} role="region" className="accordion-grid" data-open={open}>
          <div>
            <ul className="grid gap-3 pb-6 sm:grid-cols-3">
              {PRIVACY_CARDS.map((card) => (
                <li key={card.title} className="rounded-2xl bg-white p-4 ring-1 ring-line">
                  <p className="font-display text-base font-semibold text-ink">{card.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{card.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * The `#setup` section: four-step accordion with an auto-advancing visual stage and a privacy drawer.
 * @returns The setup and privacy section.
 */
export function LandingSetupSection() {
  const [activeStep, setActiveStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = usePrefersReducedMotion()
  const sectionRef = useRef<HTMLElement>(null)
  const inView = useInView(sectionRef)
  const playing = !paused && !reducedMotion && inView

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setActiveStep((s) => (s + 1) % STEPS.length), AUTO_ADVANCE_MS)
    return () => window.clearTimeout(t)
  }, [playing, activeStep])

  return (
    <section id="setup" ref={sectionRef} className="scroll-mt-24 bg-cream py-20 sm:py-24">
      <header className="px-5 text-center">
        <p className="text-[11px] font-bold tracking-[0.16em] text-ink-soft uppercase">Familia y privacidad</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.025em] text-ink sm:text-[2.75rem]">
          En marcha en <span className="text-teal">cuatro pasos.</span>
        </h2>
      </header>

      <div className="mx-auto mt-12 grid max-w-5xl items-center gap-10 px-5 lg:grid-cols-[1.08fr_1fr]">
        <SetupStage activeStep={activeStep} playing={playing} canPlay={!reducedMotion} onToggle={() => setPaused((p) => !p)} />
        <StepAccordion activeStep={activeStep} onSelect={setActiveStep} />
      </div>

      <PrivacyDrawer />
    </section>
  )
}
