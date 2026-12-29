// Publie le site sur GitHub Pages : construit dist/ pour le sous-dossier /<dépôt>/ et pousse dist/ sur la branche gh-pages.
// Prérequis : un dépôt GitHub en remote « origin » et les images générées (npm run fetch-images).
// La clé Bungie n'est jamais incluse : seul dist/ (code navigateur + images) est publié.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const sh = (cmd, cwd = ROOT) => execSync(cmd, { cwd, stdio: 'inherit' });
const out = (cmd, cwd = ROOT) => execSync(cmd, { cwd, encoding: 'utf8' }).trim();

const remote = out('git remote get-url origin');
const repo = remote.replace(/\.git$/, '').split(/[/:]/).pop();
const base = `/${repo}/`;

if (!fs.existsSync(path.join(ROOT, 'public', 'images'))) {
  console.error('Images absentes : lance d\'abord « npm run fetch-images ».');
  process.exit(1);
}

console.log(`Construction pour ${base}…`);
sh('npx tsc -b');
sh(`npx vite build --base=${base}`);

// GitHub Pages ne connaît pas les routes du site : 404.html renvoie vers l'appli, qui affiche la bonne page.
fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

// Garde-fou : rien qui ressemble à la clé API dans ce qui part en ligne.
const key = (() => {
  for (const f of ['.env', 'codeapibungie.env']) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) {
      const m = fs.readFileSync(p, 'utf8').match(/BUNGIE_API_KEY\s*=\s*["']?([^"'\s]+)/);
      if (m) return m[1];
    }
  }
  return null;
})();
if (key) {
  for (const f of fs.readdirSync(path.join(DIST, 'assets'))) {
    if (fs.readFileSync(path.join(DIST, 'assets', f), 'utf8').includes(key)) {
      console.error(`Clé API trouvée dans ${f} : publication annulée.`);
      process.exit(1);
    }
  }
}

const name = out('git config user.name');
const email = out('git config user.email');
fs.rmSync(path.join(DIST, '.git'), { recursive: true, force: true });
// L'historique de la publication est gardé dans .cache : seuls les fichiers changés sont renvoyés à GitHub.
const DEPOT = path.join(ROOT, '.cache', 'gh-pages.git');
const git = `git --git-dir="${DEPOT}" --work-tree="${DIST}" -c core.autocrlf=false -c gc.auto=0 -c user.name="${name}" -c user.email="${email}"`;
if (!fs.existsSync(DEPOT)) sh(`git init -q --bare -b gh-pages "${DEPOT}"`);
sh(`${git} add -A`, DIST);
sh(`${git} commit -q --allow-empty -m "Publication du site"`, DIST);
sh(`${git} push -f "${remote}" gh-pages`, DIST);

const owner = remote.replace(/\.git$/, '').split(/[/:]/).slice(-2, -1)[0];
console.log(`\nPublié sur la branche gh-pages. Adresse : https://${owner.toLowerCase()}.github.io/${repo}/`);
