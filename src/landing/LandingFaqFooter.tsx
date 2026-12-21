// src/landing/LandingFaqFooter.tsx
import { useEffect, useId, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, Plus } from 'lucide-react'

type Faq = { q: string; a: string }

const FAQS: Faq[] = [
  {
    q: '¿Hace falta cargar plata real en la app?',
    a: 'No. Capicúa funciona con capicoins de juego y un catálogo de premios que arma cada familia. La plata nunca pasa por la app ni queda en manos del chico.',
  },
  {
    q: '¿Para qué edades está pensado?',
    a: 'Para chicos de 7 a 12 años (primaria). Al empezar, una nivelación corta ajusta Matemática, Inglés, Lengua y Ciencias al ritmo real de cada chico.',
  },
  {
    q: '¿Cómo se conectan las dos apps?',
    a: 'Capicúa Chicos y Capicúa Familia se vinculan con un código familiar de 3 números (121 en la demo). Así el chico juega tranquilo sin acceso a configuraciones ni plata.',
  },
  {
    q: '¿Qué pasa si se equivoca en un ejercicio?',
    a: 'Nunca pierde capicoins. Cúa le explica por qué estuvo mal y cómo resolverlo, y el error queda anotado en el informe de la familia para saber qué reforzar.',
  },
  {
    q: '¿Los juegos son solo multiple choice?',
    a: 'No. Cada partida mezcla opciones, verdadero o falso, completar, ordenar secuencias, lectura comprensiva y respuestas abiertas que la familia puede leer y contestar.',
  },
  {
    q: '¿Tiene publicidad, chat o rankings?',
    a: 'Nunca. Sin publicidad, sin chat con otros chicos y sin rankings entre pares: el informe mensual compara al chico solo con su propio avance.',
  },
  {
    q: '¿Cómo pruebo la demo ahora mismo?',
    a: 'Tocá "Probar demo interactiva": en computadora vas a ver los dos celulares sincronizados lado a lado, y en el celular podés alternar entre Chicos y Familia en un toque.',
  },
]

const FOOTER_LINKS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: 'Producto',
    links: [
      { href: '#demo', label: 'Demo interactiva' },
      { href: '#how', label: 'Cómo funciona' },
      { href: '#setup', label: 'Familia y privacidad' },
      { href: '#faq', label: 'Preguntas' },
    ],
  },
  {
    title: 'Las dos apps',
    links: [
      { href: '#chicos', label: 'Capicúa Chicos' },
      { href: '#familia', label: 'Capicúa Familia' },
      { href: '#demo-onboarding', label: 'Ver onboarding' },
    ],
  },
]

const PRINCIPLES = ['Sin publicidad', 'Sin dinero real en chicos', 'Control parental con PIN']

/**
 * Resolves a public image path against Vite's base URL.
 * @param name File name inside `public/img`.
 * @returns The absolute URL for the image.
 */
function img(name: string): string {
  return `${import.meta.env.BASE_URL}img/${name}`
}

/* ---------------- Interactive dot-matrix wordmark (spring canvas) ---------------- */

const WORDMARK_W = 860
const WORDMARK_H = 260
const DOT_GAP = 5.6
const DOT_BASE_R = 2.05
const REPULSE_RADIUS = 114
const MAX_PUSH = 44

type DotParticle = {
  ox: number
  oy: number
  x: number
  y: number
  vx: number
  vy: number
  r: number
  heat: number
  gold: boolean
}

type RippleWave = {
  x: number
  y: number
  radius: number
  strength: number
}

type WordmarkLayout = {
  dots: DotParticle[]
  iCenterPct: number
  iStemTopPct: number
}

/**
 * Linearly blends two RGB channels and formats an `rgb(...)` canvas fill string.
 * @param a Start RGB tuple.
 * @param b End RGB tuple.
 * @param t Blend factor in [0, 1].
 * @returns CSS `rgb(...)` color string.
 */
