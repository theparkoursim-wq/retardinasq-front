/* =========================================================
   Traducciones — Español (Latinoamérica), Castellano (España), English
   ========================================================= */

const TERMINAL_ES = `<span class="c">// ejemplo inventado: así se anota un ensayo</span>
<span class="k">await</span> muestra.<span class="f">registrar</span>({
  especie:   <span class="s">"Ramazzottius varieornatus"</span>,
  origen:    <span class="s">"musgo"</span>,
  estado:    <span class="s">"tun"</span>,        <span class="c">// criptobiosis</span>
  humedad:   <span class="n">0.8</span>,          <span class="c">// %</span>
  radiacion: <span class="n">4000</span>,         <span class="c">// Gy</span>
});

<span class="c">// rehidratación · 24 h</span>
<span class="ok">✓ viabilidad        92 %</span>
<span class="ok">✓ integridad ADN    intacta</span>
<span class="warn">● proteína Dsup     sobreexpresada</span>`;

const TERMINAL_EN = `<span class="c">// made-up example: how a test is logged</span>
<span class="k">await</span> sample.<span class="f">register</span>({
  species:   <span class="s">"Ramazzottius varieornatus"</span>,
  origin:    <span class="s">"moss"</span>,
  state:     <span class="s">"tun"</span>,        <span class="c">// cryptobiosis</span>
  humidity:  <span class="n">0.8</span>,          <span class="c">// %</span>
  radiation: <span class="n">4000</span>,         <span class="c">// Gy</span>
});

<span class="c">// rehydration · 24 h</span>
<span class="ok">✓ viability         92 %</span>
<span class="ok">✓ DNA integrity     intact</span>
<span class="warn">● Dsup protein      overexpressed</span>`;

