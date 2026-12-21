import { SUBJECTS, SUBJECT_ORDER, UNITS, type Kid, type SubjectId } from './demo'
import { expectedDifficulty } from './questions'
import type { MistakeRec } from '../state/store'

/*
  Qué le cuesta más a cada chico.
  Junta tres señales por materia y se queda con la que más pesa:
  - errores recientes (cada uno suma 2)
  - nivel por debajo de lo esperado para su edad (cada nivel suma 3)
  - si la está evitando: jugó menos del 15 % de sus juegos en esa materia (suma 3)
  Con menos de 4 puntos no se marca nada: no hay una dificultad clara.
*/

export interface Struggle {
  subject: SubjectId
  score: number
  errors: number
  played: number
  totalPlayed: number
  avoided: boolean
  level: number
  expected: number
  severe: boolean
  unit: string
}

export function struggleOf(kid: Kid, mistakes: MistakeRec[]): Struggle | null {
  if (!kid.placementDone) return null
  const mine = mistakes.filter((m) => m.kidId === kid.id).slice(0, 40)
  const totalPlayed = SUBJECT_ORDER.reduce((n, s) => n + kid.played[s], 0)
  const expected = expectedDifficulty(kid.age)
  const all = SUBJECT_ORDER.map((subject): Struggle => {
    const errors = mine.filter((m) => m.subject === subject).length
    const played = kid.played[subject]
    const avoided = totalPlayed >= 6 && played / totalPlayed < 0.15
    const level = kid.levels[subject]
    const gap = Math.max(0, expected - level)
    const score = errors * 2 + gap * 3 + (avoided ? 3 : 0)
    return { subject, score, errors, played, totalPlayed, avoided, level, expected, severe: score >= 9, unit: UNITS[subject][kid.progress[subject].unit] }
  })
  const top = all.sort((a, b) => b.score - a.score)[0]
  return top.score >= 4 ? top : null
}

export function struggleReasons(st: Struggle): string[] {
  const name = SUBJECTS[st.subject].name.toLowerCase()
  const out: string[] = []
  if (st.errors > 0) out.push(`${st.errors} ${st.errors === 1 ? 'error' : 'errores'} en ${name} en los últimos juegos.`)
  if (st.avoided) out.push(`Juega poco ${name}: ${st.played} de sus ${st.totalPlayed} juegos.`)
  if (st.level < st.expected) out.push(`Está en nivel ${st.level}; para su edad se espera ${st.expected}.`)
  return out
}
