// Actividades variadas para las partidas: no todo es multiple choice.
import type { SubjectId } from './demo'
import { makeQuestion, type Question } from './questions'

interface Base {
  id: string
  subject: SubjectId
  prompt: string
  explain: string
}

export type Activity =
  | (Question & { kind: 'choice' })
  | (Base & { kind: 'truefalse'; answer: boolean })
  | (Base & { kind: 'fill'; before: string; after: string; accept: string[]; numeric?: boolean })
  | (Base & { kind: 'order'; words: string[]; joiner?: string })
  | (Base & { kind: 'reading'; title: string; passage: string; options: string[]; answer: number })
  | (Base & { kind: 'open'; keywords: string[]; minChars: number; model?: string })

export type Kind = Activity['kind']

export const KIND_LABEL: Record<Kind, string> = {
  choice: 'Elegí la respuesta',
  truefalse: '¿Verdadero o falso?',
  fill: 'Completá',
  order: 'Ordená',
  reading: 'Leé y respondé',
  open: 'Escribí tu respuesta',
}

export const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim()

let n = 0
const id = () => `a${++n}`
const pick = <T,>(arr: T[], avoid: string[] = [], key: (x: T) => string = (x) => JSON.stringify(x)) => {
  const fresh = arr.filter((x) => !avoid.includes(key(x)))
  const pool = fresh.length ? fresh : arr
  return pool[Math.floor(Math.random() * pool.length)]
}
const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a

/* ---------- Bancos de contenido ---------- */

type Reading = { title: string; passage: string; qs: { prompt: string; options: string[]; answer: number; explain: string }[] }
type TF = { prompt: string; answer: boolean; explain: string }
type Fill = { prompt: string; before: string; after: string; accept: string[]; explain: string }
type Order = { prompt: string; words: string[]; joiner?: string; explain: string }
type Open = { prompt: string; keywords: string[]; minChars: number; model?: string; explain: string }

