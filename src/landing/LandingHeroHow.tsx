// src/landing/LandingHeroHow.tsx
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { ArrowRight, BookOpen, Check, Coins, Play, RotateCcw, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react'
import { Coin121 } from '../components/ui'
import { ItemImg, lookSrc, poseSrc } from '../components/mascot'
import type { AccessoryId, ItemId, SubjectId } from '../data/demo'

const IMG = (name: string) => `${import.meta.env.BASE_URL}img/${name}`

/* PLACEHOLDER: story data for the landing showcase. It mirrors the demo's sample family (Martina, Laura) and is labelled "datos simulados" on screen. */
const STORY = {
  kid: 'Martina',
  adult: 'Laura',
  balance: 295,
  goal: { name: 'Patineta', amount: 320 },
  reward: 18,
  boost: 5,
  reinforce: 'Restas que llevan',
  recentErrors: 3,
  pin: '1234',
}

const SUBJECT_CARDS: { id: SubjectId; name: string; level: number; bg: string; deep: string; ink: string; dot: string }[] = [
  { id: 'mat', name: 'Mate', level: 3, bg: 'bg-mint', deep: 'ring-mint-deep', ink: 'text-mint-ink', dot: 'bg-mint-deep' },
  { id: 'ing', name: 'Inglés', level: 2, bg: 'bg-pink', deep: 'ring-pink-deep', ink: 'text-pink-ink', dot: 'bg-pink-deep' },
  { id: 'len', name: 'Lengua', level: 4, bg: 'bg-butter', deep: 'ring-butter-deep', ink: 'text-butter-ink', dot: 'bg-butter-deep' },
  { id: 'cie', name: 'Ciencias', level: 3, bg: 'bg-lilac', deep: 'ring-lilac-deep', ink: 'text-lilac-ink', dot: 'bg-lilac-deep' },
]

const PRIZES: { id: ItemId; name: string; cost: number }[] = [
  { id: 'helado', name: 'Helado artesanal', cost: 45 },
  { id: 'libro', name: 'Libro nuevo', cost: 140 },
  { id: 'patineta', name: 'Patineta', cost: 320 },
]

const LOOKS: { id: AccessoryId; label: string }[] = [
  { id: 'gorra', label: 'Gorra' },
  { id: 'birrete', label: 'Birrete' },
  { id: 'corona', label: 'Corona' },
  { id: 'anteojos', label: 'Anteojos' },
]

type TabId = 'learn' | 'coins' | 'family'

const TABS: { id: TabId; label: string; icon: LucideIcon; app: string; caption: string }[] = [
  { id: 'learn', label: 'Aprender', icon: BookOpen, app: 'App de chicos', caption: 'Nivelación adaptativa · 4 materias · Cúa explica cada error' },
  {
    id: 'coins',
    label: 'Capicoins',
    icon: Coins,
    app: 'App de chicos',
    caption: `${STORY.kid} juntó ${STORY.balance} capicoins · Le faltan ${STORY.goal.amount - STORY.balance} para su ${STORY.goal.name}`,
  },
  { id: 'family', label: 'Familia', icon: ShieldCheck, app: 'App de familia', caption: `${STORY.adult} ve al instante qué le cuesta y aprueba cada premio con PIN` },
]

/**
 * Landing top half: hero with floating Capicúa cards and the interactive "Cómo funciona" showcase.
 * @returns The `#top` section that also holds the `#how` anchor.
 */
export function LandingHeroHow() {
  return (
    <section className="landing-wash relative overflow-x-clip pb-16 pt-24 sm:pt-28">
      <div className="relative mx-auto max-w-6xl">
        <FloatingCards />
        <Hero />
      </div>
      <HowShowcase />
    </section>
  )
}

/* ---------------- Hero ---------------- */

/**
 * Centered hero column: headline with the peeking-Cúa coin pill, subtitle, CTAs and trust strip.
 * @returns The hero copy block.
 */
function Hero() {
  return (
    <div className="relative mx-auto max-w-3xl px-5 text-center">
      <div className="mb-3 flex justify-center pt-12 sm:hidden">
        <CoinPill />
      </div>

      <h1 className="font-display text-[2.6rem] font-bold leading-[1.03] tracking-[-0.03em] text-ink sm:text-[3.6rem] md:text-[4.25rem]">
        <span className="block sm:pt-6">
          <span className="whitespace-nowrap">Aprender llena</span>
          <CoinPill className="ml-3 hidden sm:inline-flex" />
        </span>
        <span className="block font-semibold text-teal">su alcancía.</span>
      </h1>

      <p className="mx-auto mt-5 max-w-xl text-base font-semibold text-ink-soft sm:text-lg">
        Juegos de Matemática, Inglés, Lengua y Ciencias para chicos de 7 a 12 años. Ganan Capicoins aprendiendo y la familia elige los premios.
      </p>

      <div className="mt-5 inline-flex max-w-full items-center gap-2.5 rounded-2xl bg-white/85 px-4 py-1.5 text-left text-xs font-bold text-ink-soft shadow-xs ring-1 ring-line sm:rounded-full sm:text-sm">
        <span className="flex shrink-0 items-center -space-x-1" aria-hidden>
          {SUBJECT_CARDS.map((s) => (
            <span key={s.id} className={`size-3.5 rounded-full ring-2 ring-white ${s.dot}`} />
          ))}
        </span>
        <span className="sr-only">Mate, Inglés, Lengua y Ciencias.</span>
        <span>
          <span className="text-ink">Dos apps conectadas</span> · Sin publicidad, nunca
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <a
          href="#demo"
          className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-teal px-7 font-display text-base font-semibold text-white shadow-[0_10px_24px_rgba(30,122,112,0.28)] transition duration-200 hover:bg-teal-dark active:scale-[0.98]"
        >
          <Play aria-hidden className="size-3.5 fill-current" strokeWidth={0} />
          Probar demo interactiva
        </a>
        <a
          href="#how"
          className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-white px-6 font-display text-base font-semibold text-ink shadow-xs ring-1 ring-ink/12 transition duration-200 hover:bg-cream active:scale-[0.98]"
        >
          Ver cómo funciona
          <ArrowRight aria-hidden className="size-4" />
        </a>
      </div>

      <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs font-bold text-ink-soft">
        <TrustItem icon={ShieldCheck}>Sin dinero real en manos del chico</TrustItem>
        <TrustItem icon={Check}>Control parental con PIN</TrustItem>
        <TrustItem icon={Check}>Sin registro ni tarjeta</TrustItem>
      </ul>
    </div>
  )
}

/**
 * Dark "121" coin pill with Cúa peeking over its top edge; links to the live demo.
 * @param className - Extra classes (visibility and spacing per breakpoint).
 * @returns The pill link.
 */
function CoinPill({ className = 'inline-flex' }: { className?: string }) {
  return (
    <a href="#demo" title="Probar la demo" className={`group relative items-center rounded-full align-middle ${className}`}>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[calc(100%-16px)] left-1/2 h-[62px] w-[80px] -translate-x-1/2 overflow-hidden transition-transform duration-300 landing-spring group-hover:-translate-y-1.5"
      >
        <img src={poseSrc('capibara', 'saludo')} alt="" draggable={false} className="w-full select-none" />
      </span>
      <span className="relative inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-cream shadow-lg transition-transform duration-300 landing-spring group-hover:scale-[1.03] group-active:scale-[0.97]">
        <span aria-hidden className="flex">
          <Coin121 size={30} />
        </span>
        <span className="font-display text-[1.75rem] font-bold leading-none tracking-tight">121</span>
        <span className="sr-only"> capicoins: probar la demo</span>
      </span>
    </a>
  )
}

/**
 * One item of the micro-trust strip under the CTAs.
 * @param icon - Lucide icon shown before the text.
 * @param children - The trust claim.
 * @returns A list item.
 */
function TrustItem({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-3.5 text-teal" strokeWidth={2.75} />
      {children}
    </li>
  )
}

/* ---------------- Floating desktop cards ---------------- */

/**
 * Four tilted decorative cards on the desktop flanks of the hero.
 * @returns The decorative layer (hidden below `lg`, ignored by assistive tech).
 */
function FloatingCards() {
  const card = 'rounded-2xl bg-white/95 p-3 shadow-[0_14px_34px_rgba(45,42,62,0.1)] ring-1 ring-line'
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
      <div className="anim-landing-float-a absolute left-[1%] top-[2%] xl:left-[3%]">
        <div className={`${card} w-[150px]`}>
          <div className="grid h-[78px] place-items-center rounded-xl bg-butter">
            <ItemImg id="libro" className="h-[62px] w-[80px]" />
          </div>
          <p className="mt-2 font-display text-sm font-semibold text-ink">Lengua · Nivel 4</p>
          <LevelMeter level={4} dot="bg-butter-deep" />
        </div>
      </div>

      <div className="anim-landing-float-b absolute left-[3%] top-[300px] xl:left-[7%]">
        <MiniFolder />
      </div>

      <div className="anim-landing-float-b absolute right-[1%] top-0 xl:right-[3%]">
        <div className={`${card} w-[150px] pb-2.5`}>
          <div className="flex h-[104px] items-end justify-center rounded-xl bg-peach">
            <img src={lookSrc('capibara', 'birrete')} alt="" className="h-[98px] object-contain" />
          </div>
          <p className="mt-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-coin px-2.5 py-0.5 font-display text-xs font-semibold text-ink">
            <Sparkles className="size-3" strokeWidth={2.5} />
            ¡Subió de nivel!
          </p>
        </div>
      </div>

      <div className="anim-landing-float-a absolute right-[2%] top-[262px] xl:right-[6%]">
        <MiniCoinChart className={`${card} w-[168px]`} />
      </div>
    </div>
  )
}

