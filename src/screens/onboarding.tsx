import { useState } from 'react'
import { ChevronRight, KeyRound, LockKeyhole, Plus, Sparkles, Trash2, UserRound } from 'lucide-react'
import { ANIMALS, type AnimalId } from '../data/demo'
import { useStore } from '../state/store'
import { Button3D, Coin121, Field, Header, Logo, MascotSlot, PinModal, SpeakButton, SpeechBubble, inputCls } from '../components/ui'
import { Mascot } from '../components/mascot'
import { play } from '../lib/sound'

/* ================= APP CHICOS ================= */

/* ---------- Bienvenida de la app Chicos ---------- */

export function KidWelcome() {
  const { d } = useStore()
  const [bump, setBump] = useState(0)
  const friends: AnimalId[] = ['chanchita', 'dinosaurio']
  return (
    <div className="kid-bg relative flex h-full flex-col overflow-hidden">
      <div className="flex justify-center pt-7">
        <Logo />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative flex items-end justify-center">
          <span className="anim-peek absolute -left-16 bottom-2" style={{ animationDelay: '150ms' }}>
            <Mascot animal={friends[0]} size={86} badges={false} />
          </span>
          <span className="anim-peek absolute -right-16 bottom-2" style={{ animationDelay: '300ms' }}>
            <Mascot animal={friends[1]} size={86} badges={false} />
          </span>
          <Mascot
            animal="capibara"
            name="Cúa"
            size={190}
            pose={bump % 2 ? 'festejo' : 'saludo'}
            bump={bump}
            float
            onTap={() => {
              play('boing')
              setBump((b) => b + 1)
            }}
          />
        </div>
        <h1 className="mt-5 font-display text-[2rem] font-semibold leading-tight text-ink">
          Jugá y <span className="text-coral-dark">aprendé</span>
          <br />con tu compañero
        </h1>
        <p className="mt-2 max-w-72 text-base font-semibold text-ink-soft">Juegos de mate, inglés, lengua y ciencias a tu medida. Cuando terminás uno, tu familia te da un premio.</p>
        <div className="mt-3 flex gap-2">
          {(['#D3F4E6', '#FFDCE8', '#FFF2BF', '#E8DEFF'] as const).map((c, i) => (
            <span key={c} className="h-2.5 w-8 rounded-full" style={{ background: c, boxShadow: `inset 0 0 0 2px ${['#8EDBBE', '#FFADC6', '#FFD86B', '#BBA5F2'][i]}` }} />
          ))}
        </div>
      </div>
      <div className="space-y-3 px-6 pb-8">
        <Button3D
          icon={KeyRound}
          className="w-full"
          onClick={() => {
            play('pop')
            d({ type: 'go', screen: 'kidLink' })
          }}
        >
          Tengo mi código
        </Button3D>
        <p className="text-center text-sm font-bold text-ink-soft">El código lo ve tu mamá, papá o quien te cuida en la app Capicúa Familia.</p>
      </div>
    </div>
  )
}

/* ---------- Vincular el celu con el código de la familia ---------- */

export function KidLink() {
  const { s, d } = useStore()
  const [code, setCode] = useState('')
  const [bad, setBad] = useState(false)
  const press = (k: string) => {
    play('tap')
    setBad(false)
    const next = (code + k).slice(0, 3)
    setCode(next)
    if (next.length === 3) {
      if (next === s.familyCode) {
        play('win')
        setTimeout(() => d({ type: 'go', screen: 'kidPicker', replace: true }), 300)
      } else {
        play('oops')
        setBad(true)
        setTimeout(() => setCode(''), 500)
      }
    }
  }
  return (
    <div className="kid-bg flex h-full flex-col">
      <Header title="" tone="kid" onBack={() => d({ type: 'back' })} />
      <div className="flex flex-1 flex-col items-center px-6 pb-6 text-center">
        <Mascot animal="capibara" name="Cúa" size={120} pose={bad ? 'ups' : code.length === 3 ? 'festejo' : 'pensando'} bump={bad ? 1 : 0} />
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">Escribí el código de tu familia</h1>
        <div className={`mt-4 flex gap-3 ${bad ? 'anim-wiggle' : ''}`} aria-live="polite" aria-label={`${code.length} de 3 números`}>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="grid size-16 place-items-center rounded-2xl font-display text-3xl font-semibold text-ink"
              style={{ background: ['#D3F4E6', '#FFDCE8', '#FFF2BF'][i], boxShadow: `0 4px 0 ${['#8EDBBE', '#FFADC6', '#FFD86B'][i]}` }}
            >
              {code[i] ?? ''}
            </span>
          ))}
        </div>
        {bad && <p className="mt-2 font-bold text-coral-dark">Ese no es. ¡Probá de nuevo!</p>}
        <div className="mt-auto grid w-full max-w-72 grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '<'].map((k, i) =>
            k === '' ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => (k === '<' ? setCode((c) => c.slice(0, -1)) : press(k))}
                className="btn-3d h-14 rounded-2xl bg-white font-display text-2xl font-semibold text-ink shadow-[0_4px_0_#BBA5F2]"
                aria-label={k === '<' ? 'Borrar' : k}
              >
                {k === '<' ? '⌫' : k}
              </button>
            ),
          )}
        </div>
        <p className="mt-3 text-xs font-bold text-ink-soft">Código de prueba: {s.familyCode}</p>
      </div>
    </div>
  )
}