const READING: Record<SubjectId, Reading[]> = {
  len: [
    {
      title: 'Cúa y la lluvia',
      passage:
        'Cúa vivía cerca de un arroyo. Un día empezó a llover muy fuerte y el agua subió. Cúa no se asustó: los carpinchos nadan muy bien. Nadó hasta la otra orilla y ayudó a un pato chiquito a cruzar.',
      qs: [
        { prompt: '¿Por qué Cúa no se asustó?', options: ['Porque nada muy bien', 'Porque estaba durmiendo', 'Porque no llovía', 'Porque tenía paraguas'], answer: 0, explain: 'El texto dice: "los carpinchos nadan muy bien".' },
        { prompt: '¿A quién ayudó Cúa?', options: ['A un pez', 'A un pato chiquito', 'A su mamá', 'A un perro'], answer: 1, explain: 'Al final dice que ayudó a un pato chiquito a cruzar.' },
        { prompt: '¿Qué pasó con el agua cuando llovió fuerte?', options: ['Subió', 'Se congeló', 'Desapareció', 'Se puso caliente'], answer: 0, explain: 'El texto dice: "el agua subió".' },
      ],
    },
    {
      title: 'La huerta de la escuela',
      passage:
        'En la escuela de Tomás armaron una huerta. Cada grado cuida un cantero. Los de segundo plantaron lechugas y tienen que regarlas todos los días, menos cuando llueve.',
      qs: [
        { prompt: '¿Qué plantaron los de segundo?', options: ['Tomates', 'Flores', 'Lechugas', 'Zanahorias'], answer: 2, explain: 'Dice: "Los de segundo plantaron lechugas".' },
        { prompt: '¿Cuándo no hace falta regar?', options: ['Los lunes', 'Cuando llueve', 'A la tarde', 'Nunca'], answer: 1, explain: 'Riegan todos los días "menos cuando llueve".' },
        { prompt: '¿Qué es un cantero en este texto?', options: ['Un pedazo de tierra para plantar', 'Una canción', 'Un aula', 'Un recreo'], answer: 0, explain: 'Cada grado "cuida un cantero" de la huerta: es un lugar para plantar.' },
      ],
    },
    {
      title: 'La bici de Martina',
      passage:
        'Martina ahorró durante tres meses para comprarse una bici. Cada semana guardaba un poco. Cuando por fin la compró, eligió una de color verde agua con canasto.',
      qs: [
        { prompt: '¿Cuánto tiempo ahorró Martina?', options: ['Una semana', 'Tres meses', 'Un año', 'Dos días'], answer: 1, explain: 'El texto dice "durante tres meses".' },
        { prompt: '¿Cómo era la bici?', options: ['Roja y grande', 'Verde agua con canasto', 'Azul sin canasto', 'Negra'], answer: 1, explain: 'Eligió una "verde agua con canasto".' },
        { prompt: '¿Cómo juntó la plata Martina?', options: ['Guardando un poco cada semana', 'Se la regalaron toda junta', 'La encontró', 'Vendió su bici vieja'], answer: 0, explain: '"Cada semana guardaba un poco."' },
      ],
    },
  ],
  ing: [
    {
      title: 'My dog Max',
      passage: 'My name is Leo. I am eight years old. I have a dog. His name is Max. Max is brown and he likes to run.',
      qs: [
        { prompt: '¿Cuántos años tiene Leo?', options: ['7', '8', '9', '10'], answer: 1, explain: '"I am eight years old": tengo ocho años.' },
        { prompt: '¿De qué color es Max?', options: ['Negro', 'Blanco', 'Marrón', 'Gris'], answer: 2, explain: '"Max is brown": Max es marrón.' },
        { prompt: '¿Qué le gusta hacer a Max?', options: ['Dormir', 'Correr', 'Nadar', 'Comer'], answer: 1, explain: '"He likes to run": le gusta correr.' },
      ],
    },
    {
      title: 'A sunny day',
      passage: 'Today is sunny. Ana and her brother go to the park. They play with a red ball and eat ice cream.',
      qs: [
        { prompt: '¿Cómo está el día?', options: ['Lluvioso', 'Soleado', 'Con nieve', 'De noche'], answer: 1, explain: '"Sunny" quiere decir soleado.' },
        { prompt: '¿Qué comen Ana y su hermano?', options: ['Pizza', 'Helado', 'Frutas', 'Galletitas'], answer: 1, explain: '"Ice cream" es helado.' },
        { prompt: '¿De qué color es la pelota?', options: ['Azul', 'Verde', 'Roja', 'Amarilla'], answer: 2, explain: '"A red ball": una pelota roja.' },
      ],
    },
  ],
  cie: [
    {
      title: '¿Cómo comen las plantas?',
      passage:
        'Las plantas fabrican su propio alimento. Para eso usan la luz del sol, el agua que toman por la raíz y el aire. Por eso, si una planta queda en un lugar oscuro, se pone débil.',
      qs: [
        { prompt: '¿Qué usan las plantas para fabricar su alimento?', options: ['Luz, agua y aire', 'Solo tierra', 'Chocolate', 'Piedras'], answer: 0, explain: 'Usan la luz del sol, el agua y el aire.' },
        { prompt: '¿Qué le pasa a una planta en un lugar oscuro?', options: ['Crece más', 'Se pone débil', 'Cambia de color a azul', 'Nada'], answer: 1, explain: 'Sin luz no puede fabricar su alimento y se pone débil.' },
        { prompt: '¿Por dónde toma agua la planta?', options: ['Por la raíz', 'Por la flor', 'Por las hojas', 'No toma agua'], answer: 0, explain: '"El agua que toman por la raíz."' },
      ],
    },
    {
      title: 'El agua cambia',
      passage: 'El agua puede estar en tres estados: líquida, como en un vaso; sólida, como el hielo; y gaseosa, como el vapor que sale de la pava.',
      qs: [
        { prompt: '¿Cómo está el agua en el hielo?', options: ['Líquida', 'Sólida', 'Gaseosa', 'Invisible'], answer: 1, explain: 'El hielo es agua en estado sólido.' },
        { prompt: '¿De dónde sale vapor según el texto?', options: ['De la heladera', 'De la pava', 'De un vaso', 'De la ventana'], answer: 1, explain: '"El vapor que sale de la pava".' },
        { prompt: '¿En cuántos estados puede estar el agua?', options: ['Dos', 'Tres', 'Cuatro', 'Uno'], answer: 1, explain: 'Líquida, sólida y gaseosa: tres.' },
      ],
    },
  ],
  mat: [
    {
      title: 'Las figuritas',
      passage: 'Martina tiene 3 sobres con 6 figuritas cada uno. Le regala 5 figuritas a su hermano Tomás.',
      qs: [
        { prompt: '¿Cuántas figuritas tenía Martina al principio?', options: ['9', '18', '15', '12'], answer: 1, explain: '3 sobres de 6 figuritas: 3 × 6 = 18.' },
        { prompt: '¿Cuántas le quedan después de regalar?', options: ['13', '23', '11', '15'], answer: 0, explain: 'Tenía 18 y regaló 5: 18 − 5 = 13.' },
        { prompt: '¿Qué cuenta sirve para saber cuántas tenía al principio?', options: ['3 × 6', '3 + 6', '6 − 3', '18 ÷ 6'], answer: 0, explain: 'Son 3 sobres iguales de 6: se multiplica, 3 × 6.' },
      ],
    },
    {
      title: 'En el kiosco',
      passage: 'Tomás quiere comprar un alfajor de $800 y un jugo de $500. Tiene un billete de $2.000.',
      qs: [
        { prompt: '¿Cuánto cuestan las dos cosas juntas?', options: ['$1.300', '$1.000', '$1.500', '$300'], answer: 0, explain: '800 + 500 = 1.300.' },
        { prompt: '¿Cuánto le dan de vuelto?', options: ['$700', '$1.200', '$500', '$800'], answer: 0, explain: '2.000 − 1.300 = 700.' },
        { prompt: 'Si en vez del jugo compra otro alfajor, ¿cuánto gasta?', options: ['$1.600', '$1.300', '$800', '$2.000'], answer: 0, explain: 'Dos alfajores: 800 + 800 = 1.600.' },
      ],
    },
  ],
}

