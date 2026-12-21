// src/App.tsx
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, Gamepad2, KeyRound, RotateCcw, ShieldCheck } from 'lucide-react'
import { StoreProvider, resetDemo, resetToOnboarding, useStore, type AppKind, type Screen } from './state/store'
import { AdultLink, KidLink, KidPicker, KidWelcome, PickCharacter, SignupAdult, SignupKids, Welcome } from './screens/onboarding'
import { Placement, PlacementResult } from './screens/placement'
import { KidCharacter, KidGames, KidHome, KidPiggy, KidPlay, KidResult, KidShell, SoundSync } from './screens/kid'
import { AdultBalances, AdultFamily, AdultGoals, AdultKid, AdultMore, AdultPanel, AdultRules, AdultSettings, AdultShell } from './screens/adult'
import { AdultReport } from './screens/report'
import { Logo } from './components/ui'
import { CapicuaLanding } from './landing/CapicuaLanding'

/* ---------- App Chicos: jugar y ver la alcancía. Sin plata real ni modo adulto ---------- */

const KID_TABS: Partial<Record<Screen, () => ReactNode>> = {
  kidHome: () => <KidHome />,
  kidGames: () => <KidGames />,
  kidCharacter: () => <KidCharacter />,
  kidPiggy: () => <KidPiggy />,
}

/** Routes screens inside Capicúa Chicos without altering internal game or progression logic. */
function ChicosScreen() {
  const { s } = useStore()
  const sc = s.screen
  if (!s.linked) {
    if (sc === 'kidLink') return <KidLink />
    if (sc === 'kidPicker') return <KidPicker />
    return <KidWelcome />
  }
  if (KID_TABS[sc]) return <KidShell key={s.activeKidId}>{KID_TABS[sc]!()}</KidShell>
  switch (sc) {
    case 'pickCharacter':
      return <PickCharacter />
    case 'placement':
      return <Placement key={s.activeKidId} />
    case 'placementResult':
      return <PlacementResult />
    case 'kidPlay':
      return <KidPlay key={s.playSubject + s.history.length} />
    case 'kidResult':
      return <KidResult />
    default:
      return <KidShell key={s.activeKidId}>{<KidHome />}</KidShell>
  }
}

/* ---------- App Familia: administrar, con PIN ---------- */

const ADULT: Partial<Record<Screen, () => ReactNode>> = {
  adultPanel: () => <AdultPanel />,
  adultBalances: () => <AdultBalances />,
  adultGoals: () => <AdultGoals />,
  adultMore: () => <AdultMore />,
  adultFamily: () => <AdultFamily />,
  adultRules: () => <AdultRules />,
  adultReport: () => <AdultReport />,
  adultSettings: () => <AdultSettings />,
  adultKid: () => <AdultKid />,
}

/** Routes screens inside Capicúa Familia without modifying internal family logic. */
function FamiliaScreen() {
  const { s } = useStore()
  const sc = s.screen
  if (ADULT[sc]) return <AdultShell key={sc}>{ADULT[sc]!()}</AdultShell>
  switch (sc) {
    case 'signupAdult':
      return <SignupAdult />
    case 'signupKids':
      return <SignupKids />
    case 'adultLink':
      return <AdultLink />
    default:
      return <Welcome />
  }
}

/* ---------- Marco de teléfono ---------- */

/** Optional desktop phone bezel around a single Capicúa app instance. */
function Phone({ children, framed }: { children: ReactNode; framed: boolean }) {
  if (!framed) return <div className="relative h-full w-full overflow-hidden bg-cream">{children}</div>
  return (
    <div className="flex h-dvh w-full items-center justify-center bg-mist md:py-6">
      <div className="phone-frame relative h-full w-full overflow-hidden bg-cream md:h-[844px] md:max-h-[calc(100dvh-48px)] md:w-[390px] md:rounded-[48px] md:border-[10px] md:border-ink md:shadow-[0_30px_80px_rgba(45,42,62,0.28)]">
        {children}
      </div>
    </div>
  )
}