const es = {
  'meta.title': 'RetardinasQ — Resiliencia sin límites',
  'meta.desc': 'RetardinasQ es un proyecto creado por dos estudiantes, sin ánimo de lucro, que divulga la biología de los tardígrados y lo que puede enseñarnos sobre biotecnología, medicina y clima.',
  'skip': 'Saltar al contenido',
  'loader.loading': 'Cargando organismos 3D… {pct}%',
  'loader.ready': 'Listo.',

  'nav.impacto': 'Impacto',
  'nav.metodo': 'Método',
  'nav.mapa': 'Mapa',
  'nav.colaborar': 'Colaborar',
  'nav.join': 'Únete',
  'nav.menu': 'Abrir menú',
  'nav.lang': 'Idioma',

  'hero.pill': 'Proyecto estudiantil · sin ánimo de lucro',
  'hero.title': 'Resiliencia <em class="text-neon-pale">sin límites</em>',
  'hero.lead': 'Los tardígrados sobreviven al vacío, la radiación y la deshidratación total. Explicamos esa biología y lo que podría significar para la biotecnología, la medicina y la adaptación climática.',
  'hero.cta1': 'Sé parte del futuro',
  'hero.cta2': 'Ver el impacto',
  'fact.1': 'frío, por poco tiempo',
  'fact.2': 'calor, unos minutos',
  'fact.3': 'letal para la mitad',
  'fact.4': 'congelados a −20 °C',
  'fact.4v': '30 años',

  'impacto.eyebrow': '01 — Impacto',
  'impacto.title': 'Impacto real',
  'impacto.lead': 'Cada línea parte de una pregunta concreta: qué le permite a un tardígrado sobrevivir a lo que mataría a casi cualquier otro animal, y cómo podría aplicarse esa respuesta fuera del laboratorio.',
  'card1.title': 'Biotecnología',
  'card1.text': 'La proteína Dsup protege el ADN y las CAHS ayudan a las células a secarse sin romperse. Son una pista para conservar material biológico sin refrigeración.',
  'card1.tag3': 'bioconservantes',
  'card2.title': 'Ciencia de la vida',
  'card2.text': 'Explicamos la criptobiosis a nivel celular: dónde están los límites de la vida y por qué interesa a la medicina regenerativa.',
  'card2.tag1': 'criptobiosis',
  'card2.tag2': 'medicina regenerativa',
  'card3.title': 'Cambio climático',
  'card3.text': 'Contamos cómo la tolerancia a la sequía de los tardígrados podría inspirar cultivos que aguanten mejor la falta de agua.',
  'card3.tag1': 'sequía',
  'card3.tag2': 'tolerancia térmica',

  'metodo.eyebrow': '02 — Método',
  'metodo.title': 'Cómo se estudia un tardígrado',
  'metodo.lead': 'En un laboratorio se recogen en musgos, páramos y costas, se llevan al estado de latencia y se mide qué sobrevive. Nosotros no hacemos estos ensayos: los explicamos.',
  'step1.title': 'Recolección',
  'step1.text': 'Musgo y líquenes de microhábitats extremos.',
  'step2.title': 'Estrés controlado',
  'step2.text': 'Desecación, frío, calor y radiación en cámara.',
  'step3.title': 'Rehidratación y lectura',
  'step3.text': 'Viabilidad, daño al ADN y proteínas expresadas.',
  'terminal.file': 'ejemplo/muestra.js',
  'terminal.status': 'ejemplo inventado',
  'terminal.code': TERMINAL_ES,

  'mapa.eyebrow': '03 — Mapa',
  'mapa.title': 'Un mapa abierto',
  'mapa.lead': 'Nueve temas para explorar, con su fuente cuando la tenemos. La ciudad de cada punto es un lugar para empezar, no un laboratorio asociado: somos dos estudiantes, sin convenios con ninguna institución. Toca un punto del globo.',
  'globe.file': 'mapa/temas',
  'globe.status': '9 temas',
  'globe.hint.drag': '<kbd>clic der.</kbd> + arrastra para girar',
  'globe.hint.click': '<kbd>clic</kbd> en un punto para ver el detalle',
  'globe.hint.dragTouch': '<kbd>desliza</kbd> de lado para girar',
  'globe.hint.clickTouch': '<kbd>toca</kbd> un punto para ver el detalle',
  'stat.1': 'temas en el mapa',
  'stat.2': 'estudiantes fundadores',
  'stat.3': 'líneas de estudio',
  'stat.4': 'especies descritas',
  'pin.note': 'Fuente: {name}',

  'colab.eyebrow': '04 — Colaborar',
  'colab.title': 'Sé parte del futuro',
  'colab.lead': 'Estudiantes, docentes y curiosos: cuéntanos tu idea o corrección. Se publica como una propuesta abierta en GitHub, donde cualquiera puede leerla y responder.',
  'check.1': 'Aportar ideas, datos o correcciones',
  'check.2': 'Proponer temas para divulgar',
  'check.3': 'Apoyar el proyecto con tiempo o difusión',
  'check.4': 'Llevar la ciencia a colegios, museos y comunidad',

  'form.type': 'Tipo de propuesta',
  'form.typePh': 'Selecciona una opción',
  'form.opt.investigacion': 'Ideas o investigación',
  'form.opt.datos': 'Datos o correcciones',
  'form.opt.financiamiento': 'Tema nuevo',
  'form.opt.difusion': 'Difusión y comunidad',
  'form.opt.otro': 'Otro',
  'form.submit': 'Continuar en GitHub',
  'form.errFields': 'Elige un tipo y escribe tu idea y los detalles.',
  'form.ok': 'Se abrió GitHub en otra pestaña. Revisa el texto y publícalo allí.',
  'modal.close': 'Cerrar',

  'pin.nosource': 'Aún sin fuente. ¿Conoces una? Propónla',
  'form.title': 'Tu idea en una frase',
  'form.titlePh': 'Ej. El dato de la radiación necesita otra fuente',
  'form.message': 'Detalles',
  'form.messagePh': 'Qué cambiarías y por qué. Si tienes una fuente, pega el enlace.',
  'form.public': 'Será público y necesitas una cuenta de GitHub. No escribas datos personales.',
  'footer.credits': 'Globo: <a href="https://sketchfab.com/3d-models/earth-3874805f5acc48b8a46d57495de53358">«Earth»</a> de <a href="https://sketchfab.com/tamminen">tamminen</a>, <a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a>, comprimido. Tardígrado hecho con Tripo.',
  'chat.none': 'Eso no está en esta página. Puedes proponerlo en la sección Colaborar.',
  'chat.a.cold': 'Se han recuperado tras pasar por −272 °C durante poco tiempo. Congelados a −20 °C, unos de la Antártida revivieron después de 30 años.',
  'chat.a.heat': 'Secos resisten unos minutos a cerca de 150 °C. Activos son frágiles: 48 horas a unos 37 °C matan a la mitad de los no aclimatados.',
  'chat.a.radiation': 'Hacen falta unos 5.000 Gy de rayos gamma para matar a la mitad: cerca de mil veces más que a otros animales.',
  'chat.a.dsup': 'Dsup es una proteína de Ramazzottius varieornatus que se une al ADN. En células humanas de laboratorio redujo cerca de un 40 % el daño de los rayos X.',
  'chat.a.tun': 'Al secarse encogen las patas y forman un «tun»: su metabolismo se detiene hasta que vuelve el agua. Eso es la criptobiosis.',
  'chat.a.space': 'Sí. En 2007 viajaron secos en la misión FOTON-M3 y pasaron 10 días en el vacío. Más del 68 % de los protegidos del ultravioleta revivió.',
  'chat.a.species': 'Hay más de 1.300 especies descritas, en musgos, agua dulce y mar.',
  'chat.a.who': 'RetardinasQ lo hacen dos estudiantes, sin ánimo de lucro. El código es abierto.',
  'footer.tagline': 'Divulgación sobre la biología de los tardígrados y lo que puede enseñarnos sobre biotecnología, medicina y clima.',
  'footer.about': 'Proyecto creado por dos estudiantes, sin ánimo de lucro.',
  'footer.dev': 'Web desarrollada por Yesid Moreno — Morpe',
  'footer.explore': 'Explorar',
  'footer.participate': 'Participar',
  'footer.collab': 'Proponer algo',
  'footer.write': 'Ver el código',
  'footer.rights': 'RetardinasQ · Proyecto estudiantil sin ánimo de lucro.',

  'chat.title': 'Preguntas sobre tardígrados',
  'chat.minimize': 'Minimizar chat',
  'chat.placeholder': 'Ej. ¿cuánto calor aguantan?',
  'chat.inputAria': 'Mensaje para el asistente',
  'chat.send': 'Enviar mensaje',
  'chat.open': 'Abrir las preguntas',
  'chat.greeting': 'Hola. No soy una inteligencia artificial: busco tu pregunta entre las respuestas de esta página. Prueba con «calor», «radiación» o «Dsup».',

  'pin.bogota.location': 'Bogotá, Colombia',
  'pin.bogota.title': 'Tardígrados de páramo',
  'pin.bogota.desc': 'Los musgos de los páramos andinos se secan y se congelan una y otra vez: el tipo de lugar donde viven tardígrados. Es el punto de partida del proyecto.',
  'pin.cdmx.location': 'Ciudad de México, México',
  'pin.cdmx.title': 'Proteínas para secarse sin morir',
  'pin.cdmx.desc': 'Para sobrevivir secos, los tardígrados fabrican proteínas que casi ningún otro animal tiene. Se estudian para conservar material biológico sin refrigeración.',
  'pin.saopaulo.location': 'São Paulo, Brasil',
  'pin.saopaulo.title': 'El calor es su punto débil',
  'pin.saopaulo.desc': 'Secos aguantan minutos de calor extremo, pero activos sufren: 48 horas a unos 37 °C matan a la mitad de los no aclimatados.',
  'pin.londres.location': 'Londres, Reino Unido',
  'pin.londres.title': 'Radiación y reparación del ADN',
  'pin.londres.desc': 'Los tardígrados toleran dosis de radiación que serían letales para casi cualquier animal. Entender cómo reparan su ADN sigue siendo una pregunta abierta.',
  'pin.berlin.location': 'Berlín, Alemania',
  'pin.berlin.title': 'Conservar tejidos sin frío',
  'pin.berlin.desc': 'La anhidrobiosis —sobrevivir casi sin agua— inspira ideas para conservar tejidos biológicos sin refrigeración.',
  'pin.nairobi.location': 'Nairobi, Kenia',
  'pin.nairobi.title': 'Resiliencia agrícola',
  'pin.nairobi.desc': 'La tolerancia a la sequía de los extremófilos es una pista para pensar cultivos que aguanten mejor la falta de agua.',
  'pin.delhi.location': 'Nueva Delhi, India',
  'pin.delhi.title': 'Genómica comparada',
  'pin.delhi.desc': 'Comparar los genomas de especies de distintos microhábitats ayuda a entender qué genes explican su resistencia.',
  'pin.tokio.location': 'Tokio, Japón',
  'pin.tokio.title': 'La proteína Dsup',
  'pin.tokio.desc': 'Japón es uno de los centros clave del estudio de Ramazzottius varieornatus, el tardígrado en el que se describió la proteína Dsup, que protege el ADN de la radiación.',
  'pin.sidney.location': 'Sídney, Australia',
  'pin.sidney.title': 'Biodiversidad costera',
  'pin.sidney.desc': 'Las zonas costeras e intermareales esconden especies de tardígrados todavía poco descritas.',
};