const TRUEFALSE: Record<Exclude<SubjectId, 'mat'>, TF[]> = {
  len: [
    { prompt: '"Árbol" lleva tilde.', answer: true, explain: 'Sí: Ár-bol, la fuerza está en "ár".' },
    { prompt: '"Casa" tiene tres sílabas.', answer: false, explain: 'Ca-sa: tiene dos.' },
    { prompt: '"Feliz" y "contento" significan casi lo mismo.', answer: true, explain: 'Son sinónimos.' },
    { prompt: 'Los nombres de personas empiezan con mayúscula.', answer: true, explain: 'Martina, Tomás, Cúa: siempre con mayúscula.' },
    { prompt: '"Corrió" es una palabra que nombra una cosa.', answer: false, explain: '"Corrió" dice una acción: es un verbo.' },
    { prompt: 'Una oración que pregunta lleva signos de pregunta al principio y al final.', answer: true, explain: 'En castellano se abre con ¿ y se cierra con ?.' },
  ],
  ing: [
    { prompt: '"Dog" significa "gato".', answer: false, explain: '"Dog" es perro; gato es "cat".' },
    { prompt: '"Blue" es azul.', answer: true, explain: '¡Sí! Blue = azul.' },
    { prompt: '"Happy" significa feliz.', answer: true, explain: 'Happy = feliz.' },
    { prompt: '"Big" significa chico.', answer: false, explain: '"Big" es grande; chico es "small".' },
    { prompt: '"Monday" es un día de la semana.', answer: true, explain: 'Monday es lunes.' },
    { prompt: '"Apple" es una fruta.', answer: true, explain: 'Apple es manzana.' },
  ],
  cie: [
    { prompt: 'El Sol es una estrella.', answer: true, explain: 'Es la estrella más cercana a la Tierra.' },
    { prompt: 'Los peces respiran con pulmones.', answer: false, explain: 'La mayoría respira con branquias.' },
    { prompt: 'Las plantas necesitan luz para vivir.', answer: true, explain: 'Con la luz fabrican su alimento.' },
    { prompt: 'La Luna tiene luz propia.', answer: false, explain: 'La Luna refleja la luz del Sol.' },
    { prompt: 'El carpincho es un mamífero.', answer: true, explain: 'Tiene pelo y toma leche de su mamá de chiquito.' },
    { prompt: 'El hielo es agua en estado gaseoso.', answer: false, explain: 'El hielo es agua sólida; el vapor es el gas.' },
  ],
}

