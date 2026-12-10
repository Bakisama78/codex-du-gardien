import fs from 'node:fs';
// Lit BUNGIE_API_KEY depuis l'environnement, .env, ou codeapibungie.env (jamais affichée).
export function getApiKey() {
  if (process.env.BUNGIE_API_KEY) return process.env.BUNGIE_API_KEY.trim();
  for (const f of ['.env', 'codeapibungie.env']) {
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(/^\s*BUNGIE_API_KEY\s*=\s*["']?([^"'\r\n]+)/m);
    if (m) return m[1].trim();
  }
  throw new Error('BUNGIE_API_KEY introuvable (.env ou codeapibungie.env).');
}