/* ---------- ¿Quién usa este celu? ---------- */

export function KidPicker() {
  const { s, d } = useStore()
  return (
    <div className="kid-bg flex h-full flex-col">
      <Header title="" tone="kid" onBack={() => d({ type: 'reset', screen: 'kidWelcome' })} />
      <div className="flex items-center gap-3 px-6">
        <h1 className="flex-1 font-display text-3xl font-semibold text-ink">¿Quién sos?</h1>
        <SpeakButton text="¿Quién sos? Tocá tu nombre." />
      </div>
      <div className="mt-6 grid flex-1 content-start grid-cols-2 gap-4 px-6">
        {s.kids.map((k, i) => (
          <button
            key={k.id}
            type="button"
            style={{ background: ['#D3F4E6', '#FFDCE8', '#FFF2BF', '#E8DEFF'][i % 4], boxShadow: `0 6px 0 ${['#8EDBBE', '#FFADC6', '#FFD86B', '#BBA5F2'][i % 4]}` }}
            onClick={() => {
              play('pop')
              d({ type: 'link', kidId: k.id })
            }}
            className="btn-3d flex flex-col items-center gap-2 rounded-[28px] p-4"
          >
            <Mascot animal={k.animal} name={k.petName} size={120} equipped={k.equipped} item={k.item} badges={false} />
            <span className="font-display text-xl font-semibold text-ink">{k.name}</span>
          </button>
        ))}
        {s.kids.length === 0 && <p className="col-span-2 text-center text-ink-soft">Todavía no hay chicos cargados. Pedile a un adulto que cree tu perfil en Capicúa Familia.</p>}
      </div>
    </div>
  )
}

/* ================= APP FAMILIA ================= */

/* ---------- Entrada de la app Familia ---------- */

export function Welcome() {
  const { s, d } = useStore()
  const [pin, setPin] = useState(false)
  return (
    <div className="family-bg relative flex h-full flex-col overflow-hidden">
      <div className="flex justify-center pt-7">
        <Logo sub="Familia" />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative grid size-56 place-items-center rounded-full bg-white/70">
          <Mascot animal="capibara" name="Cúa" size={170} pose="moneda" float />
        </div>
        <h1 className="mt-6 font-display text-[1.9rem] font-semibold leading-tight text-ink">
          Lo que aprenden,
          <br />
          lo que ahorran.
        </h1>
        <p className="mt-2 max-w-76 text-base font-semibold text-ink-soft">Mirá cómo le va a cada hijo y definí los capicoins que gana según la dificultad.</p>
      </div>
      <div className="space-y-3 px-6 pb-8">
        <Button3D variant="lilac" icon={LockKeyhole} className="w-full" onClick={() => setPin(true)} disabled={!s.kids.length && s.adult.name === ''}>
          Entrar como {s.adult.name || 'adulto'}
        </Button3D>
        <Button3D variant="white" icon={Plus} className="w-full" onClick={() => d({ type: 'go', screen: 'signupAdult' })}>
          Crear una familia nueva
        </Button3D>
      </div>
      <PinModal open={pin} onClose={() => setPin(false)} onSuccess={() => d({ type: 'reset', screen: 'adultPanel' })} />
    </div>
  )
}

/* ---------- Último paso del alta: vincular el celu del chico ---------- */

