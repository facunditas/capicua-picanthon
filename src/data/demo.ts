// Datos de ejemplo del prototipo. Cambiá lo que quieras acá: no hay backend.

export type SubjectId = 'mat' | 'ing' | 'len' | 'cie'
export type AnimalId = 'capibara' | 'chanchita' | 'dinosaurio' | 'gallo' | 'yaguarete' | 'llama' | 'tatu' | 'gata'
// Looks: el personaje entero con otra ropa (un dibujo por animal). Se usa uno a la vez.
export type AccessoryId = 'anteojos' | 'remera' | 'gorra' | 'auriculares' | 'mochila' | 'zapatillas' | 'buzo' | 'capa' | 'monio' | 'birrete' | 'corona' | 'camiseta'
// Objetos: algo que el personaje lleva al lado. Se elige uno solo.
export type ItemId =
  | 'pelota' | 'libro' | 'patineta' | 'lupa' | 'raqueta' | 'ukelele' | 'paleta' | 'camara' | 'regadera'
  | 'maceta' | 'binoculares' | 'tambor' | 'brujula' | 'cantimplora' | 'linterna' | 'helado' | 'basquet' | 'trofeo'
export type MovementType = 'premio' | 'bonus' | 'carga' | 'retiro' | 'canje'

export interface RedeemableReward {
  id: string
  name: string
  cost: number
  image: string | null
}

export interface Goal {
  name: string
  amount: number
  icon: string // id de ícono (ver GOAL_ICONS)
  date?: string
  done: boolean
}

export interface Kid {
  id: string
  name: string
  age: number
  grade: string
  animal: AnimalId
  petName: string
  balance: number
  goal: Goal
  streak: number
  bestStreak: number
  gamesTotal: number
  gamesWeek: number
  weekEarned: number
  placementDone: boolean
  levels: Record<SubjectId, number> // 1 a 5
  reinforce: string
  currentSubject: SubjectId
  progress: Record<SubjectId, { unit: number; level: number }>
  equipped: AccessoryId[] // el look puesto (uno o ninguno)
  item: ItemId | null // el objeto elegido
  played: Record<SubjectId, number> // juegos terminados por materia
  boost: Partial<Record<SubjectId, number>> // premio extra que puso la familia, por materia
}

export interface Movement {
  id: string
  kidId: string | null
  type: MovementType
  amount: number
  date: string // ISO
  label: string
  pending?: boolean
}

export interface Rules {
  gamePayouts: [number, number, number, number, number]
  weeklyCap: number
  streakBonus: number
  levelBonus: number
  autoCredit: boolean
}

export interface Settings {
  notifications: boolean
  screenLimitMin: number
  brandAccessories: boolean
}

export interface Adult {
  name: string
  pin: string
  role: 'admin'
}

export interface Invite {
  id: string
  name: string
  contact: string
  permission: 'ver' | 'administrar'
  status: 'pendiente' | 'activo'
}

export const SUBJECTS: Record<SubjectId, { name: string; short: string; color: string; soft: string; pastel: string; deep: string }> = {
  mat: { name: 'Matemática', short: 'Mate', color: '#17654F', soft: '#D3F4E6', pastel: '#D3F4E6', deep: '#8EDBBE' },
  ing: { name: 'Inglés', short: 'Inglés', color: '#9C2B52', soft: '#FFDCE8', pastel: '#FFDCE8', deep: '#FFADC6' },
  len: { name: 'Lengua', short: 'Lengua', color: '#7A5300', soft: '#FFF2BF', pastel: '#FFF2BF', deep: '#FFD86B' },
  cie: { name: 'Ciencias', short: 'Ciencias', color: '#4A3F94', soft: '#E8DEFF', pastel: '#E8DEFF', deep: '#BBA5F2' },
}

export const SUBJECT_ORDER: SubjectId[] = ['mat', 'ing', 'len', 'cie']

export const UNITS: Record<SubjectId, string[]> = {
  mat: ['Sumas y restas', 'Restas que llevan', 'Tablas de multiplicar', 'Divisiones', 'Fracciones'],
  ing: ['Colores y números', 'Animales', 'Mi familia', 'Verbos de todos los días', 'Frases cortas'],
  len: ['Letras y sílabas', 'Palabras parecidas', 'Plurales', 'Ortografía: b y v', 'Comprensión lectora'],
  cie: ['Seres vivos', 'El cuerpo humano', 'El agua', 'Plantas', 'El sistema solar'],
}

export const LEVELS_PER_UNIT = 6
export const GAME_MINUTES = 20