function mixRgb(a: [number, number, number], b: [number, number, number], t: number): string {
  const k = Math.max(0, Math.min(1, t))
  const r = Math.round(a[0] + (b[0] - a[0]) * k)
  const g = Math.round(a[1] + (b[1] - a[1]) * k)
  const bl = Math.round(a[2] + (b[2] - a[2]) * k)
  return `rgb(${r},${g},${bl})`
}

const CREAM_RGB: [number, number, number] = [255, 248, 238]
const GOLD_RGB: [number, number, number] = [255, 200, 69]
const PEACH_RGB: [number, number, number] = [255, 204, 128]
const CORAL_RGB: [number, number, number] = [255, 111, 89]

/**
 * Maps a dot's displacement heat to the warm Capicúa cream -> peach -> coral ramp.
 * @param heat Normalized displacement intensity in [0, 1].
 * @param gold Whether this dot belongs to the golden acute accent on `ú`.
 * @returns Canvas fill color string.
 */
function dotColor(heat: number, gold: boolean): string {
  if (heat < 0.01) return gold ? '#FFC845' : '#FFF8EE'
  const base = gold ? GOLD_RGB : CREAM_RGB
  if (heat < 0.52) return mixRgb(base, PEACH_RGB, heat / 0.52)
  return mixRgb(PEACH_RGB, CORAL_RGB, (heat - 0.52) / 0.48)
}

/**
 * Rasterizes "Capicúa" in Fredoka onto an offscreen canvas, removes the dot of `i` for Cúa,
 * and samples a dense dot-matrix particle field.
 * @returns Sampled particles and percentage anchor coordinates for Cúa over the `i` stem.
 */
function sampleWordmark(): WordmarkLayout {
  const off = document.createElement('canvas')
  off.width = WORDMARK_W
  off.height = WORDMARK_H
  const ctx = off.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { dots: [], iCenterPct: 48.5, iStemTopPct: 42 }

  const text = 'Capicúa'
  const fontSize = 188
  const baseline = 204
  ctx.font = `700 ${fontSize}px "Fredoka", ui-rounded, system-ui, sans-serif`
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#ffffff'

  const fullW = ctx.measureText(text).width
  const startX = (WORDMARK_W - fullW) / 2
  ctx.fillText(text, startX, baseline)

  const xBeforeI = startX + ctx.measureText('Cap').width
  const xAfterI = startX + ctx.measureText('Capi').width
  const iCenterX = (xBeforeI + xAfterI) / 2

  const xBeforeU = startX + ctx.measureText('Capic').width
  const xAfterU = startX + ctx.measureText('Capicú').width

  // Locate the gap between the dot and the stem of the `i` so Cúa replaces the dot cleanly.
  const imgData = ctx.getImageData(0, 0, WORDMARK_W, WORDMARK_H).data
  const colHasInk = (y: number) => {
    for (let dx = -4; dx <= 4; dx++) {
      const x = Math.max(0, Math.min(WORDMARK_W - 1, Math.round(iCenterX + dx)))
      if (imgData[(y * WORDMARK_W + x) * 4 + 3] > 80) return true
    }
    return false
  }

  let seenDot = false
  let seenGapAfterDot = false
  let iStemTopY = 104
  for (let y = 20; y < baseline; y++) {
    const ink = colHasInk(y)
    if (!seenDot && ink) {
      seenDot = true
    } else if (seenDot && !seenGapAfterDot && !ink) {
      seenGapAfterDot = true
    } else if (seenGapAfterDot && ink) {
      iStemTopY = y
      break
    }
  }

  // Clear the dot above the `i` stem so Cúa peeks out cleanly without stray dots behind her.
  if (seenGapAfterDot) {
    ctx.clearRect(Math.floor(xBeforeI) - 3, 0, Math.ceil(xAfterI - xBeforeI) + 6, iStemTopY - 3)
  }

  const finalPixels = ctx.getImageData(0, 0, WORDMARK_W, WORDMARK_H).data
  const dots: DotParticle[] = []

  for (let y = DOT_GAP * 0.5; y < WORDMARK_H - DOT_GAP * 0.5; y += DOT_GAP) {
    for (let x = DOT_GAP * 0.5; x < WORDMARK_W - DOT_GAP * 0.5; x += DOT_GAP) {
      const ix = Math.round(x)
      const iy = Math.round(y)
      const alpha = finalPixels[(iy * WORDMARK_W + ix) * 4 + 3] / 255
      if (alpha < 0.34) continue
      const isGoldAccent = x >= xBeforeU - 4 && x <= xAfterU + 6 && y < iStemTopY - 2
      dots.push({
        ox: x,
        oy: y,
        x,
        y,
        vx: 0,
        vy: 0,
        r: DOT_BASE_R * (0.68 + 0.32 * alpha),
        heat: 0,
        gold: isGoldAccent,
      })
    }
  }

  return {
    dots,
    iCenterPct: (iCenterX / WORDMARK_W) * 100,
    iStemTopPct: (iStemTopY / WORDMARK_H) * 100,
  }
}

