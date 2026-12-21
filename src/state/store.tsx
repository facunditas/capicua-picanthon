import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from 'react'
import {
  REWARDS,
  type ItemId,
  type Reward,
  LEVELS_PER_UNIT,
  UNITS,
  initialAdult,
  initialFund,
  initialInvites,
  initialKids,
  initialMovements,
  initialPrizeCatalog,
  initialRules,
  initialSettings,
  type AccessoryId,
  type Adult,
  type AnimalId,
  type Goal,
  type Invite,
  type Kid,
  type Movement,
  type Rules,
  type RedeemableReward,
  type Settings,
  type SubjectId,
} from '../data/demo'

// Las dos apps comparten los datos de la familia, pero cada una tiene su propia navegación
export type AppKind = 'chicos' | 'familia'

export type Screen =
  // App Chicos: vincular el celu, elegir perfil y personaje, nivelación
  | 'kidWelcome' | 'kidLink' | 'kidPicker' | 'pickCharacter' | 'placement' | 'placementResult'
  // App Familia: entrar y crear la familia
  | 'welcome' | 'signupAdult' | 'signupKids' | 'adultLink'
  // Chico
  | 'kidHome' | 'kidGames' | 'kidPlay' | 'kidResult' | 'kidCharacter' | 'kidPiggy'
  // Adulto
  | 'adultPanel' | 'adultBalances' | 'adultGoals' | 'adultMore' | 'adultFamily' | 'adultRules' | 'adultReport' | 'adultSettings' | 'adultKid'

export interface LastResult {
  subject: SubjectId
  correct: number
  total: number
  earned: number
  bonus: number
  pending: boolean
  capped: boolean
  newReward: Reward | null
  levelUp: boolean
}

// Cada respuesta equivocada queda anotada para el informe del adulto
export interface MistakeRec {
  id: string
  kidId: string
  subject: SubjectId
  prompt: string
  given: string
  correct: string
  explain: string
  date: string
}

export interface OpenAnswerRec {
  id: string
  kidId: string
  subject: SubjectId
  prompt: string
  text: string
  date: string
  read: boolean
  reply?: string
}

export interface State {
  app: AppKind
  screen: Screen
  history: Screen[]
  linked: boolean // el celu del chico ya está vinculado a la familia
  adult: Adult
  kids: Kid[]
  activeKidId: string
  viewKidId: string // hijo que el adulto está mirando
  movements: Movement[]
  rules: Rules
  settings: Settings
  fund: number
  invites: Invite[]
  hideBalance: boolean
  playSubject: SubjectId
  lastResult: LastResult | null
  toast: string | null
  soundOn: boolean
  chestOpened: Record<string, boolean>
  answers: OpenAnswerRec[]
  mistakes: MistakeRec[]
  prizeCatalog: RedeemableReward[]
  familyCode: string
}

// Lo que se comparte entre las dos apps (se guarda en el navegador)
const SHARED = ['adult', 'kids', 'movements', 'rules', 'settings', 'fund', 'invites', 'answers', 'mistakes', 'familyCode', 'chestOpened', 'prizeCatalog'] as const
type Shared = Pick<State, (typeof SHARED)[number]>
const SHARED_KEY = 'capicua-familia-v4-capicoins'
const DEVICE_KEY = (app: AppKind) => `capicua-dispositivo-${app}-v3`

const demoMistakes: MistakeRec[] = [
  { id: 'e1', kidId: 'k1', subject: 'mat', prompt: '¿Cuánto es 52 − 17?', given: '45', correct: '35', explain: 'Si las unidades no alcanzan, pedí prestado una decena: 12 − 7 = 5 y 4 − 1 = 3. Da 35.', date: '2026-12-18T18:35:00' },
  { id: 'e2', kidId: 'k1', subject: 'ing', prompt: '"Grandfather" es…', given: 'Papá', correct: 'Abuelo', explain: '"Grand" + "father": el abuelo.', date: '2026-12-17T19:02:00' },
  { id: 'e3', kidId: 'k1', subject: 'mat', prompt: '¿Cuánto es 63 − 28?', given: '45', correct: '35', explain: 'Pedí prestado una decena: 13 − 8 = 5 y 5 − 2 = 3. Da 35.', date: '2026-12-16T18:10:00' },
  { id: 'e5', kidId: 'k1', subject: 'mat', prompt: '¿Cuánto es 81 − 46?', given: '45', correct: '35', explain: '1 no alcanza para sacar 6: pedí prestada una decena. 11 − 6 = 5, y en las decenas 7 − 4 = 3. Da 35.', date: '2026-12-15T18:20:00' },
  { id: 'e6', kidId: 'k2', subject: 'len', prompt: '¿Cuál está bien escrita?', given: 'Jirafa con G', correct: 'jirafa', explain: 'Jirafa se escribe con J.', date: '2026-12-17T17:40:00' },
  { id: 'e4', kidId: 'k2', subject: 'len', prompt: 'Completá la palabra (b o v): La ___ da leche.', given: 'baca', correct: 'vaca', explain: 'El animal se escribe con V: vaca.', date: '2026-12-18T17:05:00' },
]