export function AdultLink() {
  const { s, d } = useStore()
  return (
    <div className="family-bg flex h-full flex-col">
      <Header title="Vincular el celu de tus hijos" onBack={() => d({ type: 'back' })} />
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-8">
        <Steps current={3} />
        <LinkCodeCard code={s.familyCode} />
        <ol className="space-y-3 rounded-3xl bg-white p-4 ring-1 ring-line">
          {[
            'Abrí Capicúa Chicos en el celu o la tablet de tu hijo.',
            'Tocá “Tengo mi código” y escribí el código.',
            'Tu hijo elige su nombre y su compañero, y hace la nivelación jugando.',
          ].map((t, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lilac font-display font-semibold text-lilac-ink">{i + 1}</span>
              <span className="pt-1 text-sm font-semibold text-ink">{t}</span>
            </li>
          ))}
        </ol>
        <p className="rounded-2xl bg-mint p-3 text-sm font-semibold text-teal-dark">
          Los capicoins son puntos de juego: tu hijo los gana jugando y vos elegís los premios que puede canjear. Los cambios pasan por acá y piden tu PIN.
        </p>
        <div className="mt-auto">
          <Button3D variant="lilac" className="w-full" icon={ChevronRight} onClick={() => d({ type: 'reset', screen: 'adultPanel' })}>
            Ir a mi panel
          </Button3D>
        </div>
      </div>
    </div>
  )
}

