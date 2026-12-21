// src/landing/LandingNav.tsx
import { useEffect, useState } from 'react'
import { Menu, Play, X } from 'lucide-react'

export type LandingSection = 'how' | 'setup' | 'faq' | null

const LINKS: { id: Exclude<LandingSection, null>; label: string }[] = [
  { id: 'how', label: 'Cómo funciona' },
  { id: 'setup', label: 'Familia y privacidad' },
  { id: 'faq', label: 'Preguntas' },
]

const LOGO_SRC = `${import.meta.env.BASE_URL}img/capicua-logo.jpeg`

/**
 * Floating dark notch navigation docked to the top of the landing, with a mobile dropdown.
 * @param activeSection - The section currently in view; its link gets the highlighted pill.
 * @returns The sticky landing navigation bar.
 */
export function LandingNav({ activeSection }: { activeSection: LandingSection }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3">
      <div className="pointer-events-auto relative w-full max-w-[760px] sm:w-auto">
        <nav
          aria-label="Principal"
          className="flex h-[56px] w-full items-center justify-between gap-4 rounded-b-[26px] bg-ink px-4 text-white shadow-[0_12px_36px_rgba(45,42,62,0.22)] sm:gap-6 sm:px-5"
        >
          <a href="#top" onClick={close} className="flex shrink-0 items-center gap-2 rounded-xl">
            <img src={LOGO_SRC} alt="" className="size-8 rounded-lg object-cover object-[center_42%]" />
            <span className="font-display text-lg font-bold tracking-tight">Capicúa</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => {
              const active = activeSection === l.id
              return (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    aria-current={active ? 'true' : undefined}
                    className={`block whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold transition-colors duration-200 ${
                      active ? 'bg-white/14 text-white' : 'text-white/72 hover:text-white'
                    }`}
                  >
                    {l.label}
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <a
              href="#demo"
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-full text-sm font-semibold text-white/80 transition-colors hover:text-white lg:inline-flex"
            >
              <Play aria-hidden className="size-3 fill-current" strokeWidth={0} />
              Demo
            </a>
            <a
              href="#demo"
              className="whitespace-nowrap rounded-full bg-cream px-4 py-1.5 font-display text-sm font-semibold text-ink shadow-sm transition active:scale-[0.98] hover:scale-[1.02]"
            >
              Probar demo
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="landing-mobile-menu"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className="grid size-9 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            >
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>
          </div>
        </nav>

        <div
          id="landing-mobile-menu"
          data-open={open}
          className="landing-spring absolute inset-x-0 top-[64px] origin-top rounded-3xl bg-ink p-2 text-white shadow-[0_18px_44px_rgba(45,42,62,0.28)] transition duration-300 data-[open=false]:pointer-events-none data-[open=false]:-translate-y-2 data-[open=false]:scale-[0.98] data-[open=false]:opacity-0 md:hidden"
          aria-hidden={!open}
        >
          <ul className="flex flex-col">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={close}
                  tabIndex={open ? 0 : -1}
                  className={`flex min-h-12 items-center rounded-2xl px-4 font-display text-base font-semibold transition-colors ${
                    activeSection === l.id ? 'bg-white/14 text-white' : 'text-white/80 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#demo"
            onClick={close}
            tabIndex={open ? 0 : -1}
            className="mt-1 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-cream font-display text-base font-semibold text-ink transition active:scale-[0.98]"
          >
            <Play aria-hidden className="size-3.5 fill-current" strokeWidth={0} />
            Probar demo
          </a>
        </div>
      </div>
    </header>
  )
}