/**
 * Pastel mint folder with a report sheet peeking out, echoing a family report.
 * @returns The folder illustration.
 */
function MiniFolder() {
  return (
    <div className="relative w-[156px] drop-shadow-[0_14px_22px_rgba(45,42,62,0.12)]">
      <div className="ml-3 h-4 w-16 rounded-t-lg bg-mint-deep" />
      <div className="h-[104px] rounded-2xl rounded-tl-none bg-mint-deep" />
      <div className="absolute inset-x-4 top-6 h-16 rounded-md bg-white p-2 shadow-sm ring-1 ring-line">
        <div className="h-1.5 w-3/4 rounded-full bg-coral/60" />
        <div className="mt-1.5 h-1.5 w-full rounded-full bg-line" />
        <div className="mt-1 h-1.5 w-5/6 rounded-full bg-line" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[66px] rounded-2xl bg-mint px-3 pt-3 ring-1 ring-mint-deep">
        <p className="font-display text-sm font-semibold text-mint-ink">Informes</p>
        <p className="text-xs font-bold text-mint-ink/80">4 materias</p>
      </div>
    </div>
  )
}

/**
 * Small capicoins bar chart card, one pastel bar per subject.
 * @param className - Card surface classes.
 * @returns The chart card.
 */
function MiniCoinChart({ className = '' }: { className?: string }) {
  // PLACEHOLDER: decorative bar heights for the floating hero card.
  const bars = [
    { h: 'h-[38%]', c: 'bg-mint-deep' },
    { h: 'h-[58%]', c: 'bg-pink-deep' },
    { h: 'h-[46%]', c: 'bg-butter-deep' },
    { h: 'h-[88%]', c: 'bg-lilac-deep' },
  ]
  return (
    <div className={className}>
      <p className="font-display text-xs font-semibold text-ink-soft">Capicoins</p>
      <div className="mt-2 flex h-16 items-end gap-2 border-b border-line px-1">
        {bars.map((b, i) => (
          <span key={i} className={`flex-1 rounded-t-md ${b.h} ${b.c}`} />
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 font-display text-base font-bold text-ink">
        <Coin121 size={22} />+{STORY.balance}
        <span className="text-xs font-semibold text-ink-soft">capicoins</span>
      </p>
    </div>
  )
}

/**
 * Five-step level meter.
 * @param level - Filled steps (1 to 5).
 * @param dot - Background class for filled steps.
 * @returns The meter.
 */
function LevelMeter({ level, dot }: { level: number; dot: string }) {
  return (
    <span className="mt-1.5 flex gap-1" aria-label={`Nivel ${level} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= level ? dot : 'bg-ink/8'}`} />
      ))}
    </span>
  )
}