const demoAnswers: OpenAnswerRec[] = [
  {
    id: 'ans1',
    kidId: initialKids[0].id,
    subject: 'cie',
    prompt: '¿Qué pasaría si no hubiera árboles?',
    text: 'No habria sombra en la plaza y los pajaros no tendrian donde vivir. Tambien hay menos aire limpio.',
    date: new Date(Date.now() - 26 * 3600e3).toISOString(),
    read: false,
  },
]

const baseState: State = {
  app: 'familia',
  screen: 'welcome',
  history: [],
  linked: false,
  adult: initialAdult,
  kids: initialKids,
  activeKidId: initialKids[0].id,
  viewKidId: initialKids[0].id,
  movements: initialMovements,
  rules: initialRules,
  settings: initialSettings,
  fund: initialFund,
  invites: initialInvites,
  hideBalance: false,
  playSubject: 'mat',
  lastResult: null,
  toast: null,
  soundOn: true,
  chestOpened: {},
  answers: demoAnswers,
  mistakes: demoMistakes,
  prizeCatalog: initialPrizeCatalog,
  familyCode: '121',
}

function loadState({ app, instantDemo }: { app: AppKind; instantDemo: boolean }): State {
  let shared: Partial<Shared> = {}
  let device: { linked?: boolean; activeKidId?: string; soundOn?: boolean } = {}
  let hasSavedDevice = false
  try {
    shared = JSON.parse(localStorage.getItem(SHARED_KEY) || '{}')
    const rawDev = localStorage.getItem(DEVICE_KEY(app))
    if (rawDev) {
      hasSavedDevice = true
      device = JSON.parse(rawDev)
    }
  } catch {
    /* datos viejos o rotos: arrancamos de cero */
  }
  const st: State = { ...baseState, ...shared, app }
  if (app === 'chicos') {
    const defaultLinked = instantDemo && !hasSavedDevice
    st.linked = defaultLinked ? true : !!device.linked && st.kids.some((k) => k.id === device.activeKidId)
    st.activeKidId = st.linked ? (device.activeKidId && st.kids.some((k) => k.id === device.activeKidId) ? device.activeKidId : st.kids[0]?.id ?? '') : st.kids[0]?.id ?? ''
    st.soundOn = device.soundOn ?? true
    const kid = st.kids.find((k) => k.id === st.activeKidId)
    st.screen = !st.linked ? 'kidWelcome' : !kid?.placementDone ? 'placement' : 'kidHome'
  } else if (instantDemo) {
    st.screen = 'adultPanel'
  }
  return st
}

type Action =
  | { type: 'go'; screen: Screen; replace?: boolean }
  | { type: 'back' }
  | { type: 'reset'; screen: Screen }
  | { type: 'sync'; shared: Partial<Shared> }
  | { type: 'link'; kidId: string }
  | { type: 'unlink' }
  | { type: 'submitAnswer'; kidId: string; subject: SubjectId; prompt: string; text: string }
  | { type: 'readAnswer'; id: string; reply?: string }
  | { type: 'logMistake'; rec: Omit<MistakeRec, 'id' | 'date'> }
  | { type: 'setBoost'; id: string; subject: SubjectId; amount: number }
  | { type: 'setActiveKid'; id: string }
  | { type: 'setViewKid'; id: string }
  | { type: 'toggleHide' }
  | { type: 'startFamily'; adultName: string; pin: string }
  | { type: 'addKid'; name: string; age: number; grade: string }
  | { type: 'removeKid'; id: string }
  | { type: 'updateKid'; id: string; patch: Partial<Kid> }
  | { type: 'setCharacter'; id: string; animal: AnimalId; petName: string }
  | { type: 'finishPlacement'; id: string; levels: Record<SubjectId, number>; reinforce: string }
  | { type: 'play'; subject: SubjectId }
  | { type: 'completeGame'; subject: SubjectId; correct: number; total: number }
  | { type: 'wear'; look?: AccessoryId | null; item?: ItemId | null }
  | { type: 'fundMove'; kind: 'carga' | 'retiro'; amount: number; kidId: string | null; label: string }
  | { type: 'approve'; movementId: string }
  | { type: 'setGoal'; kidId: string; goal: Goal }
  | { type: 'setPrizeCatalog'; rewards: RedeemableReward[] }
  | { type: 'redeemReward'; rewardId: string }
  | { type: 'setRules'; rules: Rules }
  | { type: 'setSettings'; settings: Settings }
  | { type: 'setPin'; pin: string }
  | { type: 'invite'; invite: Invite }
  | { type: 'removeInvite'; id: string }
  | { type: 'toast'; text: string | null }
  | { type: 'toggleSound' }
  | { type: 'openChest'; kidId: string }

