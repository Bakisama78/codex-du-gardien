import { Fragment } from 'react/jsx-runtime';

/** Espaces insécables du français : « 30 % », « salle : », « « mot » » ne se coupent plus en fin de ligne. */
export const typo = (s: string) => s.replace(/ ([%:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

const A_SOIGNER = / [%:;!?»]|« /;
const TEL_QUEL = new Set<unknown>(['option', 'textarea', 'script', 'style']);
const soigner = (x: unknown) => (typeof x === 'string' && A_SOIGNER.test(x) ? typo(x) : x);

/** Soigne les textes posés directement dans une balise. Les composants reçoivent les leurs tels quels. */
export function soignerTextes<P>(type: unknown, props: P): P {
  if ((typeof type !== 'string' && type !== Fragment) || TEL_QUEL.has(type)) return props;
  const { children } = props as { children?: unknown };
  if (typeof children === 'string') return A_SOIGNER.test(children) ? { ...props, children: typo(children) } : props;
  if (Array.isArray(children) && children.some((x) => typeof x === 'string' && A_SOIGNER.test(x))) return { ...props, children: children.map(soigner) };
  return props;
}