/**
 * Interactive dot-matrix "Capicúa" wordmark with spring cursor repulsion,
 * warm cream-to-coral ripple shading, and Cúa peeking over the `i` stem.
 * @returns The interactive canvas wordmark block.
 */
function DotWordmark() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [anchor, setAnchor] = useState({ iCenterPct: 48.5, iStemTopPct: 42 })
  const [cuaTilt, setCuaTilt] = useState(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = WORDMARK_W * dpr
    canvas.height = WORDMARK_H * dpr

    let dots: DotParticle[] = []
    let iAnchorX = WORDMARK_W * 0.485
    let iAnchorY = WORDMARK_H * 0.42
    const pointer = { x: -999, y: -999, active: false }
    const ripples: RippleWave[] = []
    let rafId = 0
    let disposed = false

    const renderStatic = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, WORDMARK_W, WORDMARK_H)
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i]
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * (1 + 0.36 * p.heat), 0, Math.PI * 2)
        ctx.fillStyle = dotColor(p.heat, p.gold)
        ctx.fill()
      }
    }

    const tick = () => {
      rafId = 0
      if (disposed) return

      // Advance tap/click ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].radius += 11
        ripples[r].strength *= 0.92
        if (ripples[r].strength < 0.04 || ripples[r].radius > 340) ripples.splice(r, 1)
      }

      let maxEnergy = 0
      for (let i = 0; i < dots.length; i++) {
        const p = dots[i]
        let tx = p.ox
        let ty = p.oy
        let targetHeat = 0

        if (pointer.active) {
          const dx = p.ox - pointer.x
          const dy = p.oy - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < REPULSE_RADIUS) {
            const t = 1 - dist / REPULSE_RADIUS
            const push = MAX_PUSH * Math.pow(t, 1.45)
            const inv = dist > 0.001 ? 1 / dist : 0
            tx += dx * inv * push
            ty += dy * inv * push
            targetHeat = Math.min(1, Math.pow(t, 0.92) * 1.2)
          }
        }

        for (let r = 0; r < ripples.length; r++) {
          const rw = ripples[r]
          const dx = p.ox - rw.x
          const dy = p.oy - rw.y
          const dist = Math.hypot(dx, dy)
          const band = Math.abs(dist - rw.radius)
          if (band < 42) {
            const wave = (1 - band / 42) * rw.strength
            const inv = dist > 0.001 ? 1 / dist : 0
            tx += dx * inv * wave * 28
            ty += dy * inv * wave * 28
            targetHeat = Math.max(targetHeat, Math.min(1, wave * 1.15))
          }
        }

        p.vx = (p.vx + (tx - p.x) * 0.16) * 0.76
        p.vy = (p.vy + (ty - p.y) * 0.16) * 0.76
        p.x += p.vx
        p.y += p.vy
        p.heat += (targetHeat - p.heat) * 0.18

        const energy = Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy) + Math.abs(p.vx) + Math.abs(p.vy) + p.heat
        if (energy > maxEnergy) maxEnergy = energy
      }

      renderStatic()

      if (pointer.active || ripples.length > 0 || maxEnergy > 0.025) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const startLoop = () => {
      if (!reducedMotion && !rafId && !disposed) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const toLogical = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      return {
        x: ((clientX - rect.left) / rect.width) * WORDMARK_W,
        y: ((clientY - rect.top) / rect.height) * WORDMARK_H,
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return
      const pt = toLogical(e.clientX, e.clientY)
      pointer.x = pt.x
      pointer.y = pt.y
      pointer.active = true
      const dxCua = pt.x - iAnchorX
      const dyCua = pt.y - iAnchorY
      if (Math.hypot(dxCua, dyCua) < 160) {
        setCuaTilt(Math.max(-9, Math.min(9, dxCua * 0.07)))
      } else {
        setCuaTilt(0)
      }
      startLoop()
    }

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return
      const pt = toLogical(e.clientX, e.clientY)
      pointer.x = pt.x
      pointer.y = pt.y
      pointer.active = true
      ripples.push({ x: pt.x, y: pt.y, radius: 10, strength: 1 })
      startLoop()
    }

    const onPointerLeave = () => {
      pointer.active = false
      setCuaTilt(0)
      startLoop()
    }

    const init = () => {
      if (disposed) return
      const layout = sampleWordmark()
      dots = layout.dots
      iAnchorX = (layout.iCenterPct / 100) * WORDMARK_W
      iAnchorY = (layout.iStemTopPct / 100) * WORDMARK_H
      setAnchor({ iCenterPct: layout.iCenterPct, iStemTopPct: layout.iStemTopPct })
      renderStatic()
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(init)
    } else {
      init()
    }

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointercancel', onPointerLeave)

    return () => {
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointercancel', onPointerLeave)
    }
  }, [])

  return (
    <div className="relative mx-auto mt-10 max-w-[840px] select-none">
      <div className="relative w-full" style={{ aspectRatio: `${WORDMARK_W} / ${WORDMARK_H}` }}>
        <div
          aria-hidden
          className="pointer-events-none absolute z-20 overflow-hidden transition-transform duration-300 ease-out"
          style={{
            left: `${anchor.iCenterPct}%`,
            top: `${anchor.iStemTopPct + 2.5}%`,
            width: '12.2%',
            aspectRatio: '349 / 235',
            transform: `translate(-50%, -94%) rotate(${cuaTilt}deg)`,
            maskImage: 'linear-gradient(to bottom, #000 76%, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, #000 76%, transparent)',
          }}
        >
          <img src={img('pose-capibara-saludo.webp')} alt="" className="block w-full" />
        </div>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Capicúa — pasá el cursor o tocá para interactuar con los puntos"
          className="relative z-10 block h-full w-full cursor-pointer touch-pan-y"
        />
      </div>
    </div>
  )
}