const FILL: Record<Exclude<SubjectId, 'mat'>, Fill[]> = {
  len: [
    { prompt: 'Escribí el plural', before: 'Un pez, muchos', after: '', accept: ['peces'], explain: 'Termina en Z: cambia a C y suma "es": peces.' },
    { prompt: 'Escribí lo contrario', before: 'Lo contrario de frío es', after: '', accept: ['calor', 'caliente', 'calido'], explain: 'Frío y caliente son opuestos.' },
    { prompt: 'Completá la palabra (b o v)', before: 'La', after: 'da leche.', accept: ['vaca'], explain: 'El animal se escribe con V: vaca.' },
    { prompt: 'Escribí el plural', before: 'Una luz, muchas', after: '', accept: ['luces'], explain: 'Termina en Z: luz → luces.' },
    { prompt: 'Escribí lo contrario', before: 'Lo contrario de abrir es', after: '', accept: ['cerrar'], explain: 'Abrir y cerrar son opuestos.' },
    { prompt: 'Completá con la palabra que falta', before: 'Ayer yo', after: 'a la plaza con mi abuela.', accept: ['fui'], explain: '"Ayer yo fui": el verbo ir en pasado.' },
  ],
  ing: [
    { prompt: 'Completá en inglés', before: 'One, two,', after: '', accept: ['three'], explain: 'One, two, three: uno, dos, tres.' },
    { prompt: 'Completá en inglés (verde)', before: 'Red, blue and', after: '', accept: ['green'], explain: 'Verde se dice "green".' },
    { prompt: 'Completá en inglés (tengo)', before: 'I', after: 'a cat.', accept: ['have'], explain: '"I have a cat": tengo un gato.' },
    { prompt: 'Escribí en inglés (perro)', before: 'My', after: 'is brown.', accept: ['dog'], explain: 'Perro es "dog".' },
    { prompt: 'Completá los días', before: 'Monday, Tuesday,', after: '', accept: ['wednesday'], explain: 'Después de martes viene miércoles: Wednesday.' },
    { prompt: 'Escribí en inglés (soy)', before: 'I', after: 'nine years old.', accept: ['am', "'m"], explain: '"I am nine years old": tengo nueve años.' },
  ],
  cie: [
    { prompt: 'Completá', before: 'El planeta donde vivimos se llama', after: '', accept: ['tierra', 'la tierra'], explain: 'Vivimos en la Tierra.' },
    { prompt: 'Completá', before: 'Respiramos con los', after: '', accept: ['pulmones'], explain: 'El aire entra a los pulmones.' },
    { prompt: 'Completá', before: 'El agua congelada se llama', after: '', accept: ['hielo'], explain: 'Agua sólida = hielo.' },
    { prompt: 'Completá', before: 'La parte de la planta que está bajo la tierra es la', after: '', accept: ['raiz'], explain: 'La raíz toma el agua del suelo.' },
    { prompt: 'Completá', before: 'La estrella más cercana a la Tierra es el', after: '', accept: ['sol'], explain: 'El Sol es una estrella.' },
    { prompt: 'Completá', before: 'El órgano que bombea la sangre es el', after: '', accept: ['corazon'], explain: 'El corazón late todo el día.' },
  ],
}

