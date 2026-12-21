import type { SubjectId } from './demo'

export interface Question {
  id: string
  subject: SubjectId
  difficulty: number // 1 a 5
  prompt: string
  options: string[]
  answer: number // índice de la correcta
  explain: string
}

type Bank = Record<number, Omit<Question, 'id' | 'subject' | 'difficulty'>[]>

const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

function shuffleWithAnswer(correct: string, wrong: string[]) {
  const opts = [correct, ...wrong.slice(0, 3)]
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[opts[i], opts[j]] = [opts[j], opts[i]]
  }
  return { options: opts, answer: opts.indexOf(correct) }
}

function numericWrong(n: number, spread: number) {
  const set = new Set<number>()
  while (set.size < 3) {
    const d = rnd(1, spread) * (Math.random() < 0.5 ? -1 : 1)
    const v = n + d
    if (v >= 0 && v !== n) set.add(v)
  }
  return [...set].map(String)
}

// Matemática: se genera al azar según la dificultad.
function mathQuestion(d: number): Omit<Question, 'id' | 'subject' | 'difficulty'> {
  if (d <= 1) {
    const a = rnd(1, 9), b = rnd(1, 10 - a)
    const { options, answer } = shuffleWithAnswer(String(a + b), numericWrong(a + b, 3))
    return { prompt: `¿Cuánto es ${a} + ${b}?`, options, answer, explain: `Contá ${a} y sumale ${b}: da ${a + b}.` }
  }
  if (d === 2) {
    const a = rnd(11, 40), b = rnd(2, 9)
    const sum = Math.random() < 0.5
    const r = sum ? a + b : a - b
    const { options, answer } = shuffleWithAnswer(String(r), numericWrong(r, 4))
    return {
      prompt: `¿Cuánto es ${a} ${sum ? '+' : '−'} ${b}?`,
      options,
      answer,
      explain: sum ? `${a} más ${b} es ${r}.` : `A ${a} le sacás ${b} y quedan ${r}.`,
    }
  }
  if (d === 3) {
    const a = rnd(31, 92), b = rnd(12, 29)
    const r = a - b
    const { options, answer } = shuffleWithAnswer(String(r), numericWrong(r, 10))
    return {
      prompt: `¿Cuánto es ${a} − ${b}?`,
      options,
      answer,
      explain:
        a % 10 >= b % 10
          ? `Primero las unidades: ${a % 10} − ${b % 10} = ${(a % 10) - (b % 10)}. Después las decenas: ${Math.floor(a / 10)} − ${Math.floor(b / 10)} = ${Math.floor(a / 10) - Math.floor(b / 10)}. Da ${r}.`
          : `${a % 10} no alcanza para sacar ${b % 10}: pedí prestada una decena. ${10 + (a % 10)} − ${b % 10} = ${10 + (a % 10) - (b % 10)}, y en las decenas ${Math.floor(a / 10) - 1} − ${Math.floor(b / 10)} = ${Math.floor(a / 10) - 1 - Math.floor(b / 10)}. Da ${r}.`,
    }
  }
  if (d === 4) {
    const a = rnd(3, 9), b = rnd(3, 9)
    const { options, answer } = shuffleWithAnswer(String(a * b), numericWrong(a * b, 8))
    return { prompt: `¿Cuánto es ${a} × ${b}?`, options, answer, explain: `${a} veces ${b} es ${a * b}. ¡Es la tabla del ${a}!` }
  }
  const b = rnd(2, 9), r = rnd(2, 9)
  const { options, answer } = shuffleWithAnswer(String(r), numericWrong(r, 3))
  return { prompt: `¿Cuánto es ${b * r} ÷ ${b}?`, options, answer, explain: `Pensá: ¿qué número por ${b} da ${b * r}? Es ${r}.` }
}

