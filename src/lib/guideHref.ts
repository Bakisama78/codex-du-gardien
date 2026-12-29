/** Adresse du guide d'un raid ou d'un donjon, et d'une de ses étapes (module léger, utilisable partout). */
export const guideHref = (slug: string, etape?: string) => `/raids-et-donjons/${slug}${etape ? `#${etape}` : ''}`;