const ORDER: Record<Exclude<SubjectId, 'mat'>, Order[]> = {
  len: [
    { prompt: 'Armá la oración', words: ['El', 'perro', 'corre', 'en', 'el', 'parque'], explain: 'Quién (el perro) + qué hace (corre) + dónde (en el parque).' },
    { prompt: 'Armá la oración', words: ['Mi', 'abuela', 'hace', 'ricas', 'tortas'], explain: 'Quién (mi abuela) + qué hace (hace ricas tortas).' },
    { prompt: 'Armá la oración', words: ['Los', 'chicos', 'juegan', 'a', 'la', 'pelota'], explain: 'Quiénes (los chicos) + qué hacen.' },
    { prompt: 'Armá la oración', words: ['Cúa', 'nada', 'en', 'el', 'arroyo'], explain: 'Quién (Cúa) + qué hace (nada) + dónde (en el arroyo).' },
    { prompt: 'Ordená lo que pasó', words: ['Me', 'levanté', 'desayuné', 'y', 'fui', 'a', 'la', 'escuela'], explain: 'Primero me levanto, después desayuno y al final voy a la escuela.' },
    { prompt: 'Ordená el cuento', words: ['Había una vez', 'un problema', 'y al final', 'lo resolvieron'], joiner: ' → ', explain: 'Los cuentos tienen inicio, problema y final.' },
  ],
  ing: [
    { prompt: 'Armá la frase en inglés', words: ['I', 'like', 'apples'], explain: '"I like apples": me gustan las manzanas.' },
    { prompt: 'Armá la frase en inglés', words: ['The', 'cat', 'is', 'black'], explain: '"The cat is black": el gato es negro.' },
    { prompt: 'Armá la frase en inglés', words: ['She', 'is', 'my', 'sister'], explain: '"She is my sister": ella es mi hermana.' },
    { prompt: 'Armá la frase en inglés', words: ['I', 'have', 'a', 'red', 'bike'], explain: '"I have a red bike": tengo una bici roja.' },
    { prompt: 'Armá la pregunta en inglés', words: ['What', 'is', 'your', 'name?'], explain: '"What is your name?": ¿cómo te llamás?' },
    { prompt: 'Ordená los números en inglés', words: ['One', 'Two', 'Three', 'Four'], joiner: ' → ', explain: 'Uno, dos, tres, cuatro.' },
  ],
  cie: [
    { prompt: 'Ordená cómo crece una planta', words: ['Semilla', 'Brote', 'Planta', 'Flor'], joiner: ' → ', explain: 'Primero la semilla, después el brote, la planta y la flor.' },
    { prompt: 'Ordená cómo nace una gallina', words: ['Huevo', 'Pollito', 'Gallina'], joiner: ' → ', explain: 'Del huevo sale un pollito que crece y es gallina.' },
    { prompt: 'Ordená del más chico al más grande', words: ['Hormiga', 'Gato', 'Caballo', 'Elefante'], joiner: ' → ', explain: 'La hormiga es la más chica y el elefante el más grande.' },
    { prompt: 'Ordená el ciclo del agua', words: ['El sol calienta el agua', 'Se forma vapor', 'Se arman nubes', 'Llueve'], joiner: ' → ', explain: 'El agua se evapora, forma nubes y vuelve a caer como lluvia.' },
    { prompt: 'Ordená cómo crece una mariposa', words: ['Huevo', 'Oruga', 'Capullo', 'Mariposa'], joiner: ' → ', explain: 'La oruga arma un capullo y de ahí sale la mariposa.' },
    { prompt: 'Ordená los planetas desde el Sol', words: ['Mercurio', 'Venus', 'Tierra', 'Marte'], joiner: ' → ', explain: 'La Tierra es el tercer planeta desde el Sol.' },
  ],
}

