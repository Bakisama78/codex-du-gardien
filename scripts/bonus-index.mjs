// Version courte des bonus pour la recherche du site : mots-clés, mods, attributs d'arme et d'origine.
// Lit src/data/bonus.json, écrit src/data/bonus-noms.json. Lancé à la fin de « npm run bonus ».
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const { bonus } = JSON.parse(fs.readFileSync(path.join(DATA, 'bonus.json'), 'utf8'));
const genre = (b) => (b.cat === 'mod' ? 'mod' : b.cat === 'attribut' ? 'attribut' : b.cat === 'origine' ? 'origine' : b.genre === 'Mot-clé' ? 'effet' : null);
/** Les deux premiers chiffres d'une fiche : la réponse se lit dès la recherche. */
const resume = (b) => b.effets.filter((e) => e.v).slice(0, 2).map((e) => `${e.e} : ${e.v}`).join(' ; ') || b.effets[0]?.e || '';
const noms = bonus.map((b) => [b, genre(b)]).filter(([, g]) => g).map(([b, g]) => [b.nom, b.nomEn.replace(/^\*/, ''), g, b.element ?? null, resume(b)]);
fs.writeFileSync(path.join(DATA, 'bonus-noms.json'), JSON.stringify(noms));
console.log(`src/data/bonus-noms.json : ${noms.length} noms, ${Math.round(fs.statSync(path.join(DATA, 'bonus-noms.json')).size / 1024)} Ko`);