export const LEVEL_NAMES = ['Inicial', 'Explorador', 'Aventurero', 'Experto', 'Maestro']

export const ANIMALS: { id: AnimalId; name: string; tint: string }[] = [
  { id: 'capibara', name: 'Capibara', tint: '#F6E3D1' },
  { id: 'chanchita', name: 'Chanchita', tint: '#FFE3DD' },
  { id: 'dinosaurio', name: 'Dinosaurio', tint: '#DCEFEC' },
  { id: 'gallo', name: 'Gallo', tint: '#FFF1C9' },
  { id: 'yaguarete', name: 'Yaguareté', tint: '#FCE8C8' },
  { id: 'llama', name: 'Llama', tint: '#EFE7DC' },
  { id: 'tatu', name: 'Tatú', tint: '#E6E2DA' },
  { id: 'gata', name: 'Gata', tint: '#E7E4F7' },
]

// Premios por juegos terminados: se alternan looks y objetos para que siempre haya uno cerca
export const ACCESSORIES: { id: AccessoryId; name: string; games: number }[] = [
  { id: 'gorra', name: 'Gorra', games: 2 },
  { id: 'remera', name: 'Remera', games: 6 },
  { id: 'anteojos', name: 'Anteojos de sol', games: 10 },
  { id: 'zapatillas', name: 'Zapatillas', games: 16 },
  { id: 'auriculares', name: 'Auriculares', games: 22 },
  { id: 'mochila', name: 'Mochila', games: 28 },
  { id: 'buzo', name: 'Buzo', games: 36 },
  { id: 'camiseta', name: 'Camiseta', games: 44 },
  { id: 'monio', name: 'Moño', games: 54 },
  { id: 'capa', name: 'Capa', games: 66 },
  { id: 'birrete', name: 'Birrete', games: 80 },
  { id: 'corona', name: 'Corona', games: 100 },
]

export const ITEMS: { id: ItemId; name: string; games: number }[] = [
  { id: 'pelota', name: 'Pelota', games: 4 },
  { id: 'libro', name: 'Libro', games: 8 },
  { id: 'patineta', name: 'Patineta', games: 13 },
  { id: 'lupa', name: 'Lupa', games: 19 },
  { id: 'raqueta', name: 'Raqueta', games: 25 },
  { id: 'ukelele', name: 'Ukelele', games: 32 },
  { id: 'paleta', name: 'Paleta de pintura', games: 40 },
  { id: 'camara', name: 'Cámara', games: 48 },
  { id: 'regadera', name: 'Regadera', games: 58 },
  { id: 'maceta', name: 'Maceta', games: 70 },
  { id: 'binoculares', name: 'Binoculares', games: 75 },
  { id: 'tambor', name: 'Tambor', games: 85 },
  { id: 'brujula', name: 'Brújula', games: 90 },
  { id: 'cantimplora', name: 'Cantimplora', games: 110 },
  { id: 'linterna', name: 'Linterna', games: 120 },
  { id: 'helado', name: 'Helado', games: 130 },
  { id: 'basquet', name: 'Pelota de básquet', games: 140 },
  { id: 'trofeo', name: 'Trofeo', games: 150 },
]

export type Reward = { kind: 'look'; id: AccessoryId; name: string; games: number } | { kind: 'item'; id: ItemId; name: string; games: number }
export const REWARDS: Reward[] = [
  ...ACCESSORIES.map((x) => ({ kind: 'look' as const, ...x })),
  ...ITEMS.map((x) => ({ kind: 'item' as const, ...x })),
].sort((a, b) => a.games - b.games)

// Datos curiosos para la sorpresa del día y cuando tocás a Cúa
export const FUN_FACTS = [
  'Los carpinchos son los roedores más grandes del mundo.',
  'Un carpincho puede aguantar la respiración unos 5 minutos bajo el agua.',
  'Los dientes de los carpinchos no paran de crecer en toda su vida.',
  'Los pulpos tienen tres corazones.',
  'Los colibríes pueden volar hacia atrás.',
  'Las jirafas duermen muy poquito: a veces menos de 2 horas por día.',
  'El yaguareté es el felino más grande de América.',
  'Los tatús se pueden hacer una bolita para protegerse (algunos, no todos).',
]

export const GOAL_ICONS = ['bici', 'juego', 'pelota', 'libro', 'viaje', 'regalo'] as const

export const DEMO_PIN = '1234'

export const initialAdult: Adult = { name: 'Laura', pin: DEMO_PIN, role: 'admin' }