const ing: Bank = {
  1: [
    { prompt: '¿Cómo se dice "rojo" en inglés?', options: ['Red', 'Blue', 'Green', 'Black'], answer: 0, explain: '"Red" es rojo. Como una frutilla.' },
    { prompt: '¿Qué número es "three"?', options: ['2', '3', '8', '13'], answer: 1, explain: '"Three" es tres.' },
    { prompt: '"Yellow" es…', options: ['Violeta', 'Gris', 'Amarillo', 'Marrón'], answer: 2, explain: '"Yellow" es amarillo, como una moneda de Capicúa.' },
  ],
  2: [
    { prompt: '¿Cómo se dice "perro" en inglés?', options: ['Cat', 'Dog', 'Bird', 'Fish'], answer: 1, explain: '"Dog" es perro.' },
    { prompt: '"Bird" es…', options: ['Pájaro', 'Pez', 'Oso', 'Vaca'], answer: 0, explain: '"Bird" es pájaro.' },
    { prompt: '¿Cuál es "caballo"?', options: ['Horse', 'House', 'Mouse', 'Duck'], answer: 0, explain: '"Horse" es caballo. Ojo: "house" es casa.' },
  ],
  3: [
    { prompt: '"Mother" quiere decir…', options: ['Hermana', 'Abuela', 'Mamá', 'Tía'], answer: 2, explain: '"Mother" es mamá.' },
    { prompt: '¿Cómo se dice "hermano"?', options: ['Father', 'Brother', 'Uncle', 'Baby'], answer: 1, explain: '"Brother" es hermano.' },
    { prompt: '"Grandfather" es…', options: ['Abuelo', 'Papá', 'Primo', 'Bebé'], answer: 0, explain: '"Grand" + "father": el abuelo.' },
  ],
  4: [
    { prompt: '"I ___ breakfast." ¿Qué va?', options: ['eat', 'sleep', 'run', 'swim'], answer: 0, explain: '"I eat breakfast": yo desayuno.' },
    { prompt: '"Run" significa…', options: ['Comer', 'Correr', 'Leer', 'Dormir'], answer: 1, explain: '"Run" es correr.' },
    { prompt: '¿Qué verbo es "leer"?', options: ['Write', 'Read', 'Play', 'Sing'], answer: 1, explain: '"Read" es leer.' },
  ],
  5: [
    { prompt: '"She is happy" quiere decir…', options: ['Ella está feliz', 'Ella está cansada', 'Él está feliz', 'Ella tiene hambre'], answer: 0, explain: '"She" es ella y "happy" es feliz.' },
    { prompt: '¿Cuál está bien?', options: ['He are tall', 'He is tall', 'He am tall', 'He be tall'], answer: 1, explain: 'Con "he" (él) se usa "is".' },
    { prompt: '"We play soccer" es…', options: ['Miramos fútbol', 'Jugamos al fútbol', 'Ellos juegan', 'Juego solo'], answer: 1, explain: '"We" es nosotros y "play" es jugar.' },
  ],
}

const len: Bank = {
  1: [
    { prompt: '¿Con qué letra empieza "sol"?', options: ['S', 'L', 'O', 'C'], answer: 0, explain: '"Sol" empieza con S.' },
    { prompt: '¿Cuál es una vocal?', options: ['M', 'E', 'T', 'P'], answer: 1, explain: 'Las vocales son A, E, I, O, U.' },
    { prompt: '¿Cuántas sílabas tiene "casa"?', options: ['1', '2', '3', '4'], answer: 1, explain: 'Ca-sa: dos sílabas. ¡Aplaudí cada una!' },
  ],
  2: [
    { prompt: '¿Qué palabra significa lo mismo que "contento"?', options: ['Triste', 'Feliz', 'Enojado', 'Cansado'], answer: 1, explain: '"Contento" y "feliz" son sinónimos.' },
    { prompt: 'Lo contrario de "alto" es…', options: ['Grande', 'Bajo', 'Largo', 'Ancho'], answer: 1, explain: 'Alto y bajo son opuestos.' },
    { prompt: '¿Cuántas sílabas tiene "mariposa"?', options: ['2', '3', '4', '5'], answer: 2, explain: 'Ma-ri-po-sa: cuatro sílabas.' },
  ],
  3: [
    { prompt: 'El plural de "lápiz" es…', options: ['Lápizs', 'Lápices', 'Lápizes', 'Lápiz'], answer: 1, explain: 'Cuando termina en Z, cambia a C y suma "es": lápices.' },
    { prompt: 'El plural de "flor" es…', options: ['Flors', 'Flores', 'Floris', 'Flor'], answer: 1, explain: 'Si termina en consonante, se agrega "es".' },
    { prompt: '¿Cuál está en plural?', options: ['Perro', 'Mesa', 'Árboles', 'Luz'], answer: 2, explain: '"Árboles" habla de más de uno.' },
  ],
  4: [
    { prompt: '¿Cuál está bien escrita?', options: ['Vaca', 'Baca', 'Vacca', 'Bacca'], answer: 0, explain: 'El animal se escribe con V: vaca.' },
    { prompt: 'Completá: "Mi ___ es azul" (bicicleta)', options: ['vici', 'bici', 'biçi', 'vicci'], answer: 1, explain: 'Bicicleta va con B.' },
    { prompt: '¿Cuál está bien escrita?', options: ['Iva', 'Iba', 'Hiba', 'Ivva'], answer: 1, explain: 'Los verbos terminados en "-aba" van con B: iba.' },
  ],
  5: [
    { prompt: '"Juan se puso el abrigo porque hacía frío." ¿Por qué se abrigó?', options: ['Llovía', 'Hacía frío', 'Tenía sueño', 'Iba a la escuela'], answer: 1, explain: 'La pista está después de "porque".' },
    { prompt: '"La gata durmió toda la tarde al sol." ¿Dónde durmió?', options: ['En la cama', 'Al sol', 'En la cocina', 'Afuera de noche'], answer: 1, explain: 'El texto dice "al sol".' },
    { prompt: '¿Cuál es el sujeto de "Los chicos juegan"?', options: ['Juegan', 'Los chicos', 'Los', 'Ninguno'], answer: 1, explain: 'El sujeto es quién hace la acción: los chicos.' },
  ],
}

