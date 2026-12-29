
/** Texte de fiche où les noms du jeu sont écrits entre accolades : « {Caresse du ver divin} monte… ». */
export function RichText({ text }: { text: string }) {
  return <>{text.split(/(\{[^}]+\})/).map((p, i) => (p.startsWith('{') ? <span key={i} className="font-semibold text-ink">{p.slice(1, -1)}</span> : p))}</>;
}
export const plainText = (t: string) => t.replace(/[{}]/g, '');