/* ---------------- #how showcase ---------------- */

/**
 * Segmented tabs plus a bezel "device" stage with one live mini-UI per tab.
 * @returns The `#how` anchor block.
 */
function HowShowcase() {
  const [tab, setTab] = useState<TabId>('learn')
  const index = TABS.findIndex((t) => t.id === tab)
  const active = TABS[index]

  /**
   * Moves between tabs with the arrow keys, as a WAI-ARIA tablist does.
   * @param e - Keyboard event on the tablist.
   */
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = TABS[(index + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]
    setTab(next.id)
    document.getElementById(`how-tab-${next.id}`)?.focus()
  }

  return (
    <div id="how" className="mx-auto mt-11 max-w-4xl scroll-mt-24 px-4 sm:px-6">
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Cómo funciona Capicúa"
          onKeyDown={onKeyDown}
          className="relative inline-flex rounded-full bg-ink/[0.06] p-1 ring-1 ring-ink/[0.06]"
        >
          <span
            aria-hidden
            className="landing-spring absolute bottom-1 left-1 top-1 w-[100px] rounded-full bg-white shadow-sm transition-transform duration-500 sm:w-[132px]"
            style={{ transform: `translateX(${index * 100}%)` }}
          />
          {TABS.map((t) => {
            const selected = t.id === tab
            const Icon = t.icon
            return (
              <button
                key={t.id}
                id={`how-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="how-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(t.id)}
                className={`relative z-10 inline-flex h-10 w-[100px] items-center justify-center gap-1.5 rounded-full font-display text-sm font-semibold transition-colors duration-300 sm:w-[132px] sm:text-base ${
                  selected ? 'text-ink' : 'text-ink-soft hover:text-ink'
                }`}
              >
                <Icon aria-hidden className={`size-4 transition-colors ${selected ? 'text-teal' : ''}`} strokeWidth={2.25} />
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-[30px] border-[8px] border-ink bg-cream shadow-[0_32px_80px_rgba(45,42,62,0.18)]">
        <div className="flex h-10 items-center justify-between gap-3 border-b border-line bg-white/80 px-4 text-xs font-bold text-ink-soft">
          <span className="flex min-w-0 items-center gap-2">
            <img src={IMG('capicua-logo.jpeg')} alt="" className="size-5 rounded-md object-cover object-[center_42%]" />
            <span className="truncate">
              <span className="hidden sm:inline">Capicúa · </span>
              {active.app}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-mist px-2 py-0.5 text-[11px] text-lilac-ink">Ejemplo · datos simulados</span>
        </div>

        <div className="flex justify-center px-3">
          <p
            key={tab}
            aria-live="polite"
            className="anim-landing-fade flex max-w-full items-center gap-2 text-balance rounded-b-2xl bg-ink px-4 py-2.5 text-left text-xs font-semibold text-white shadow-[0_10px_24px_rgba(45,42,62,0.2)] sm:px-6 sm:text-sm"
          >
            <span aria-hidden className="size-1.5 shrink-0 animate-pulse rounded-full bg-mint-deep" />
            {active.caption}
          </p>
        </div>

        <div id="how-panel" role="tabpanel" aria-labelledby={`how-tab-${tab}`} className="min-h-[360px] p-3.5 sm:min-h-[400px] sm:p-8">
          <div key={tab} className="anim-landing-fade">
            {tab === 'learn' && <LearnPanel />}
            {tab === 'coins' && <CoinsPanel />}
            {tab === 'family' && <FamilyPanel />}
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <a href="#demo" className="group inline-flex items-center gap-2 whitespace-nowrap font-display text-sm font-semibold text-ink transition-colors hover:text-teal sm:text-base">
          <Play aria-hidden className="size-3.5 fill-current" strokeWidth={0} />
          Probar las dos apps conectadas en vivo
          <ArrowRight aria-hidden className="size-4 transition-transform duration-300 landing-spring group-hover:translate-x-0.5" />
        </a>
        <p className="inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line">
          <img src={IMG('capicua-logo.jpeg')} alt="" className="size-5 shrink-0 rounded-full object-cover object-[center_42%]" />
          <span>
            Hecho para la Picanthon · Buenos Aires<span className="hidden sm:inline"> · Dos apps en tu navegador</span>
          </span>
        </p>
      </div>
    </div>
  )
}

/**
 * White panel card used inside the showcase stage.
 * @param children - Card content.
 * @param className - Extra classes.
 * @returns The card.
 */
function StageCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-4 shadow-[0_6px_18px_rgba(45,42,62,0.06)] ring-1 ring-line sm:p-5 ${className}`}>{children}</div>
}

/* ---------------- Tab 1: Aprender ---------------- */

const QUESTION = { a: 52, b: 17, options: [45, 35, 25], answer: 35 }

/**
 * Live math question: the right answer celebrates and pays capicoins, a wrong one gets Cúa's explanation.
 * @returns The "Aprender" panel.
 */
function LearnPanel() {
  const [picked, setPicked] = useState<number | null>(null)
  const right = picked === QUESTION.answer
  const pose = picked === null ? 'pensando' : right ? 'festejo' : 'ups'
  const message =
    picked === null
      ? '¿Te animás? Restá con calma, yo te acompaño.'
      : right
        ? `¡Bien ahí! ${QUESTION.a} − ${QUESTION.b} = ${QUESTION.answer}.`
        : 'Pedí prestada una decena: 12 − 7 = 5 y 4 − 1 = 3. Da 35.'

  return (
    <div className="grid gap-5 md:grid-cols-[1.15fr_1fr] md:gap-6">
      <StageCard>
        <div className="flex items-end gap-3">
          <div className="relative grid h-[112px] w-[92px] shrink-0 place-items-end">
            <img key={pose} src={poseSrc('capibara', pose)} alt="Cúa, la capibara" className="anim-pop max-h-full max-w-full object-contain" />
            {right && (
              <span className="anim-pop absolute -right-3 -top-2 inline-flex items-center gap-1 rounded-full bg-coin px-2 py-0.5 font-display text-xs font-bold text-ink shadow-sm">
                +{STORY.reward}
                <Coin121 size={14} />
              </span>
            )}
          </div>
          <p
            aria-live="polite"
            className={`relative mb-2 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm font-bold leading-snug transition-colors duration-300 ${
              picked === null ? 'bg-mist text-ink' : right ? 'bg-mint text-mint-ink' : 'bg-peach text-peach-ink'
            }`}
          >
            {message}
          </p>
        </div>

        <p className="mt-4 inline-flex rounded-full bg-mint px-2.5 py-0.5 text-xs font-bold text-mint-ink">Matemática · {STORY.reinforce}</p>
        <p className="mt-2 font-display text-[1.75rem] font-bold leading-tight text-ink sm:text-3xl">
          ¿Cuánto es{' '}
          <span className="whitespace-nowrap">
            {QUESTION.a} − {QUESTION.b}?
          </span>
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          {QUESTION.options.map((o) => {
            const isAnswer = o === QUESTION.answer
            const state = picked === null ? 'idle' : isAnswer ? 'right' : o === picked ? 'wrong' : 'dim'
            const styles = {
              idle: 'bg-white text-ink ring-line hover:ring-teal hover:-translate-y-0.5',
              right: 'bg-mint text-mint-ink ring-mint-deep',
              wrong: 'bg-coral-soft text-coral-dark ring-coral/40',
              dim: 'bg-white text-ink-soft/60 ring-line',
            }[state]
            return (
              <button
                key={o}
                type="button"
                onClick={() => setPicked(o)}
                disabled={picked !== null}
                className={`min-h-14 rounded-2xl font-display text-2xl font-bold ring-2 transition duration-200 landing-spring active:scale-[0.97] disabled:cursor-default ${styles}`}
              >
                {o}
              </button>
            )
          })}
        </div>
        <div className="mt-3 h-6">
          {picked !== null && (
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="anim-landing-fade inline-flex items-center gap-1.5 rounded-full text-xs font-bold text-ink-soft hover:text-ink"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Probar de nuevo
            </button>
          )}
        </div>
      </StageCard>

      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-soft">Su nivel en cada materia</p>
        <div className="grid grid-cols-2 gap-3">
          {SUBJECT_CARDS.map((s) => (
            <div key={s.id} className={`rounded-2xl p-4 ring-1 ${s.bg} ${s.deep}`}>
              <p className={`font-display text-lg font-semibold ${s.ink}`}>{s.name}</p>
              <p className={`text-xs font-bold ${s.ink} opacity-80`}>Nivel {s.level}</p>
              <LevelMeter level={s.level} dot={s.dot} />
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-ink-soft">
          Una prueba corta ubica a cada chico en su nivel. Después, cada juego se ajusta a lo que le sale y a lo que le cuesta.
        </p>
      </div>
    </div>
  )
}

/* ---------------- Tab 2: Capicoins ---------------- */

/**
 * Goal progress with a live look switcher for Cúa, plus the family's prize catalog.
 * @returns The "Capicoins" panel.
 */
function CoinsPanel() {
  const [look, setLook] = useState<AccessoryId>('gorra')
  const { balance, goal } = STORY
  const pct = Math.round((balance / goal.amount) * 100)

  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6">
      <StageCard>
        <div className="flex items-center gap-4">
          <div className="grid h-[132px] w-[104px] shrink-0 place-items-end rounded-2xl bg-caramel-soft">
            <img key={look} src={lookSrc('capibara', look)} alt={`Cúa con ${look}`} className="anim-pop h-[124px] object-contain" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-ink-soft">Alcancía de {STORY.kid}</p>
            <p className="mt-1 flex items-center gap-2 font-display text-4xl font-bold leading-none text-ink">
              <Coin121 size={34} />
              {balance}
            </p>
            <p className="mt-1 text-xs font-bold text-ink-soft">capicoins</p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between text-sm font-bold">
            <span className="text-ink">Meta: {goal.name}</span>
            <span className="text-ink-soft">
              {balance} / {goal.amount} · {pct}%
            </span>
          </div>
          <div
            className="mt-2 h-3 overflow-hidden rounded-full bg-coin-soft"
            role="progressbar"
            aria-label={`Meta ${goal.name}`}
            aria-valuemin={0}
            aria-valuemax={goal.amount}
            aria-valuenow={balance}
          >
            <div className="h-full rounded-full bg-coin" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <p className="mt-5 text-xs font-bold text-ink-soft">Vestí a Cúa con lo que ganó jugando</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {LOOKS.map((l) => {
            const on = l.id === look
            return (
              <button
                key={l.id}
                type="button"
                aria-pressed={on}
                onClick={() => setLook(l.id)}
                className={`min-h-10 rounded-full px-3.5 font-display text-sm font-semibold ring-1 transition duration-200 active:scale-[0.97] ${
                  on ? 'bg-ink text-cream ring-ink' : 'bg-white text-ink ring-line hover:ring-ink/30'
                }`}
              >
                {l.label}
              </button>
            )
          })}
        </div>
      </StageCard>

      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-soft">Premios que eligió la familia</p>
        <ul className="flex flex-col gap-3">
          {PRIZES.map((p) => {
            const isGoal = p.name === goal.name
            const canRedeem = balance >= p.cost
            return (
              <li
                key={p.id}
                className={`flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 transition ${isGoal ? 'ring-2 ring-coin' : 'ring-line'}`}
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-cream">
                  <ItemImg id={p.id} className="size-11" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-semibold text-ink">{p.name}</span>
                  <span className={`block text-xs font-bold ${canRedeem ? 'text-teal' : 'text-butter-ink'}`}>
                    {canRedeem ? 'Ya le alcanza' : `Meta de ${STORY.kid} · faltan ${p.cost - balance}`}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-coin-soft px-2.5 py-1 font-display text-sm font-bold text-ink">
                  <Coin121 size={16} />
                  {p.cost}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-xs font-semibold leading-relaxed text-ink-soft">
          Los capicoins no son plata: son puntos que la familia convierte en premios reales cuando quiere.
        </p>
      </div>
    </div>
  )
}

/* ---------------- Tab 3: Familia ---------------- */

/**
 * Parent view: what to reinforce, a live reward-boost toggle and a ranking-free progress report.
 * @returns The "Familia" panel.
 */
function FamilyPanel() {
  const [boost, setBoost] = useState(false)

  return (
    <div className="grid gap-5 md:grid-cols-2 md:gap-6">
      <StageCard>
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-end overflow-hidden rounded-full bg-caramel-soft">
            <img src={lookSrc('capibara', 'gorra')} alt="" className="h-10 object-contain" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-ink-soft">Hola, {STORY.adult}</p>
            <p className="font-display text-lg font-semibold leading-tight text-ink">Así viene {STORY.kid}</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-peach p-4 ring-1 ring-peach-deep">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-peach-ink">Qué reforzar</p>
          <p className="mt-1 font-display text-lg font-semibold text-ink">{STORY.reinforce}</p>
          <p className="text-sm font-semibold text-ink-soft">{STORY.recentErrors} errores recientes en Mate</p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={boost}
          onClick={() => setBoost((v) => !v)}
          className={`mt-4 flex w-full items-center justify-between gap-3 rounded-2xl p-3.5 text-left ring-1 transition duration-300 active:scale-[0.99] ${
            boost ? 'bg-mint ring-mint-deep' : 'bg-white ring-line hover:ring-ink/25'
          }`}
        >
          <span className="font-display text-sm font-semibold text-ink sm:text-base">Subir premio en Mate (+{STORY.boost} capicoins)</span>
          <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${boost ? 'bg-teal' : 'bg-ink/15'}`}>
            <span
              className={`landing-spring absolute top-1 size-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                boost ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
        <p aria-live="polite" className="mt-2 min-h-5 text-xs font-bold text-teal">
          {boost ? `Listo: ${STORY.kid} ve el premio extra en sus juegos de Mate.` : ''}
        </p>
      </StageCard>

      <div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-ink-soft">Informe del mes</p>
        <StageCard className="p-4">
          <ul className="flex flex-col gap-3.5">
            {SUBJECT_CARDS.map((s) => (
              <li key={s.id}>
                <div className="flex items-baseline justify-between text-sm font-bold">
                  <span className="text-ink">{s.name}</span>
                  <span className="text-xs text-ink-soft">Nivel {s.level} de 5</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/6">
                  <div className={`h-full rounded-full ${s.dot}`} style={{ width: `${(s.level / 5) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs font-semibold text-ink-soft">Sin rankings: solo su propio avance.</p>
        </StageCard>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink-soft ring-1 ring-line">
          <ShieldCheck aria-hidden className="size-3.5 text-teal" />
          Sin custodia de plata · PIN {STORY.pin}
        </p>
      </div>
    </div>
  )
}