/* ---------------- FAQ ---------------- */

/**
 * One expandable FAQ row with a rotating plus icon.
 * @param faq Question and answer.
 * @param open Whether the answer is visible.
 * @param onToggle Toggles this row.
 * @returns The FAQ item.
 */
function FaqItem({ faq, open, onToggle }: { faq: Faq; open: boolean; onToggle: () => void }) {
  const panelId = useId()
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className="font-display text-[17px] font-semibold text-ink sm:text-lg">{faq.q}</span>
        <Plus
          aria-hidden
          className={`landing-spring size-5 shrink-0 text-ink-soft transition-transform duration-300 ${open ? 'rotate-45 text-ink' : ''}`}
        />
      </button>
      <div id={panelId} role="region" className="accordion-grid" data-open={open}>
        <div>
          <p className="max-w-[58ch] pb-6 text-[15px] leading-relaxed text-ink-soft">{faq.a}</p>
        </div>
      </div>
    </li>
  )
}

/**
 * Two-column `#faq` section: sticky heading on the left, accordion on the right.
 * @returns The FAQ section.
 */
function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  return (
    <section id="faq" className="scroll-mt-24 bg-cream py-20 sm:py-24">
      <div className="mx-auto grid max-w-5xl items-start gap-10 px-5 lg:grid-cols-[0.85fr_1.45fr] lg:gap-14">
        <div className="lg:sticky lg:top-24">
          <p className="text-[11px] font-bold tracking-[0.16em] text-ink-soft uppercase">Preguntas</p>
          <h2 className="mt-2 font-display text-3xl leading-tight font-bold text-ink sm:text-4xl">
            Tus dudas,
            <br />
            <span className="text-teal">resueltas.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">
            Probá las dos apps conectadas en vivo en la{' '}
            <a href="#demo" className="font-bold text-ink underline underline-offset-4">
              demo interactiva
            </a>
            .
          </p>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {FAQS.map((faq, i) => (
            <FaqItem key={faq.q} faq={faq} open={openIndex === i} onToggle={() => setOpenIndex((cur) => (cur === i ? null : i))} />
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Final CTA ---------------- */

/**
 * Closing call-to-action band.
 * @returns The CTA band.
 */
function FinalCta() {
  return (
    <section className="bg-cream px-5 py-20 text-center">
      <img
        src={img('capicua-logo.jpeg')}
        alt=""
        className="mx-auto size-16 rounded-2xl object-cover object-[center_42%] shadow-lg ring-4 ring-white"
      />
      <h2 className="mt-5 font-display text-3xl font-bold tracking-[-0.025em] text-ink sm:text-5xl">
        Listos cuando <span className="text-teal">quieran empezar.</span>
      </h2>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <a
          href="#demo"
          className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-teal px-7 font-display font-semibold text-white shadow-[0_10px_24px_rgba(30,122,112,0.28)] transition hover:bg-teal-dark active:scale-[0.98]"
        >
          Abrir demo interactiva <ArrowRight aria-hidden className="size-4" strokeWidth={2.5} />
        </a>
        <a
          href="#chicos"
          className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-white px-6 font-display font-semibold text-ink ring-1 ring-ink/12 transition hover:bg-mint/40 active:scale-[0.98]"
        >
          <img src={img('capicua-logo.jpeg')} alt="" className="size-6 rounded-md object-cover object-[center_42%]" />
          Ver solo Capicúa Chicos
        </a>
      </div>
      <p className="mt-4 text-xs font-bold text-ink-soft">Sin registro · Funciona en celular y computadora · Código 121 · PIN 1234</p>
    </section>
  )
}

/* ---------------- Footer ---------------- */

/**
 * Dark rounded footer with link columns, sub-bar and the dotted wordmark.
 * @returns The site footer.
 */
function DarkFooter() {
  return (
    <footer className="overflow-hidden rounded-t-[36px] bg-ink px-6 pt-14 pb-10 text-cream sm:rounded-t-[44px]">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 border-b border-white/12 pb-10 sm:grid-cols-4">
        <div className="col-span-2 sm:col-span-1">
          <div className="flex items-center gap-2.5">
            <img src={img('capicua-logo.jpeg')} alt="" className="size-8 rounded-lg object-cover object-[center_42%]" />
            <span className="font-display text-xl font-semibold">Capicúa</span>
          </div>
          <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-white/70">Juegos educativos con capicoins para aprender y ahorrar en familia.</p>
          <span className="mt-4 inline-block rounded-full bg-white/8 px-2.5 py-1 font-mono text-[11px] text-white/60 ring-1 ring-white/12">
            Demo · Picanthon 2026
          </span>
        </div>
        {FOOTER_LINKS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-sm font-bold text-white">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm text-white/70 transition-colors hover:text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <p className="text-sm font-bold text-white">Principios</p>
          <ul className="mt-4 space-y-2.5">
            {PRINCIPLES.map((p) => (
              <li key={p} className="text-sm text-white/70">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 pt-6 text-xs text-white/60">
        <span>© 2026 Capicúa · Buenos Aires</span>
        <a href="#top" className="inline-flex items-center gap-1 transition-colors hover:text-white">
          Volver arriba <ArrowUp aria-hidden className="size-3.5" />
        </a>
      </div>
      <DotWordmark />
    </footer>
  )
}

/**
 * Bottom of the landing: FAQ, final CTA and the dark footer.
 * @returns The FAQ, CTA and footer fragment.
 */
export function LandingFaqFooter() {
  return (
    <>
      <FaqSection />
      <FinalCta />
      <DarkFooter />
    </>
  )
}