export const initialKids: Kid[] = [
  {
    id: 'k1',
    name: 'Martina',
    age: 9,
    grade: '4.º grado',
    animal: 'capibara',
    petName: 'Cúa',
    balance: 295,
    goal: { name: 'Patineta', amount: 320, icon: 'bici', done: false },
    streak: 6,
    bestStreak: 9,
    gamesTotal: 23,
    gamesWeek: 9,
    weekEarned: 90,
    placementDone: true,
    levels: { mat: 3, ing: 2, len: 4, cie: 3 },
    reinforce: 'Restas que llevan',
    currentSubject: 'mat',
    progress: { mat: { unit: 1, level: 3 }, ing: { unit: 1, level: 1 }, len: { unit: 2, level: 4 }, cie: { unit: 1, level: 2 } },
    equipped: ['gorra'],
    item: 'libro',
    played: { mat: 3, ing: 6, len: 9, cie: 5 },
    boost: {},
  },
  {
    id: 'k2',
    name: 'Tomás',
    age: 7,
    grade: '2.º grado',
    animal: 'dinosaurio',
    petName: 'Rayo',
    balance: 96,
    goal: { name: 'Elegí una meta con tu familia', amount: 0, icon: 'regalo', done: false },
    streak: 2,
    bestStreak: 4,
    gamesTotal: 8,
    gamesWeek: 4,
    weekEarned: 32,
    placementDone: true,
    levels: { mat: 1, ing: 1, len: 2, cie: 2 },
    reinforce: 'Sumas hasta 20',
    currentSubject: 'ing',
    progress: { mat: { unit: 0, level: 4 }, ing: { unit: 0, level: 2 }, len: { unit: 0, level: 3 }, cie: { unit: 0, level: 1 } },
    equipped: ['remera'],
    item: 'pelota',
    played: { mat: 2, ing: 3, len: 1, cie: 2 },
    boost: {},
  },
]

export const initialMovements: Movement[] = [
  { id: 'm1', kidId: 'k1', type: 'premio', amount: 18, date: '2026-12-18T18:40:00', label: 'Restas que llevan · dificultad 4' },
  { id: 'm2', kidId: 'k1', type: 'bonus', amount: 10, date: '2026-12-18T18:41:00', label: 'Bonus por racha de 5 días' },
  { id: 'm3', kidId: 'k2', type: 'premio', amount: 12, date: '2026-12-18T17:10:00', label: 'Colores y números · dificultad 2' },
  { id: 'm4', kidId: 'k1', type: 'premio', amount: 18, date: '2026-12-17T19:05:00', label: 'Palabras parecidas · dificultad 4' },
  { id: 'm6', kidId: 'k2', type: 'premio', amount: 12, date: '2026-12-16T18:20:00', label: 'Letras y sílabas · dificultad 2' },
  { id: 'm7', kidId: 'k1', type: 'bonus', amount: 20, date: '2026-12-15T20:00:00', label: 'Bonus por subir de nivel en Lengua' },
  { id: 'm8', kidId: 'k1', type: 'premio', amount: 15, date: '2026-12-15T19:30:00', label: 'Seres vivos · dificultad 3' },
  { id: 'm9', kidId: 'k2', type: 'premio', amount: 12, date: '2026-12-14T11:00:00', label: 'Sumas y restas · dificultad 2' },
  { id: 'm10', kidId: 'k1', type: 'canje', amount: 45, date: '2026-12-10T12:00:00', label: 'Helado' },
  { id: 'm11', kidId: 'k1', type: 'premio', amount: 10, date: '2026-12-09T18:00:00', label: 'Animales · dificultad 1' },
]

export const initialRules: Rules = {
  gamePayouts: [10, 12, 15, 18, 20],
  weeklyCap: 250,
  streakBonus: 10,
  levelBonus: 20,
  autoCredit: true,
}

const DEMO_BASE = import.meta.env.BASE_URL

// Premios de ejemplo precargados para la demo (la familia puede editar, sumar o borrar con foto real).
export const initialPrizeCatalog: RedeemableReward[] = [
  { id: 'r-helado', name: 'Helado artesanal', cost: 45, image: `${DEMO_BASE}img/item-helado.webp` },
  { id: 'r-libro', name: 'Libro nuevo', cost: 140, image: `${DEMO_BASE}img/item-libro.webp` },
  { id: 'r-patineta', name: 'Patineta', cost: 320, image: `${DEMO_BASE}img/item-patineta.webp` },
]