const uid = () => Math.random().toString(36).slice(2, 9)

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'go':
      if (a.screen === s.screen) return s
      return { ...s, screen: a.screen, history: a.replace ? s.history : [...s.history, s.screen].slice(-30) }
    case 'back': {
      const h = [...s.history]
      const prev = h.pop()
      return prev ? { ...s, screen: prev, history: h } : s
    }
    case 'reset':
      return { ...s, screen: a.screen, history: [] }
    case 'sync': {
      const next = { ...s, ...a.shared }
      if (!next.kids.some((k) => k.id === next.activeKidId)) next.activeKidId = next.kids[0]?.id ?? ''
      if (!next.kids.some((k) => k.id === next.viewKidId)) next.viewKidId = next.kids[0]?.id ?? ''
      if (s.app === 'chicos' && s.linked && !next.kids.some((k) => k.id === s.activeKidId))
        return { ...next, linked: false, screen: 'kidWelcome', history: [] }
      return next
    }
    case 'link': {
      const kid = s.kids.find((k) => k.id === a.kidId)
      return { ...s, linked: true, activeKidId: a.kidId, screen: kid?.placementDone ? 'kidHome' : 'pickCharacter', history: [] }
    }
    case 'unlink':
      return { ...s, linked: false, screen: 'kidWelcome', history: [] }
    case 'submitAnswer':
      return {
        ...s,
        answers: [{ id: uid(), kidId: a.kidId, subject: a.subject, prompt: a.prompt, text: a.text, date: new Date().toISOString(), read: false }, ...s.answers],
      }
    case 'setBoost':
      return { ...s, kids: s.kids.map((k) => (k.id === a.id ? { ...k, boost: { ...k.boost, [a.subject]: a.amount } } : k)) }
    case 'logMistake':
      return { ...s, mistakes: [{ ...a.rec, id: uid(), date: new Date().toISOString() }, ...s.mistakes].slice(0, 200) }
    case 'readAnswer':
      return { ...s, answers: s.answers.map((x) => (x.id === a.id ? { ...x, read: true, reply: a.reply ?? x.reply } : x)) }
    case 'setActiveKid':
      return { ...s, activeKidId: a.id }
    case 'setViewKid':
      return { ...s, viewKidId: a.id }
    case 'toggleHide':
      return { ...s, hideBalance: !s.hideBalance }
    case 'startFamily':
      // Demo del alta: arranca una familia nueva desde cero
      return {
        ...s,
        adult: { name: a.adultName, pin: a.pin, role: 'admin' },
        kids: [],
        movements: [],
        fund: 0,
        invites: [],
        answers: [],
        mistakes: [],
        familyCode: String(Math.floor(100 + Math.random() * 900)),
      }
    case 'addKid': {
      const kid: Kid = {
        id: uid(),
        name: a.name,
        age: a.age,
        grade: a.grade,
        animal: 'capibara',
        petName: 'Cúa',
        balance: 0,
        goal: { name: 'Elegí una meta con tu familia', amount: 0, icon: 'regalo', done: false },
        streak: 0,
        bestStreak: 0,
        gamesTotal: 0,
        gamesWeek: 0,
        weekEarned: 0,
        placementDone: false,
        levels: { mat: 1, ing: 1, len: 1, cie: 1 },
        reinforce: '',
        currentSubject: 'mat',
        progress: { mat: { unit: 0, level: 0 }, ing: { unit: 0, level: 0 }, len: { unit: 0, level: 0 }, cie: { unit: 0, level: 0 } },
        equipped: [],
        item: null,
        played: { mat: 0, ing: 0, len: 0, cie: 0 },
        boost: {},
      }
      return { ...s, kids: [...s.kids, kid], activeKidId: s.kids.length ? s.activeKidId : kid.id, viewKidId: s.kids.length ? s.viewKidId : kid.id }
    }
    case 'removeKid': {
      const kids = s.kids.filter((k) => k.id !== a.id)
      return { ...s, kids, activeKidId: kids[0]?.id ?? '', viewKidId: kids[0]?.id ?? '' }
    }
    case 'updateKid':
      return { ...s, kids: s.kids.map((k) => (k.id === a.id ? { ...k, ...a.patch } : k)) }
    case 'setCharacter':
      return { ...s, kids: s.kids.map((k) => (k.id === a.id ? { ...k, animal: a.animal, petName: a.petName } : k)) }
    case 'finishPlacement':
      return {
        ...s,
        kids: s.kids.map((k) => {
          if (k.id !== a.id) return k
          // El nivel de arranque define en qué unidad empieza cada materia
          const progress = { ...k.progress }
          ;(Object.keys(a.levels) as SubjectId[]).forEach((sub) => {
            progress[sub] = { unit: Math.max(0, a.levels[sub] - 1), level: 0 }
          })
          return { ...k, placementDone: true, levels: a.levels, reinforce: a.reinforce, progress }
        }),
      }
    case 'play':
      return { ...s, playSubject: a.subject, screen: 'kidPlay', history: [...s.history, s.screen] }
    case 'completeGame': {
      const kid = s.kids.find((k) => k.id === s.activeKidId)
      if (!kid) return s
      const difficulty = Math.min(5, Math.max(1, kid.progress[a.subject].level + 1))
      const base = s.rules.gamePayouts[difficulty - 1] + (kid.boost[a.subject] ?? 0)
      const room = Math.max(0, s.rules.weeklyCap - kid.weekEarned)
      const earned = Math.min(base, room)
      const capped = earned < base
      const gamesTotal = kid.gamesTotal + 1
      const newReward = REWARDS.find((x) => x.games === gamesTotal) ?? null
      // Avanza el camino de la materia
      const p = kid.progress[a.subject]
      let { unit, level } = p
      level += 1
      let levelUp = false
      if (level >= LEVELS_PER_UNIT) {
        level = 0
        unit = Math.min(unit + 1, UNITS[a.subject].length - 1)
        levelUp = true
      }
      const bonus = levelUp ? s.rules.levelBonus : 0
      const pending = !s.rules.autoCredit
      const credited = pending ? 0 : earned + bonus
      const now = new Date().toISOString()
      const movs: Movement[] = []
      if (earned > 0)
        movs.push({ id: uid(), kidId: kid.id, type: 'premio', amount: earned, date: now, label: `${UNITS[a.subject][p.unit]} · dificultad ${difficulty}`, pending })
      if (bonus > 0) movs.push({ id: uid(), kidId: kid.id, type: 'bonus', amount: bonus, date: now, label: 'Bonus por subir de nivel', pending })
      const levels = levelUp ? { ...kid.levels, [a.subject]: Math.min(5, kid.levels[a.subject] + 1) } : kid.levels
      const updated: Kid = {
        ...kid,
        balance: kid.balance + credited,
        gamesTotal,
        gamesWeek: kid.gamesWeek + 1,
        weekEarned: kid.weekEarned + earned,
        progress: { ...kid.progress, [a.subject]: { unit, level } },
        played: { ...kid.played, [a.subject]: kid.played[a.subject] + 1 },
        currentSubject: a.subject,
        levels,
      }
      return {
        ...s,
        kids: s.kids.map((k) => (k.id === kid.id ? updated : k)),
        movements: [...movs, ...s.movements],
        fund: s.fund - credited,
        lastResult: { subject: a.subject, correct: a.correct, total: a.total, earned, bonus, pending, capped, newReward, levelUp },
        screen: 'kidResult',
        history: s.history.filter((x) => x !== 'kidPlay'),
      }
    }
    case 'wear':
      return {
        ...s,
        kids: s.kids.map((k) =>
          k.id === s.activeKidId
            ? { ...k, ...(a.look !== undefined ? { equipped: a.look ? [a.look] : [] } : {}), ...(a.item !== undefined ? { item: a.item } : {}) }
            : k,
        ),
      }
    case 'fundMove': {
      const mov: Movement = { id: uid(), kidId: a.kidId, type: a.kind, amount: a.amount, date: new Date().toISOString(), label: a.label }
      if (a.kind === 'carga') return { ...s, fund: s.fund + a.amount, movements: [mov, ...s.movements] }
      // Retiro: sale del ahorro de un hijo o del fondo
      if (a.kidId)
        return {
          ...s,
          kids: s.kids.map((k) => (k.id === a.kidId ? { ...k, balance: Math.max(0, k.balance - a.amount) } : k)),
          movements: [mov, ...s.movements],
        }
      return { ...s, fund: Math.max(0, s.fund - a.amount), movements: [mov, ...s.movements] }
    }
    case 'approve': {
      const m = s.movements.find((x) => x.id === a.movementId)
      if (!m || !m.pending || !m.kidId) return s
      return {
        ...s,
        movements: s.movements.map((x) => (x.id === m.id ? { ...x, pending: false } : x)),
        kids: s.kids.map((k) => (k.id === m.kidId ? { ...k, balance: k.balance + m.amount } : k)),
        fund: s.fund - m.amount,
      }
    }
    case 'setGoal':
      return { ...s, kids: s.kids.map((k) => (k.id === a.kidId ? { ...k, goal: a.goal } : k)) }
    case 'setPrizeCatalog':
      return { ...s, prizeCatalog: a.rewards }
    case 'redeemReward': {
      const kid = s.kids.find((k) => k.id === s.activeKidId)
      const reward = s.prizeCatalog.find((x) => x.id === a.rewardId)
      if (!kid || !reward || kid.balance < reward.cost) return s
      const now = new Date().toISOString()
      const movement: Movement = { id: uid(), kidId: kid.id, type: 'canje', amount: reward.cost, date: now, label: reward.name }
      return {
        ...s,
        kids: s.kids.map((k) => (k.id === kid.id ? { ...k, balance: k.balance - reward.cost } : k)),
        movements: [movement, ...s.movements],
        toast: `¡Canjeaste ${reward.name}! Avisale a tu familia para recibirlo.`,
      }
    }
    case 'setRules':
      return { ...s, rules: a.rules }
    case 'setSettings':
      return { ...s, settings: a.settings }
    case 'setPin':
      return { ...s, adult: { ...s.adult, pin: a.pin } }
    case 'invite':
      return { ...s, invites: [...s.invites, a.invite] }
    case 'removeInvite':
      return { ...s, invites: s.invites.filter((i) => i.id !== a.id) }
    case 'toast':
      return { ...s, toast: a.text }
    case 'toggleSound':
      return { ...s, soundOn: !s.soundOn }
    case 'openChest':
      return { ...s, chestOpened: { ...s.chestOpened, [a.kidId]: true } }
  }
}