const OPEN: Record<SubjectId, Open[]> = {
  len: [
    { prompt: '¿Qué harías si encontrás una billetera en la calle? ¿Por qué?', keywords: ['devolver', 'devuelvo', 'dueno', 'policia', 'maestra', 'adulto', 'avisar', 'aviso', 'mama', 'papa'], minChars: 15, model: 'Se la daría a un adulto para devolvérsela a su dueño, porque no es mía.', explain: 'No hay una sola respuesta: lo importante es explicar por qué.' },
    { prompt: 'Describí a tu animal favorito: cómo es y dónde vive.', keywords: ['vive', 'come', 'grande', 'chico', 'pelo', 'plumas', 'agua', 'selva', 'casa', 'campo', 'patas'], minChars: 20, model: 'Mi animal favorito es el carpincho: es grande, marrón y vive cerca del agua.', explain: 'Contaste cómo es y dónde vive. ¡Muy bien descripto!' },
    { prompt: 'Contá en dos oraciones qué hiciste el fin de semana.', keywords: [], minChars: 25, explain: '¡Gracias por contarme! Escribir lo que hacemos es un gran ejercicio.' },
    { prompt: 'Inventá el final de este cuento: “Cúa encontró una puerta chiquita en el árbol…”', keywords: ['abrio', 'entro', 'adentro', 'encontro', 'vio', 'habia'], minChars: 25, model: 'Cúa abrió la puerta y adentro había una ciudad de hormigas que lo invitaron a merendar.', explain: 'Un buen final cuenta qué pasó y cómo termina.' },
    { prompt: 'Escribí una carta corta a un amigo invitándolo a jugar.', keywords: ['hola', 'queres', 'jugar', 'venir', 'casa', 'plaza', 'chau', 'abrazo'], minChars: 25, model: 'Hola Tomi: ¿querés venir el sábado a jugar a la plaza? Te espero. Chau, Martina.', explain: 'Las cartas tienen saludo, mensaje y despedida.' },
  ],
  ing: [
    { prompt: 'Escribí en inglés 3 colores que te gusten.', keywords: ['red', 'blue', 'green', 'yellow', 'pink', 'black', 'white', 'orange', 'purple', 'brown', 'gray', 'grey'], minChars: 3, model: 'Blue, green, yellow.', explain: 'Los colores en inglés: red, blue, green, yellow…' },
    { prompt: 'Presentate en inglés: ¿cómo te llamás y cuántos años tenés?', keywords: ['my name is', 'name', 'i am', 'years', 'old'], minChars: 8, model: 'My name is Martina. I am nine years old.', explain: '"My name is…" y "I am … years old".' },
    { prompt: 'Nombrá en inglés 2 animales.', keywords: ['dog', 'cat', 'bird', 'fish', 'horse', 'cow', 'duck', 'pig', 'lion', 'rabbit', 'monkey', 'chicken'], minChars: 3, model: 'Dog, cat.', explain: 'Algunos animales: dog, cat, bird, fish, horse…' },
    { prompt: 'Contá en inglés qué te gusta comer (I like…).', keywords: ['i like', 'pizza', 'apple', 'ice cream', 'chocolate', 'banana', 'milk', 'bread'], minChars: 8, model: 'I like pizza and ice cream.', explain: '“I like” es “me gusta”.' },
    { prompt: 'Describí tu casa en inglés con 2 palabras o más.', keywords: ['big', 'small', 'house', 'white', 'blue', 'red', 'my', 'is'], minChars: 8, model: 'My house is big and white.', explain: '“My house is…” sirve para describir tu casa.' },
  ],
  cie: [
    { prompt: '¿Por qué hay que tomar agua todos los días?', keywords: ['cuerpo', 'sed', 'salud', 'energia', 'vivir', 'calor', 'sano', 'necesita', 'deshidrat'], minChars: 15, model: 'Porque nuestro cuerpo necesita agua para funcionar y estar sano.', explain: 'Nuestro cuerpo tiene mucha agua y la va perdiendo.' },
    { prompt: '¿Qué pasaría si no hubiera árboles?', keywords: ['aire', 'oxigeno', 'sombra', 'animales', 'casa', 'frutas', 'respirar', 'calor', 'nidos'], minChars: 15, model: 'Habría menos aire limpio, menos sombra y los pájaros no tendrían dónde hacer sus nidos.', explain: 'Los árboles dan aire limpio, sombra, frutas y casa a muchos animales.' },
    { prompt: 'Contá qué hacés vos para cuidar el planeta.', keywords: ['reciclar', 'reciclo', 'basura', 'agua', 'luz', 'plantas', 'apagar', 'apago', 'cuidar', 'separo', 'bici'], minChars: 15, model: 'Apago la luz cuando salgo y separo la basura.', explain: '¡Cada cosa chiquita ayuda!' },
    { prompt: 'Explicá con tus palabras por qué llueve.', keywords: ['nube', 'agua', 'vapor', 'sol', 'cae', 'gotas', 'frio'], minChars: 20, model: 'El sol calienta el agua, sube como vapor, forma nubes y después cae como lluvia.', explain: 'Es el ciclo del agua: sube, forma nubes y vuelve a caer.' },
    { prompt: '¿Qué hace tu cuerpo cuando corrés mucho?', keywords: ['corazon', 'transpiro', 'sudor', 'respiro', 'cansado', 'calor', 'rapido', 'late'], minChars: 20, model: 'El corazón late más rápido, respiro fuerte y transpiro.', explain: 'Cuando corrés, el corazón y los pulmones trabajan más.' },
  ],
  mat: [
    { prompt: 'Contá con tus palabras cómo resolverías 52 − 17.', keywords: ['decena', 'prestad', 'pido', 'resto', 'restar', '35', 'unidades'], minChars: 15, model: 'Como 2 es menor que 7, le pido una decena al 5: 12 − 7 = 5 y 4 − 1 = 3. Da 35.', explain: 'Cuando las unidades no alcanzan, pedimos una decena prestada.' },
    { prompt: 'Inventá un problema que se resuelva sumando.', keywords: ['tiene', 'mas', 'junta', 'compra', 'cuantos', 'cuantas', 'total', 'suma'], minChars: 25, model: 'Tomás tiene 4 figuritas y le regalan 3 más. ¿Cuántas tiene ahora?', explain: '¡Inventar problemas es pensar como un matemático!' },
    { prompt: '¿Para qué te sirve saber las tablas de multiplicar?', keywords: ['rapido', 'contar', 'comprar', 'precio', 'calcular', 'cuentas', 'veces', 'grupos'], minChars: 15, model: 'Para calcular más rápido, por ejemplo cuánto cuestan 3 alfajores iguales.', explain: 'Multiplicar es sumar grupos iguales más rápido.' },
    { prompt: 'Si tenés $1.000 y querés comprar 3 alfajores de $300, ¿te alcanza? Explicá.', keywords: ['si', 'alcanza', '900', 'sobra', '100'], minChars: 15, model: 'Sí: 3 × 300 = 900, y me sobran 100.', explain: '3 × 300 = 900, que es menos que 1.000.' },
    { prompt: 'Explicá cómo repartirías 12 caramelos entre 4 amigos.', keywords: ['3', 'tres', 'cada', 'reparto', 'divido', 'igual'], minChars: 15, model: 'Le doy 3 a cada uno, porque 12 dividido 4 es 3.', explain: '12 ÷ 4 = 3: tres caramelos para cada uno.' },
  ],
}