export const initialSettings: Settings = { notifications: true, screenLimitMin: 45, brandAccessories: false }

export const initialFund = 2000

export const initialInvites: Invite[] = [
  { id: 'i1', name: 'Diego (papá)', contact: 'diego@ejemplo.com', permission: 'administrar', status: 'activo' },
]

// ---------- Informe pedagógico mensual (diciembre 2026) ----------

export interface MonthlyReport {
  month: string
  summary: string[]
  levels: { subject: SubjectId; start: number; now: number; series: number[] }[]
  mastered: string[]
  reinforce: string[]
  daysPlayed: number
  daysInMonth: number
  bestStreak: number
  avgMinutes: number
  timeSlots: { label: string; pct: number }[]
  accuracy: { subject: SubjectId; pct: number; trend: number }[]
  tips: string[]
  savedMonth: number
}

export const reports: Record<string, MonthlyReport> = {
  k1: {
    month: 'Diciembre 2026',
    summary: [
      'Martina jugó casi todos los días y subió de nivel en Lengua y Matemática.',
      'Ya domina las sumas largas; las restas que llevan todavía le cuestan.',
      'En inglés avanza más lento: conviene sumarle práctica oral.',
    ],
    levels: [
      { subject: 'mat', start: 2, now: 3, series: [2, 2.3, 2.6, 2.8, 3] },
      { subject: 'ing', start: 2, now: 2, series: [2, 2, 2.1, 2.1, 2.2] },
      { subject: 'len', start: 3, now: 4, series: [3, 3.3, 3.5, 3.8, 4] },
      { subject: 'cie', start: 3, now: 3, series: [3, 3, 3.1, 3.2, 3.3] },
    ],
    mastered: ['Sumas de tres cifras', 'Sílabas trabadas (bra, cla, tre)', 'Partes de una planta'],
    reinforce: ['Restas que llevan', 'Verbos en inglés', 'Tabla del 7'],
    daysPlayed: 15,
    daysInMonth: 18,
    bestStreak: 9,
    avgMinutes: 14,
    timeSlots: [
      { label: 'Mañana', pct: 10 },
      { label: 'Tarde', pct: 65 },
      { label: 'Noche', pct: 25 },
    ],
    accuracy: [
      { subject: 'mat', pct: 74, trend: 6 },
      { subject: 'ing', pct: 61, trend: 2 },
      { subject: 'len', pct: 86, trend: 8 },
      { subject: 'cie', pct: 79, trend: -1 },
    ],
    tips: [
      'En el súper, pedile que calcule el vuelto: es una resta que lleva de verdad.',
      'Pongan una canción en inglés y busquen juntos 3 verbos de la letra.',
      'Jueguen a "la tabla del 7" de memoria en el auto o en la fila.',
    ],
    savedMonth: 125,
  },
  k2: {
    month: 'Diciembre 2026',
    summary: [
      'Tomás arrancó hace poco y ya jugó 8 veces: buen comienzo.',
      'Le va muy bien leyendo sílabas; los números todavía le cuestan un poco.',
      'Juega mejor a la tarde: es buen momento para su ratito diario.',
    ],
    levels: [
      { subject: 'mat', start: 1, now: 1, series: [1, 1, 1.1, 1.2, 1.3] },
      { subject: 'ing', start: 1, now: 1, series: [1, 1, 1.2, 1.3, 1.4] },
      { subject: 'len', start: 1, now: 2, series: [1, 1.3, 1.6, 1.8, 2] },
      { subject: 'cie', start: 2, now: 2, series: [2, 2, 2, 2.1, 2.2] },
    ],
    mastered: ['Vocales y consonantes', 'Colores en inglés'],
    reinforce: ['Sumas hasta 20', 'Contar de 2 en 2'],
    daysPlayed: 7,
    daysInMonth: 18,
    bestStreak: 4,
    avgMinutes: 9,
    timeSlots: [
      { label: 'Mañana', pct: 20 },
      { label: 'Tarde', pct: 70 },
      { label: 'Noche', pct: 10 },
    ],
    accuracy: [
      { subject: 'mat', pct: 58, trend: 4 },
      { subject: 'ing', pct: 70, trend: 5 },
      { subject: 'len', pct: 81, trend: 9 },
      { subject: 'cie', pct: 66, trend: 0 },
    ],
    tips: [
      'Cuenten juntos escalones o autos rojos: contar de 2 en 2 se aprende caminando.',
      'Usen fideos o botones para armar sumas hasta 20 en la mesa.',
    ],
    savedMonth: 42,
  },
}
