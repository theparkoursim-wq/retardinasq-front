/* Qué respuesta de la página corresponde a una pregunta. Sin red y sin IA. */

const TOPICS = [
  ['chat.a.dsup', /dsup|protein|\badn\b|\bdna\b|\bgen(es|oma|ome)?\b/],
  ['chat.a.space', /espacio|space|vacio|vacuum|orbita|orbit/],
  ['chat.a.radiation', /radiaci|radiation|rayos|x-?ray|gamma|\bgy\b|nuclear/],
  ['chat.a.heat', /calor|calient|heat|\bhot\b|temperatura|temperature|hervi|boil|quem|burn/],
  ['chat.a.cold', /frio|cold|congel|froz|freez|hielo|\bice\b/],
  ['chat.a.tun', /agua|water|\bsec[oa]s?\b|sequia|\bdry|drought|criptobio|cryptobio|latenc|dorman|\btun\b|anhidro|anhydro/],
  ['chat.a.species', /especie|species|donde viven|where do they live|cuant[oa]s (hay|tardi)|how many/],
  ['chat.a.who', /quien|\bwho\b|proyecto|project|estudiantes|students|contact|codigo|\bcode\b/],
];

export function findAnswer(question) {
  const plain = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return TOPICS.find(([, words]) => words.test(plain))?.[0] ?? 'chat.none';
}