/* ---------- Generadores ---------- */

function mathTrueFalse(d: number): Activity {
  const a = rnd(2, d >= 3 ? 9 : 5), b = rnd(2, d >= 3 ? 9 : 5)
  const real = d >= 3 ? a * b : a + b
  const shown = Math.random() < 0.5 ? real : real + (Math.random() < 0.5 ? -1 : 1) * rnd(1, 3)
  const op = d >= 3 ? '×' : '+'
  return { kind: 'truefalse', id: id(), subject: 'mat', prompt: `${a} ${op} ${b} = ${shown}`, answer: shown === real, explain: `${a} ${op} ${b} da ${real}.` }
}

function mathFill(d: number): Activity {
  const a = rnd(d >= 3 ? 20 : 3, d >= 3 ? 60 : 12), b = rnd(2, d >= 3 ? 19 : 8)
  const sum = Math.random() < 0.5 || d <= 1
  const r = sum ? a + b : a - b
  return { kind: 'fill', id: id(), subject: 'mat', prompt: 'Escribí el resultado', before: `${a} ${sum ? '+' : '−'} ${b} =`, after: '', accept: [String(r)], numeric: true, explain: `${a} ${sum ? '+' : '−'} ${b} = ${r}.` }
}

function mathOrder(d: number): Activity {
  const set = new Set<number>()
  const max = d >= 3 ? 999 : 99
  while (set.size < 4) set.add(rnd(d >= 3 ? 100 : 5, max))
  const words = [...set].sort((x, y) => x - y).map(String)
  return { kind: 'order', id: id(), subject: 'mat', prompt: 'Ordená de menor a mayor', words, joiner: ' < ', explain: `De menor a mayor: ${words.join(' < ')}.` }
}