// Castellano (España): mismo idioma, vocabulario y tono peninsular.
const esES = {
  ...es,
  'mapa.lead': 'Nueve temas para explorar, con su fuente cuando la tenemos. La ciudad de cada punto es un lugar para empezar, no un laboratorio asociado: somos dos estudiantes, sin convenios con ninguna institución. Pulsa un punto del globo.',
  'colab.lead': 'Estudiantes, profesores y curiosos: contadnos vuestra idea o corrección. Se publica como una propuesta abierta en GitHub, donde cualquiera puede leerla y responder.',
  'globe.hint.clickTouch': '<kbd>pulsa</kbd> un punto para ver el detalle',
  'check.4': 'Llevar la ciencia a colegios, institutos, museos y barrios',
  'form.typePh': 'Elige una opción',
};

const en = {
  'meta.title': 'RetardinasQ — Resilience without limits',
  'meta.desc': 'RetardinasQ is a non-profit project created by two students that explains tardigrade biology and what it can teach us about biotechnology, medicine and climate.',
  'skip': 'Skip to content',
  'loader.loading': 'Loading 3D organisms… {pct}%',
  'loader.ready': 'Ready.',

  'nav.impacto': 'Impact',
  'nav.metodo': 'Method',
  'nav.mapa': 'Map',
  'nav.colaborar': 'Get involved',
  'nav.join': 'Join',
  'nav.menu': 'Open menu',
  'nav.lang': 'Language',

  'hero.pill': 'Student project · non-profit',
  'hero.title': 'Resilience <em class="text-neon-pale">without limits</em>',
  'hero.lead': 'Tardigrades survive vacuum, radiation and complete dehydration. We explain that biology and what it could mean for biotechnology, medicine and climate adaptation.',
  'hero.cta1': 'Be part of the future',
  'hero.cta2': 'See the impact',
  'fact.1': 'cold, for a short time',
  'fact.2': 'heat, for a few minutes',
  'fact.3': 'kills half of them',
  'fact.4': 'frozen at −20 °C',
  'fact.4v': '30 years',

  'impacto.eyebrow': '01 — Impact',
  'impacto.title': 'Real impact',
  'impacto.lead': 'Each line starts from a concrete question: what lets a tardigrade survive what would kill almost any other animal, and how that answer could be applied outside the lab.',
  'card1.title': 'Biotechnology',
  'card1.text': 'The Dsup protein shields DNA, and CAHS proteins help cells dry out without breaking. They are a clue for preserving biological material without refrigeration.',
  'card1.tag3': 'biopreservatives',
  'card2.title': 'Life science',
  'card2.text': 'We explain cryptobiosis at the cellular level: where the limits of life are, and why regenerative medicine is interested.',
  'card2.tag1': 'cryptobiosis',
  'card2.tag2': 'regenerative medicine',
  'card3.title': 'Climate change',
  'card3.text': 'We explain how the way tardigrades tolerate drought could inspire crops that cope better without water.',
  'card3.tag1': 'drought',
  'card3.tag2': 'heat tolerance',

  'metodo.eyebrow': '02 — Method',
  'metodo.title': 'How a tardigrade is studied',
  'metodo.lead': 'In a lab they are collected from moss, páramos and coasts, brought into dormancy, and measured to see what survives. We do not run these experiments: we explain them.',
  'step1.title': 'Collection',
  'step1.text': 'Moss and lichens from extreme microhabitats.',
  'step2.title': 'Controlled stress',
  'step2.text': 'Desiccation, cold, heat and radiation in a chamber.',
  'step3.title': 'Rehydration and readout',
  'step3.text': 'Viability, DNA damage and expressed proteins.',
  'terminal.file': 'example/sample.js',
  'terminal.status': 'made-up example',
  'terminal.code': TERMINAL_EN,

  'mapa.eyebrow': '03 — Map',
  'mapa.title': 'An open map',
  'mapa.lead': 'Nine topics to explore, with their source when we have one. The city of each point is a place to start, not a partner lab: we are two students, with no agreements with any institution. Tap a point on the globe.',
  'globe.file': 'map/topics',
  'globe.status': '9 topics',
  'globe.hint.drag': '<kbd>right-click</kbd> + drag to rotate',
  'globe.hint.click': '<kbd>click</kbd> a point to see details',
  'globe.hint.dragTouch': '<kbd>swipe</kbd> sideways to rotate',
  'globe.hint.clickTouch': '<kbd>tap</kbd> a point to see details',
  'stat.1': 'topics on the map',
  'stat.2': 'student founders',
  'stat.3': 'lines of study',
  'stat.4': 'described species',
  'pin.note': 'Source: {name}',

  'colab.eyebrow': '04 — Get involved',
  'colab.title': 'Be part of the future',
  'colab.lead': 'Students, teachers and curious minds: tell us your idea or correction. It is published as an open proposal on GitHub, where anyone can read it and reply.',
  'check.1': 'Share ideas, data or corrections',
  'check.2': 'Suggest topics to explain',
  'check.3': 'Support the project with time or by spreading the word',
  'check.4': 'Bring science to schools, museums and the community',

  'form.type': 'Type of proposal',
  'form.typePh': 'Choose an option',
  'form.opt.investigacion': 'Ideas or research',
  'form.opt.datos': 'Data or corrections',
  'form.opt.financiamiento': 'New topic',
  'form.opt.difusion': 'Outreach and community',
  'form.opt.otro': 'Other',
  'form.submit': 'Continue on GitHub',
  'form.errFields': 'Choose a type and write your idea and the details.',
  'form.ok': 'GitHub opened in another tab. Check the text and publish it there.',
  'modal.close': 'Close',

  'pin.nosource': 'No source yet. Know one? Suggest it',
  'form.title': 'Your idea in one sentence',
  'form.titlePh': 'e.g. The radiation figure needs another source',
  'form.message': 'Details',
  'form.messagePh': 'What you would change and why. If you have a source, paste the link.',
  'form.public': 'It will be public, and you need a GitHub account. Do not write personal data.',
  'footer.credits': 'Globe: <a href="https://sketchfab.com/3d-models/earth-3874805f5acc48b8a46d57495de53358">“Earth”</a> by <a href="https://sketchfab.com/tamminen">tamminen</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, compressed. Tardigrade made with Tripo.',
  'chat.none': 'That is not on this page. You can suggest it in the Get involved section.',
  'chat.a.cold': 'They have recovered after a short time at −272 °C. Frozen at −20 °C, some from Antarctica came back after 30 years.',
  'chat.a.heat': 'Dried out they take a few minutes at about 150 °C. Active ones are fragile: 48 hours at about 37 °C kills half of those not acclimated.',
  'chat.a.radiation': 'It takes about 5,000 Gy of gamma rays to kill half of them: roughly a thousand times more than other animals.',
  'chat.a.dsup': 'Dsup is a protein from Ramazzottius varieornatus that binds to DNA. In human cells in the lab it reduced X-ray damage by about 40%.',
  'chat.a.tun': 'When they dry out they pull in their legs and form a “tun”: their metabolism stops until water returns. That is cryptobiosis.',
  'chat.a.space': 'Yes. In 2007 they flew dried out on the FOTON-M3 mission and spent 10 days in vacuum. More than 68% of those shielded from ultraviolet revived.',
  'chat.a.species': 'More than 1,300 species are described, in moss, fresh water and the sea.',
  'chat.a.who': 'RetardinasQ is made by two students, as a non-profit. The code is open.',
  'footer.tagline': 'Explaining tardigrade biology and what it can teach us about biotechnology, medicine and climate.',
  'footer.about': 'A non-profit project created by two students.',
  'footer.dev': 'Website built by Yesid Moreno — Morpe',
  'footer.explore': 'Explore',
  'footer.participate': 'Take part',
  'footer.collab': 'Suggest something',
  'footer.write': 'See the code',
  'footer.rights': 'RetardinasQ · Non-profit student project.',

  'chat.title': 'Questions about tardigrades',
  'chat.minimize': 'Minimize chat',
  'chat.placeholder': 'e.g. how much heat can they take?',
  'chat.inputAria': 'Message for the assistant',
  'chat.send': 'Send message',
  'chat.open': 'Open the questions',
  'chat.greeting': 'Hi. I am not an artificial intelligence: I look for your question among the answers on this page. Try “heat”, “radiation” or “Dsup”.',

  'pin.bogota.location': 'Bogotá, Colombia',
  'pin.bogota.title': 'Páramo tardigrades',
  'pin.bogota.desc': 'The mosses of the Andean páramos dry out and freeze again and again: the kind of place where tardigrades live. This is where the project started.',
  'pin.cdmx.location': 'Mexico City, Mexico',
  'pin.cdmx.title': 'Proteins for drying out alive',
  'pin.cdmx.desc': 'To survive drying out, tardigrades make proteins that almost no other animal has. They are studied as a way to preserve biological material without refrigeration.',
  'pin.saopaulo.location': 'São Paulo, Brazil',
  'pin.saopaulo.title': 'Heat is their weak spot',
  'pin.saopaulo.desc': 'Dried out they endure minutes of extreme heat, but active ones struggle: 48 hours at about 37 °C kills half of those not acclimated.',
  'pin.londres.location': 'London, United Kingdom',
  'pin.londres.title': 'Radiation and DNA repair',
  'pin.londres.desc': 'Tardigrades tolerate radiation doses that would kill almost any other animal. How they repair their DNA is still an open question.',
  'pin.berlin.location': 'Berlin, Germany',
  'pin.berlin.title': 'Preserving tissue without cold',
  'pin.berlin.desc': 'Anhydrobiosis — surviving with almost no water — inspires ideas for preserving biological tissue without refrigeration.',
  'pin.nairobi.location': 'Nairobi, Kenya',
  'pin.nairobi.title': 'Agricultural resilience',
  'pin.nairobi.desc': 'The drought tolerance of extremophiles is a clue for thinking about crops that cope better with water shortages.',
  'pin.delhi.location': 'New Delhi, India',
  'pin.delhi.title': 'Comparative genomics',
  'pin.delhi.desc': 'Comparing the genomes of species from different microhabitats helps explain which genes account for their resistance.',
  'pin.tokio.location': 'Tokyo, Japan',
  'pin.tokio.title': 'The Dsup protein',
  'pin.tokio.desc': 'Japan is one of the key centres for studying Ramazzottius varieornatus, the tardigrade in which the Dsup protein — which shields DNA from radiation — was described.',
  'pin.sidney.location': 'Sydney, Australia',
  'pin.sidney.title': 'Coastal biodiversity',
  'pin.sidney.desc': 'Coastal and intertidal zones hide tardigrade species that are still barely described.',
};