export function LinkCodeCard({ code }: { code: string }) {
  return (
    <div className="rounded-3xl bg-butter p-5 text-center shadow-[0_5px_0_#FFD86B]">
      <p className="text-sm font-extrabold text-butter-ink">Código de la familia</p>
      <div className="mt-2 flex justify-center gap-2">
        {code.split('').map((c, i) => (
          <span key={i} className="grid size-14 place-items-center rounded-2xl bg-white font-display text-3xl font-semibold text-ink">
            {c}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs font-bold text-butter-ink">Se escribe en la app Capicúa Chicos para conectar el celu del chico.</p>
    </div>
  )
}

/* ---------- Alta del adulto ---------- */

export function SignupAdult() {
  const { d } = useStore()
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const valid = name.trim().length > 1 && /^\d{4}$/.test(pin) && pin === pin2
  return (
    <div className="family-bg flex h-full flex-col">
      <Header title="Crear la familia" onBack={() => d({ type: 'back' })} />
      <form
        className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 pb-8"
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          d({ type: 'startFamily', adultName: name.trim(), pin })
          d({ type: 'go', screen: 'signupKids' })
        }}
      >
        <Steps current={1} />
        <p className="text-ink-soft">Vos decidís cuánto gana cada juego y qué premios puede canjear cada hijo. Los capicoins no son plata real.</p>
        <Field label="Tu nombre">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Laura" autoComplete="given-name" />
        </Field>
        <Field label="Creá un PIN de 4 números" hint="Lo vas a usar para entrar a esta app y para cambiar premios y reglas.">
          <input className={inputCls} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
        </Field>
        <Field label="Repetí el PIN">
          <input className={inputCls} value={pin2} onChange={(e) => setPin2(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" type="password" placeholder="••••" autoComplete="new-password" />
        </Field>
        {pin2.length === 4 && pin !== pin2 && <p className="font-bold text-coral-dark">Los PIN no coinciden.</p>}
        <div className="mt-auto">
          <Button3D type="submit" variant="lilac" className="w-full" disabled={!valid} icon={ChevronRight}>
            Seguir
          </Button3D>
        </div>
      </form>
    </div>
  )
}

function Steps({ current }: { current: number }) {
  const labels = ['Adulto', 'Hijos', 'Vincular']
  return (
    <ol className="flex gap-2" aria-label="Pasos del alta">
      {labels.map((l, i) => (
        <li key={l} className="flex-1">
          <div className={`h-2 rounded-full ${i < current ? 'bg-lilac-deep' : 'bg-line'}`} />
          <span className={`mt-1 block text-xs font-bold ${i < current ? 'text-lilac-ink' : 'text-ink-soft'}`} aria-current={i + 1 === current ? 'step' : undefined}>
            {l}
          </span>
        </li>
      ))}
    </ol>
  )
}

/* ---------- Perfiles de los hijos ---------- */

const GRADES = ['1.º grado', '2.º grado', '3.º grado', '4.º grado', '5.º grado', '6.º grado', '7.º grado']

export function SignupKids() {
  const { s, d } = useStore()
  const [name, setName] = useState('')
  const [age, setAge] = useState(8)
  const [grade, setGrade] = useState(GRADES[2])
  return (
    <div className="family-bg flex h-full flex-col">
      <Header title="Perfiles de tus hijos" onBack={() => d({ type: 'back' })} />
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 pb-8">
        <Steps current={2} />
        {s.kids.length > 0 && (
          <ul className="space-y-2">
            {s.kids.map((k) => (
              <li key={k.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line">
                <span className="grid size-11 place-items-center rounded-xl bg-lilac text-lilac-ink">
                  <UserRound aria-hidden className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-bold">{k.name}</p>
                  <p className="text-sm text-ink-soft">
                    {k.age} años · {k.grade}
                  </p>
                </div>
                <button type="button" onClick={() => d({ type: 'removeKid', id: k.id })} className="grid size-11 place-items-center rounded-xl text-coral-dark hover:bg-coral-soft" aria-label={`Quitar a ${k.name}`}>
                  <Trash2 aria-hidden className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="space-y-4 rounded-3xl bg-white p-4 ring-1 ring-line"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim().length < 2) return
            d({ type: 'addKid', name: name.trim(), age, grade })
            setName('')
          }}
        >
          <Field label="Nombre">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Martina" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Edad">
              <select className={inputCls} value={age} onChange={(e) => setAge(Number(e.target.value))}>
                {[7, 8, 9, 10, 11, 12].map((a) => (
                  <option key={a} value={a}>
                    {a} años
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Grado">
              <select className={inputCls} value={grade} onChange={(e) => setGrade(e.target.value)}>
                {GRADES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </Field>
          </div>
          <Button3D type="submit" variant="white" size="md" icon={Plus} className="w-full" disabled={name.trim().length < 2}>
            Agregar hijo
          </Button3D>
        </form>
        <div className="mt-auto">
          <Button3D
            variant="lilac"
            className="w-full"
            icon={ChevronRight}
            disabled={s.kids.length === 0}
            onClick={() => {
              d({ type: 'setViewKid', id: s.kids[0].id })
              d({ type: 'go', screen: 'adultLink' })
            }}
          >
            Seguir
          </Button3D>
        </div>
      </div>
    </div>
  )
}

/* ---------- Elegir personaje (lo hace el chico) ---------- */

export function PickCharacter({ fromOnboarding = true }: { fromOnboarding?: boolean }) {
  const { s, d } = useStore()
  const kid = s.kids.find((k) => k.id === s.activeKidId) ?? s.kids[0]
  const [animal, setAnimal] = useState<AnimalId>(kid?.animal ?? 'capibara')
  const [petName, setPetName] = useState(kid?.petName ?? 'Cúa')
  if (!kid) return null
  const pickedName = ANIMALS.find((a) => a.id === animal)!.name
  return (
    <div className="kid-bg flex h-full flex-col">
      <Header title={`¡Hola, ${kid.name}!`} tone="kid" onBack={fromOnboarding ? () => d({ type: 'unlink' }) : () => d({ type: 'back' })} />
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pb-6">
        <div className="flex items-center gap-3">
          <h2 className="flex-1 font-display text-2xl font-semibold">Elegí tu compañero</h2>
          <SpeakButton text="Elegí tu compañero y ponele un nombre." />
        </div>
        <div className="flex justify-center">
          <Mascot animal={animal} name={petName} size={170} pose="saludo" bump={ANIMALS.findIndex((a) => a.id === animal) + 1} float />
        </div>
        <div className="grid grid-cols-4 gap-2.5" role="radiogroup" aria-label="Animales">
          {ANIMALS.map((a) => {
            const on = a.id === animal
            return (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setAnimal(a.id)
                  if (petName === 'Cúa' || ANIMALS.some((x) => x.name === petName)) setPetName(a.id === 'capibara' ? 'Cúa' : a.name)
                }}
                className={`btn-3d flex flex-col items-center gap-1 rounded-2xl p-2 ${on ? 'bg-coin-soft shadow-[0_4px_0_#C98F12] ring-2 ring-coin-dark' : 'bg-white shadow-[0_4px_0_#EADBC2]'}`}
              >
                <MascotSlot animal={a.id} size={54} showLabel={false} />
                <span className="text-xs font-extrabold text-ink">{a.name}</span>
              </button>
            )
          })}
        </div>
        <Field label={`¿Cómo se llama tu ${pickedName.toLowerCase()}?`}>
          <input className={inputCls} value={petName} onChange={(e) => setPetName(e.target.value.slice(0, 14))} />
        </Field>
        <div className="mt-auto">
          <Button3D
            className="w-full"
            icon={Sparkles}
            disabled={petName.trim().length < 2}
            onClick={() => {
              d({ type: 'setCharacter', id: kid.id, animal, petName: petName.trim() })
              if (fromOnboarding) d({ type: 'reset', screen: 'placement' })
              else d({ type: 'back' })
            }}
          >
            {fromOnboarding ? '¡Listo!' : 'Guardar'}
          </Button3D>
        </div>
      </div>
    </div>
  )
}

/* Pequeño bloque reutilizable: el personaje habla */
export function MascotSays({ text, animal, name, size = 84 }: { text: string; animal: AnimalId; name: string; size?: number }) {
  return (
    <div className="flex items-end gap-3">
      <MascotSlot animal={animal} name={name} size={size} showLabel={false} />
      <div className="flex-1 pb-2">
        <SpeechBubble>{text}</SpeechBubble>
      </div>
    </div>
  )
}

export { Coin121 }