function fromReading(subject: SubjectId, avoid: string[]): Activity {
  const r = pick(READING[subject], avoid, (x) => x.title)
  const q = pick(r.qs, avoid, (x) => x.prompt)
  const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5)
  const options = order.map((i) => q.options[i])
  return { kind: 'reading', id: id(), subject, title: r.title, passage: r.passage, prompt: q.prompt, options, answer: order.indexOf(q.answer), explain: q.explain }
}

export function makeActivity(kind: Kind, subject: SubjectId, difficulty: number, avoid: string[] = []): Activity {
  switch (kind) {
    case 'choice':
      return { ...makeQuestion(subject, difficulty, avoid), kind: 'choice' }
    case 'truefalse':
      if (subject === 'mat') return mathTrueFalse(difficulty)
      return { kind, id: id(), subject, ...pick(TRUEFALSE[subject], avoid, (x) => x.prompt) }
    case 'fill':
      if (subject === 'mat') return mathFill(difficulty)
      return { kind, id: id(), subject, ...pick(FILL[subject], avoid, (x) => x.prompt + x.before) }
    case 'order':
      if (subject === 'mat') return mathOrder(difficulty)
      return { kind, id: id(), subject, ...pick(ORDER[subject], avoid, (x) => x.words.join(' ')) }
    case 'reading':
      return fromReading(subject, avoid)
    case 'open':
      return { kind, id: id(), subject, ...pick(OPEN[subject], avoid, (x) => x.prompt) }
  }
}

// Un juego dura unos 20 minutos y tiene 4 etapas.
// El premio se suma recién al terminar las cuatro.
export interface Stage {
  name: string
  goal: string
  minutes: number
  items: Activity[]
}

export function buildGame(subject: SubjectId, level: number): Stage[] {
  const used: string[] = []
  const make = (kind: Kind, d = level) => {
    const a = makeActivity(kind, subject, d, used)
    used.push(activityKey(a))
    return a
  }
  // Lectura: un mismo texto con todas sus preguntas
  const text = pick(READING[subject])
  const order = text.qs.map((q) => {
    const idx = q.options.map((_, i) => i).sort(() => Math.random() - 0.5)
    return {
      kind: 'reading' as const,
      id: id(),
      subject,
      title: text.title,
      passage: text.passage,
      prompt: q.prompt,
      options: idx.map((i) => q.options[i]),
      answer: idx.indexOf(q.answer),
      explain: q.explain,
    }
  })
  return [
    { name: 'Calentamiento', goal: 'Cinco preguntas para entrar en ritmo.', minutes: 4, items: [make('choice'), make('truefalse'), make('choice', level - 1), make('fill'), make('choice')] },
    { name: 'Lectura', goal: `Leé “${text.title}” con calma y respondé.`, minutes: 5, items: order },
    { name: 'Práctica', goal: 'Completá, ordená y pensá rápido.', minutes: 5, items: [make('order'), make('fill'), make('truefalse'), make('order'), make('choice', level + 1)] },
    { name: 'Para pensar', goal: 'Dos preguntas para escribir con tus palabras.', minutes: 6, items: [make('open'), make('open')] },
  ]
}

export const GAME_STAGES = 4

export function activityKey(a: Activity) {
  if (a.kind === 'order') return a.words.join(' ')
  if (a.kind === 'reading') return a.prompt
  if (a.kind === 'fill') return a.prompt + a.before
  return a.prompt
}