export const LANGUAGES = [
  { code: 'es', short: 'ES', label: 'Español', locale: 'es-CO', dict: es },
  { code: 'es-ES', short: 'CAS', label: 'Castellano', locale: 'es-ES', dict: esES },
  { code: 'en', short: 'EN', label: 'English', locale: 'en-US', dict: en },
];

const STORAGE_KEY = 'rq-lang';
const listeners = new Set();

function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch { /* almacenamiento bloqueado */ }
  const nav = (navigator.language || 'es').toLowerCase();
  if (nav === 'es-es') return 'es-ES';
  if (nav.startsWith('es')) return 'es';
  return 'en';
}

let current = LANGUAGES.find((l) => l.code === detectLanguage()) || LANGUAGES[0];

export const getLang = () => current;

export function t(key, vars) {
  let str = current.dict[key] ?? es[key] ?? key;
  if (vars) Object.entries(vars).forEach(([k, v]) => { str = str.replaceAll(`{${k}}`, v); });
  return str;
}

export function onLangChange(cb) {
  listeners.add(cb);
}

export function setLang(code) {
  const next = LANGUAGES.find((l) => l.code === code);
  if (!next || next === current) return;
  current = next;
  try { localStorage.setItem(STORAGE_KEY, code); } catch { /* ignore */ }
  applyTranslations();
  listeners.forEach((cb) => cb(current));
}

// data-i18n="clave"            → textContent
// data-i18n-html="clave"       → innerHTML (solo cadenas propias, nunca del usuario)
// data-i18n-attr="attr:clave;…" → atributos (placeholder, aria-label…)
export function applyTranslations(root = document) {
  document.documentElement.lang = current.code;
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.desc'));

  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const text = t(el.dataset.i18n);
    if (el.hasAttribute('data-split')) {
      if (el.dataset.splitText !== text && window.__splitTitle) window.__splitTitle(el, text);
    } else {
      el.textContent = text;
    }
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    const active = btn.dataset.langBtn === current.code;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}