/** Mounts either Capicúa Chicos or Capicúa Familia backed by synchronized browser storage. */
function SingleApp({
  app,
  framed,
  instantDemo = true,
}: {
  app: AppKind
  framed: boolean
  instantDemo?: boolean
}) {
  return (
    <StoreProvider app={app} instantDemo={instantDemo}>
      <Phone framed={framed}>
        <SoundSync />
        {app === 'chicos' ? <ChicosScreen /> : <FamiliaScreen />}
      </Phone>
    </StoreProvider>
  )
}

/* ---------- Demo: desktop side-by-side phones + mobile 1-tap switch ---------- */

/** Interactive demo wrapper around the Capicúa Chicos and Familia apps. */
function Demo({ onboardingMode }: { onboardingMode: boolean }) {
  const [mobileApp, setMobileApp] = useState<AppKind>('chicos')
  const [reloadNonce, setReloadNonce] = useState(0)

  const handleReset = () => {
    resetDemo()
    if (onboardingMode) {
      location.hash = '#demo'
    }
    setReloadNonce((n) => n + 1)
  }

  const handleToggleOnboarding = () => {
    if (onboardingMode) {
      resetDemo()
      location.hash = '#demo'
    } else {
      resetToOnboarding()
      location.hash = '#demo-onboarding'
    }
    setReloadNonce((n) => n + 1)
  }

  const iframeQuery = onboardingMode ? '&embed=1&onboarding=1' : '&embed=1'

  return (
    <div className="landing-wash flex h-dvh flex-col overflow-hidden lg:min-h-dvh lg:h-auto lg:overflow-visible">
      {/* Desktop: dos celulares lado a lado sincronizados al instante */}
      <div className="hidden min-h-dvh flex-col items-center gap-3.5 px-6 py-4 lg:flex">
        <div className="flex w-full max-w-[960px] items-center justify-between gap-3 rounded-2xl bg-white/85 px-4 py-2.5 shadow-[0_8px_28px_rgba(45,42,62,0.08)] ring-1 ring-ink/8 backdrop-blur-md">
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="#"
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-cream px-3 text-sm font-bold text-ink transition hover:bg-mint/60"
            >
              <ArrowLeft aria-hidden className="size-4" /> Landing
            </a>
            <Logo />
          </div>
          <p className="hidden truncate text-xs font-bold text-ink-soft xl:block">
            {onboardingMode
              ? 'Modo onboarding · Código 121 · PIN 1234'
              : 'Demo lista · Chicos y Familia sincronizados en vivo'}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleOnboarding}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-mist px-3 text-xs font-bold text-lilac-ink ring-1 ring-lilac-deep/50 transition hover:bg-lilac/60"
            >
              <KeyRound aria-hidden className="size-3.5" />
              {onboardingMode ? 'Saltar al demo listo' : 'Ver onboarding / PIN'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-white px-3 text-xs font-bold text-ink-soft ring-1 ring-line transition hover:bg-cream"
            >
              <RotateCcw aria-hidden className="size-3.5" /> Reiniciar
            </button>
          </div>
        </div>

        <div className="flex items-start gap-10">
          <DemoPhone
            key={`chicos-${reloadNonce}-${onboardingMode}`}
            app="chicos"
            iframeQuery={iframeQuery}
            label="Capicúa Chicos"
            sub="El celu de Martina"
            color="#FFDCE8"
          />
          <DemoPhone
            key={`familia-${reloadNonce}-${onboardingMode}`}
            app="familia"
            iframeQuery={iframeQuery}
            label="Capicúa Familia"
            sub="El celu de Laura"
            color="#E8DEFF"
          />
        </div>
      </div>

      {/* Celular (< lg): switch instantáneo 1-toque Chicos | Familia arriba + app a pantalla completa */}
      <div className="flex h-dvh flex-col lg:hidden">
        <header className="z-30 flex shrink-0 items-center justify-between gap-2 bg-ink px-3 py-2 text-white">
          <a
            href="#"
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white/12 px-2.5 text-xs font-bold text-white/90"
            aria-label="Volver a la landing"
          >
            <ArrowLeft aria-hidden className="size-3.5" /> Web
          </a>

          <div className="grid grid-cols-2 rounded-full bg-white/12 p-0.5" role="tablist" aria-label="Cambiar de app">
            <button
              type="button"
              role="tab"
              aria-selected={mobileApp === 'chicos'}
              onClick={() => setMobileApp('chicos')}
              className={`inline-flex min-h-8 items-center gap-1 rounded-full px-3 text-xs font-bold transition ${
                mobileApp === 'chicos' ? 'bg-pink text-ink shadow-sm' : 'text-white/80'
              }`}
            >
              <Gamepad2 aria-hidden className="size-3.5" /> Chicos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileApp === 'familia'}
              onClick={() => setMobileApp('familia')}
              className={`inline-flex min-h-8 items-center gap-1 rounded-full px-3 text-xs font-bold transition ${
                mobileApp === 'familia' ? 'bg-lilac text-ink shadow-sm' : 'text-white/80'
              }`}
            >
              <ShieldCheck aria-hidden className="size-3.5" /> Familia
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1 rounded-full bg-white/12 px-2.5 text-xs font-bold text-white/90"
            aria-label="Reiniciar demo"
          >
            <RotateCcw aria-hidden className="size-3.5" />
          </button>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <SingleApp
            key={`${mobileApp}-${reloadNonce}-${onboardingMode}`}
            app={mobileApp}
            framed={false}
            instantDemo={!onboardingMode}
          />
        </div>
      </div>
    </div>
  )
}