const Ctx = createContext<{ s: State; d: React.Dispatch<Action> } | null>(null)

const pickShared = (s: State): Shared => Object.fromEntries(SHARED.map((k) => [k, s[k]])) as Shared

export function StoreProvider({
  app,
  instantDemo = true,
  children,
}: {
  app: AppKind
  instantDemo?: boolean
  children: ReactNode
}) {
  const [s, d] = useReducer(reducer, { app, instantDemo }, loadState)
  const lastWritten = useRef('')

  // Guarda los datos de la familia; la otra app (otra pestaña o el otro celu de la demo) los recibe al toque
  useEffect(() => {
    const json = JSON.stringify(pickShared(s))
    if (json !== lastWritten.current) {
      lastWritten.current = json
      localStorage.setItem(SHARED_KEY, json)
    }
  }, [s])

  useEffect(() => {
    if (app === 'chicos') localStorage.setItem(DEVICE_KEY(app), JSON.stringify({ linked: s.linked, activeKidId: s.activeKidId, soundOn: s.soundOn }))
  }, [app, s.linked, s.activeKidId, s.soundOn])

  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== SHARED_KEY || !e.newValue || e.newValue === lastWritten.current) return
      try {
        lastWritten.current = e.newValue
        d({ type: 'sync', shared: JSON.parse(e.newValue) })
      } catch {
        /* ignorar */
      }
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [])

  return <Ctx.Provider value={{ s, d }}>{children}</Ctx.Provider>
}

// Para la demo: vuelve todo a los datos de ejemplo
export function resetDemo() {
  localStorage.removeItem(SHARED_KEY)
  localStorage.removeItem(DEVICE_KEY('chicos'))
  localStorage.removeItem(DEVICE_KEY('familia'))
}

// Permite arrancar explícitamente desde el onboarding (código 121 / PIN 1234)
export function resetToOnboarding() {
  localStorage.removeItem(SHARED_KEY)
  localStorage.setItem(DEVICE_KEY('chicos'), JSON.stringify({ linked: false, activeKidId: '', soundOn: true }))
  localStorage.removeItem(DEVICE_KEY('familia'))
}

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore fuera de StoreProvider')
  return c
}

export function useActiveKid() {
  const { s } = useStore()
  return s.kids.find((k) => k.id === s.activeKidId) ?? s.kids[0]
}

export const money = (n: number) => `${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(n)} capicoins`

export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

export const newId = uid