const cie: Bank = {
  1: [
    { prompt: '¿Cuál es un ser vivo?', options: ['Una piedra', 'Un árbol', 'Una silla', 'Una nube'], answer: 1, explain: 'El árbol nace, crece y necesita agua: está vivo.' },
    { prompt: '¿Qué necesitan las plantas para vivir?', options: ['Agua y sol', 'Chocolate', 'Plástico', 'Nada'], answer: 0, explain: 'Las plantas necesitan agua, luz y aire.' },
    { prompt: '¿Qué animal vive en el agua?', options: ['Gallo', 'Pez', 'Llama', 'Gato'], answer: 1, explain: 'Los peces respiran bajo el agua.' },
  ],
  2: [
    { prompt: '¿Qué órgano bombea la sangre?', options: ['El corazón', 'El estómago', 'Los pulmones', 'El cerebro'], answer: 0, explain: 'El corazón es una bomba que nunca para.' },
    { prompt: '¿Con qué respiramos?', options: ['Con el hígado', 'Con los pulmones', 'Con los huesos', 'Con el corazón'], answer: 1, explain: 'El aire entra a los pulmones.' },
    { prompt: '¿Cuántos sentidos tenemos?', options: ['3', '4', '5', '10'], answer: 2, explain: 'Vista, oído, olfato, gusto y tacto: cinco.' },
  ],
  3: [
    { prompt: 'Si congelás agua, se vuelve…', options: ['Vapor', 'Hielo', 'Arena', 'Aire'], answer: 1, explain: 'Con mucho frío, el agua se vuelve sólida: hielo.' },
    { prompt: 'Cuando el agua hierve, sale…', options: ['Vapor', 'Hielo', 'Humo negro', 'Nada'], answer: 0, explain: 'Con calor, el agua se vuelve gas: vapor.' },
    { prompt: '¿De dónde viene la lluvia?', options: ['De las nubes', 'Del suelo', 'De la luna', 'De los árboles'], answer: 0, explain: 'Las nubes son agua que vuelve a caer.' },
  ],
  4: [
    { prompt: '¿Qué parte de la planta toma agua del suelo?', options: ['La flor', 'La raíz', 'La hoja', 'El fruto'], answer: 1, explain: 'La raíz chupa el agua como un sorbete.' },
    { prompt: '¿Qué hacen las hojas con la luz del sol?', options: ['Fabrican alimento', 'Duermen', 'Se caen', 'Nada'], answer: 0, explain: 'Con la luz, la planta fabrica su alimento.' },
    { prompt: '¿De dónde sale una planta nueva?', options: ['De una semilla', 'De una piedra', 'Del agua sola', 'De una hoja seca'], answer: 0, explain: 'Las semillas guardan una planta chiquita.' },
  ],
  5: [
    { prompt: '¿Cuál es el planeta donde vivimos?', options: ['Marte', 'La Tierra', 'Júpiter', 'Venus'], answer: 1, explain: 'Vivimos en la Tierra, el tercer planeta.' },
    { prompt: '¿Qué es el Sol?', options: ['Un planeta', 'Una estrella', 'Una luna', 'Un cometa'], answer: 1, explain: 'El Sol es una estrella, ¡la más cercana!' },
    { prompt: '¿Qué planeta es el más grande?', options: ['Júpiter', 'Mercurio', 'La Tierra', 'Marte'], answer: 0, explain: 'Júpiter es gigante: entran más de mil Tierras.' },
  ],
}

const BANKS: Record<Exclude<SubjectId, 'mat'>, Bank> = { ing, len, cie }

let counter = 0

export function makeQuestion(subject: SubjectId, difficulty: number, avoid: string[] = []): Question {
  const d = Math.max(1, Math.min(5, Math.round(difficulty)))
  counter++
  if (subject === 'mat') {
    return { id: `q${counter}`, subject, difficulty: d, ...mathQuestion(d) }
  }
  // Si ya se usaron todas las del nivel, busca en los niveles vecinos antes de repetir
  const pool = BANKS[subject][d]
  const near = [d, d - 1, d + 1, d - 2, d + 2].filter((x) => x >= 1 && x <= 5)
  const fresh = near.map((x) => BANKS[subject][x].filter((q) => !avoid.includes(q.prompt))).find((l) => l.length) ?? []
  const pick = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))]
  // Mezclamos las opciones para que no quede siempre en el mismo lugar
  const { options, answer } = shuffleWithAnswer(pick.options[pick.answer], pick.options.filter((_, i) => i !== pick.answer))
  return { id: `q${counter}`, subject, difficulty: d, prompt: pick.prompt, options, answer, explain: pick.explain }
}

export function expectedDifficulty(age: number) {
  if (age <= 7) return 1
  if (age === 8) return 2
  if (age <= 10) return 3
  return 4
}