/** Single framed phone inside the desktop side-by-side Capicúa demo view. */
function DemoPhone({
  app,
  iframeQuery,
  label,
  sub,
  color,
}: {
  app: AppKind
  iframeQuery: string
  label: string
  sub: string
  color: string
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 rounded-full px-4 py-1.5 shadow-sm" style={{ background: color }}>
        <span className="font-display text-base font-semibold text-ink">{label}</span>
        <span className="text-xs font-bold text-ink-soft">· {sub}</span>
      </div>
      <div className="relative h-[min(780px,calc(100dvh-164px))] min-h-[600px] w-[390px] overflow-hidden rounded-[46px] border-[10px] border-ink bg-cream shadow-[0_28px_72px_rgba(45,42,62,0.26)]">
        <iframe src={`?app=${app}${iframeQuery}`} title={label} className="h-full w-full border-0" />
      </div>
      <a href={`#${app}`} className="text-xs font-bold text-ink-soft underline underline-offset-4 hover:text-ink">
        Abrir sola en pantalla completa
      </a>
    </div>
  )
}

/** Reactive hash listener for clean client-side navigation between Landing and Demo routes. */
function useHash() {
  const [h, setH] = useState(() => location.hash.slice(1))
  useEffect(() => {
    const on = () => setH(location.hash.slice(1))
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return h
}

/** Root router: Landing at `/`, interactive Demo at `#demo`, single apps at `#chicos` / `#familia` / `?app=...`. */
export default function App() {
  const params = new URLSearchParams(location.search)
  const hash = useHash()
  const queryApp = params.get('app')
  const onboarding = params.get('onboarding') === '1'

  useEffect(() => {
    if (hash === '' || hash === 'demo' || hash === 'demo-onboarding' || hash === 'chicos' || hash === 'familia') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    }
  }, [hash])

  if (queryApp === 'chicos' || queryApp === 'familia') {
    const embed = params.get('embed') === '1'
    return <SingleApp key={`${queryApp}-${onboarding}`} app={queryApp} framed={!embed} instantDemo={!onboarding} />
  }

  if (hash === 'chicos' || hash === 'familia') {
    return (
      <>
        <a
          href="#demo"
          className="fixed left-3 top-3 z-50 flex min-h-11 items-center gap-1 rounded-xl bg-white px-3 text-sm font-bold text-ink-soft shadow-sm ring-1 ring-line"
        >
          ← Las dos apps
        </a>
        <SingleApp key={hash} app={hash} framed instantDemo />
      </>
    )
  }

  if (hash === 'demo' || hash === 'demo-onboarding') {
    return <Demo onboardingMode={hash === 'demo-onboarding'} />
  }

  return <CapicuaLanding />
}
