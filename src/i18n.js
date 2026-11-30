/* =========================================================
   Traducciones — Español (Latinoamérica), Castellano (España), English
   ========================================================= */

const TERMINAL_ES = `<span class="c">// páramo de Chingaza · musgo Sphagnum</span>
<span class="k">await</span> muestra.<span class="f">registrar</span>({
  especie:   <span class="s">"Ramazzottius varieornatus"</span>,
  origen:    <span class="s">"bogota"</span>,
  estado:    <span class="s">"tun"</span>,        <span class="c">// criptobiosis</span>
  humedad:   <span class="n">0.8</span>,          <span class="c">// %</span>
  radiacion: <span class="n">4000</span>,         <span class="c">// Gy</span>
});

<span class="c">// rehidratación · 24 h</span>
<span class="ok">✓ viabilidad        92 %</span>
<span class="ok">✓ integridad ADN    intacta</span>
<span class="warn">● proteína Dsup     sobreexpresada</span>`;

const TERMINAL_EN = `<span class="c">// Chingaza páramo · Sphagnum moss</span>
<span class="k">await</span> sample.<span class="f">register</span>({
  species:   <span class="s">"Ramazzottius varieornatus"</span>,
  origin:    <span class="s">"bogota"</span>,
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
  'fact.1': 'temperatura mínima',
  'fact.2': 'temperatura máxima',
  'fact.3': 'radiación tolerada',
  'fact.4': 'sin agua, en latencia',
  'fact.4v': '30 años',

  'impacto.eyebrow': '01 — Impacto',
  'impacto.title': 'Impacto real',
  'impacto.lead': 'Cada línea parte de una pregunta concreta: qué le permite a un tardígrado sobrevivir a lo que ningún otro organismo resiste, y cómo podría aplicarse esa respuesta fuera del laboratorio.',
  'card1.title': 'Biotecnología',
  'card1.text': 'Las proteínas de desecación (Dsup, CAHS) que protegen el ADN de los tardígrados inspiran bioconservantes estables sin refrigeración.',
  'card1.tag3': 'bioconservantes',
  'card2.title': 'Ciencia de la vida',
  'card2.text': 'Estudiamos el estado de criptobiosis a nivel celular para entender los límites reales de la vida y su posible aplicación en medicina regenerativa.',
  'card2.tag1': 'criptobiosis',
  'card2.tag2': 'medicina regenerativa',
  'card3.title': 'Cambio climático',
  'card3.text': 'Exploramos cómo la tolerancia térmica de las especies extremófilas podría inspirar cultivos resistentes a la sequía y al calor extremo.',
  'card3.tag1': 'sequía',
  'card3.tag2': 'tolerancia térmica',

  'metodo.eyebrow': '02 — Método',
  'metodo.title': 'Cada muestra, trazable',
  'metodo.lead': 'Así se estudia a un tardígrado: se recoge en musgos, páramos y costas, se lleva al estado de latencia y se mide qué sobrevive. Cada ejemplar queda registrado con su origen, su condición y su resultado.',
  'step1.title': 'Recolección',
  'step1.text': 'Musgo y líquenes de microhábitats extremos.',
  'step2.title': 'Estrés controlado',
  'step2.text': 'Desecación, frío, calor y radiación en cámara.',
  'step3.title': 'Rehidratación y lectura',
  'step3.text': 'Viabilidad, daño al ADN y proteínas expresadas.',
  'terminal.file': 'registro/muestra-0847.js',
  'terminal.status': 'viable',
  'terminal.code': TERMINAL_ES,

  'mapa.eyebrow': '03 — Mapa',
  'mapa.title': 'Un mapa abierto',
  'mapa.lead': 'RetardinasQ es un proyecto creado por dos estudiantes, sin ánimo de lucro. No tenemos convenios con laboratorios ni instituciones: reunimos información pública sobre dónde y cómo se estudian los tardígrados en el mundo para contarla de forma clara. Toca un punto del globo para saber más.',
  'globe.file': 'mapa/puntos-de-estudio',
  'globe.status': '9 puntos',
  'globe.hint.drag': '<kbd>clic der.</kbd> + arrastra para girar',
  'globe.hint.click': '<kbd>clic</kbd> en un punto para ver el detalle',
  'globe.hint.dragTouch': '<kbd>desliza</kbd> de lado para girar',
  'globe.hint.clickTouch': '<kbd>toca</kbd> un punto para ver el detalle',
  'stat.1': 'puntos en el mapa',
  'stat.2': 'estudiantes fundadores',
  'stat.3': 'líneas de estudio',
  'stat.4': 'especies descritas',
  'pin.note': 'Fuente: literatura científica pública',

  'colab.eyebrow': '04 — Colaborar',
  'colab.title': 'Sé parte del futuro',
  'colab.lead': 'Estudiantes, docentes y curiosos: cuéntanos cómo quieres participar y te escribimos. Es un proyecto gratuito y sin ánimo de lucro.',
  'check.1': 'Aportar ideas, datos o correcciones',
  'check.2': 'Proponer temas para divulgar',
  'check.3': 'Apoyar el proyecto con tiempo o difusión',
  'check.4': 'Llevar la ciencia a colegios, museos y comunidad',

  'form.name': 'Nombre completo',
  'form.namePh': 'Ej. Ana Torres',
  'form.email': 'Correo electrónico',
  'form.emailPh': 'ana@correo.com',
  'form.inst': 'Institución o colegio',
  'form.instPh': 'Universidad, colegio u organización',
  'form.type': 'Tipo de colaboración',
  'form.typePh': 'Selecciona una opción',
  'form.opt.investigacion': 'Ideas o investigación',
  'form.opt.datos': 'Datos o correcciones',
  'form.opt.financiamiento': 'Apoyo al proyecto',
  'form.opt.difusion': 'Difusión y comunidad',
  'form.opt.otro': 'Otro',
  'form.file': 'Material de respaldo',
  'form.optional': '(opcional)',
  'form.fileAria': 'Subir material de respaldo',
  'form.drop': 'Arrastra un archivo aquí o <span class="text-neon underline underline-offset-4 decoration-neon/40">haz clic para subirlo</span>',
  'form.dropHint': 'PDF · DOC · PNG · JPG — máx. 10 MB',
  'form.removeFile': 'Quitar archivo',
  'form.terms': 'Acepto los términos de colaboración y el tratamiento de mis datos.',
  'form.submit': 'Enviar solicitud',
  'form.sending': 'Enviando…',
  'form.errEmail': 'Revisa el correo electrónico.',
  'form.errFields': 'Completa todos los campos y acepta los términos.',
  'form.ok': 'Solicitud enviada. Te contactaremos pronto.',
  'form.fail': 'No pudimos enviar el formulario. Intenta de nuevo.',
  'toast.ok': 'Solicitud enviada correctamente.',
  'toast.fail': 'Sin conexión con el servidor. Intenta de nuevo.',
  'toast.badFormat': 'Formato no compatible. Usa PDF, Word o imagen.',
  'toast.tooBig': '"{name}" supera el límite de 10 MB.',
  'toast.fileReady': 'Archivo listo: {name}',
  'toast.close': 'Cerrar notificación',
  'modal.close': 'Cerrar',

  'footer.tagline': 'Divulgación sobre la biología de los tardígrados y lo que puede enseñarnos sobre biotecnología, medicina y clima.',
  'footer.about': 'Proyecto creado por dos estudiantes, sin ánimo de lucro.',
  'footer.dev': 'Web desarrollada por Yesid Moreno — Morpe',
  'footer.explore': 'Explorar',
  'footer.participate': 'Participar',
  'footer.collab': 'Colaborar',
  'footer.write': 'Escríbenos',
  'footer.rights': 'RetardinasQ · Proyecto estudiantil sin ánimo de lucro.',

  'chat.title': 'Asistente RetardinasQ',
  'chat.minimize': 'Minimizar chat',
  'chat.placeholder': 'Escribe tu mensaje…',
  'chat.inputAria': 'Mensaje para el asistente',
  'chat.send': 'Enviar mensaje',
  'chat.open': 'Abrir asistente virtual',
  'chat.greeting': 'Hola. Soy el asistente de RetardinasQ. ¿En qué puedo ayudarte?',
  'chat.reply1': 'Gracias por escribir. Las dos personas detrás de RetardinasQ revisarán tu mensaje pronto.',
  'chat.reply2': 'Buena pregunta — la anotamos para el proyecto.',
  'chat.reply3': 'Mientras tanto, la sección "Impacto real" tiene más contexto sobre nuestras líneas de trabajo.',

  'pin.bogota.location': 'Bogotá, Colombia',
  'pin.bogota.title': 'Tardígrados de páramo',
  'pin.bogota.desc': 'Los musgos de los páramos andinos albergan tardígrados que soportan ciclos extremos de frío y deshidratación. Es el punto de partida del proyecto.',
  'pin.cdmx.location': 'Ciudad de México, México',
  'pin.cdmx.title': 'Proteínas que protegen el ADN',
  'pin.cdmx.desc': 'Las proteínas Dsup y CAHS se estudian en todo el mundo como base para conservar material biológico sin refrigeración.',
  'pin.saopaulo.location': 'São Paulo, Brasil',
  'pin.saopaulo.title': 'Tolerancia al calor',
  'pin.saopaulo.desc': 'Cómo resisten los tardígrados el calor extremo y qué ideas aporta eso al diseño de cultivos más resilientes.',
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
  'mapa.lead': 'RetardinasQ es un proyecto creado por dos estudiantes, sin ánimo de lucro. No tenemos convenios con laboratorios ni instituciones: recopilamos información pública sobre dónde y cómo se estudian los tardígrados en el mundo para contarla de forma clara. Pulsa un punto del globo para saber más.',
  'globe.hint.clickTouch': '<kbd>pulsa</kbd> un punto para ver el detalle',
  'colab.lead': 'Estudiantes, profesores y curiosos: contadnos cómo queréis participar y os escribimos. Es un proyecto gratuito y sin ánimo de lucro.',
  'check.4': 'Llevar la ciencia a colegios, institutos, museos y barrios',
  'form.emailPh': 'ana@correo.es',
  'form.inst': 'Centro de estudios',
  'form.instPh': 'Universidad, instituto u organización',
  'form.typePh': 'Elige una opción',
  'form.fail': 'No hemos podido enviar el formulario. Inténtalo de nuevo.',
  'form.ok': 'Solicitud enviada. Nos pondremos en contacto contigo pronto.',
  'toast.fail': 'Sin conexión con el servidor. Inténtalo de nuevo.',
  'footer.write': 'Escribidnos',
  'chat.reply2': 'Buena pregunta: la apuntamos para el proyecto.',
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
  'fact.1': 'minimum temperature',
  'fact.2': 'maximum temperature',
  'fact.3': 'radiation tolerated',
  'fact.4': 'without water, dormant',
  'fact.4v': '30 years',

  'impacto.eyebrow': '01 — Impact',
  'impacto.title': 'Real impact',
  'impacto.lead': 'Each line starts from a concrete question: what lets a tardigrade survive what no other organism can, and how that answer could be applied outside the lab.',
  'card1.title': 'Biotechnology',
  'card1.text': 'The desiccation proteins (Dsup, CAHS) that protect tardigrade DNA inspire biopreservatives that stay stable without refrigeration.',
  'card1.tag3': 'biopreservatives',
  'card2.title': 'Life science',
  'card2.text': 'We look at cryptobiosis at the cellular level to understand the real limits of life and its possible use in regenerative medicine.',
  'card2.tag1': 'cryptobiosis',
  'card2.tag2': 'regenerative medicine',
  'card3.title': 'Climate change',
  'card3.text': 'We explore how the heat tolerance of extremophile species could inspire crops that resist drought and extreme heat.',
  'card3.tag1': 'drought',
  'card3.tag2': 'heat tolerance',

  'metodo.eyebrow': '02 — Method',
  'metodo.title': 'Every sample, traceable',
  'metodo.lead': 'This is how a tardigrade is studied: it is collected from moss, páramos and coasts, brought into dormancy, and then measured to see what survives. Each specimen is logged with its origin, its condition and its result.',
  'step1.title': 'Collection',
  'step1.text': 'Moss and lichens from extreme microhabitats.',
  'step2.title': 'Controlled stress',
  'step2.text': 'Desiccation, cold, heat and radiation in a chamber.',
  'step3.title': 'Rehydration and readout',
  'step3.text': 'Viability, DNA damage and expressed proteins.',
  'terminal.file': 'log/sample-0847.js',
  'terminal.status': 'viable',
  'terminal.code': TERMINAL_EN,

  'mapa.eyebrow': '03 — Map',
  'mapa.title': 'An open map',
  'mapa.lead': 'RetardinasQ is a non-profit project created by two students. We have no agreements with labs or institutions: we gather public information about where and how tardigrades are studied around the world and explain it clearly. Tap a point on the globe to learn more.',
  'globe.file': 'map/study-points',
  'globe.status': '9 points',
  'globe.hint.drag': '<kbd>right-click</kbd> + drag to rotate',
  'globe.hint.click': '<kbd>click</kbd> a point to see details',
  'globe.hint.dragTouch': '<kbd>swipe</kbd> sideways to rotate',
  'globe.hint.clickTouch': '<kbd>tap</kbd> a point to see details',
  'stat.1': 'points on the map',
  'stat.2': 'student founders',
  'stat.3': 'lines of study',
  'stat.4': 'described species',
  'pin.note': 'Source: public scientific literature',

  'colab.eyebrow': '04 — Get involved',
  'colab.title': 'Be part of the future',
  'colab.lead': 'Students, teachers and curious minds: tell us how you would like to take part and we will get back to you. The project is free and non-profit.',
  'check.1': 'Share ideas, data or corrections',
  'check.2': 'Suggest topics to explain',
  'check.3': 'Support the project with time or by spreading the word',
  'check.4': 'Bring science to schools, museums and the community',

  'form.name': 'Full name',
  'form.namePh': 'e.g. Ana Torres',
  'form.email': 'Email',
  'form.emailPh': 'ana@email.com',
  'form.inst': 'School or institution',
  'form.instPh': 'University, school or organization',
  'form.type': 'Type of collaboration',
  'form.typePh': 'Choose an option',
  'form.opt.investigacion': 'Ideas or research',
  'form.opt.datos': 'Data or corrections',
  'form.opt.financiamiento': 'Supporting the project',
  'form.opt.difusion': 'Outreach and community',
  'form.opt.otro': 'Other',
  'form.file': 'Supporting material',
  'form.optional': '(optional)',
  'form.fileAria': 'Upload supporting material',
  'form.drop': 'Drag a file here or <span class="text-neon underline underline-offset-4 decoration-neon/40">click to upload</span>',
  'form.dropHint': 'PDF · DOC · PNG · JPG — max. 10 MB',
  'form.removeFile': 'Remove file',
  'form.terms': 'I accept the collaboration terms and the processing of my data.',
  'form.submit': 'Send request',
  'form.sending': 'Sending…',
  'form.errEmail': 'Please check the email address.',
  'form.errFields': 'Fill in every field and accept the terms.',
  'form.ok': 'Request sent. We will be in touch soon.',
  'form.fail': 'We could not send the form. Please try again.',
  'toast.ok': 'Request sent successfully.',
  'toast.fail': 'No connection to the server. Please try again.',
  'toast.badFormat': 'Unsupported format. Use PDF, Word or an image.',
  'toast.tooBig': '"{name}" is larger than 10 MB.',
  'toast.fileReady': 'File ready: {name}',
  'toast.close': 'Close notification',
  'modal.close': 'Close',

  'footer.tagline': 'Explaining tardigrade biology and what it can teach us about biotechnology, medicine and climate.',
  'footer.about': 'A non-profit project created by two students.',
  'footer.dev': 'Website built by Yesid Moreno — Morpe',
  'footer.explore': 'Explore',
  'footer.participate': 'Take part',
  'footer.collab': 'Get involved',
  'footer.write': 'Write to us',
  'footer.rights': 'RetardinasQ · Non-profit student project.',

  'chat.title': 'RetardinasQ assistant',
  'chat.minimize': 'Minimize chat',
  'chat.placeholder': 'Type your message…',
  'chat.inputAria': 'Message for the assistant',
  'chat.send': 'Send message',
  'chat.open': 'Open virtual assistant',
  'chat.greeting': 'Hi. I am the RetardinasQ assistant. How can I help you?',
  'chat.reply1': 'Thanks for writing. The two people behind RetardinasQ will read your message soon.',
  'chat.reply2': 'Good question — we have noted it for the project.',
  'chat.reply3': 'In the meantime, the "Real impact" section has more context about what we work on.',

  'pin.bogota.location': 'Bogotá, Colombia',
  'pin.bogota.title': 'Páramo tardigrades',
  'pin.bogota.desc': 'The mosses of the Andean páramos are home to tardigrades that endure extreme cycles of cold and dehydration. This is where the project started.',
  'pin.cdmx.location': 'Mexico City, Mexico',
  'pin.cdmx.title': 'Proteins that protect DNA',
  'pin.cdmx.desc': 'Dsup and CAHS proteins are studied worldwide as a basis for preserving biological material without refrigeration.',
  'pin.saopaulo.location': 'São Paulo, Brazil',
  'pin.saopaulo.title': 'Heat tolerance',
  'pin.saopaulo.desc': 'How tardigrades withstand extreme heat, and what ideas that offers for designing more resilient crops.',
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
