// Genera src/content/documents.ts a partir de docs/contenido/*.md. Ejecutar: node scripts/build-content.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const docs = [
  ['creditos', 'Cómo funcionan los créditos'],
  ['cancelacion', 'Política de cancelación'],
  ['faq', 'Preguntas frecuentes'],
  ['terminos', 'Términos y condiciones'],
  ['privacidad', 'Política de privacidad'],
  ['acerca', 'Acerca de MyHandGym'],
];
const entries = docs.map(([slug, title]) => {
  const body = readFileSync(new URL(`../../docs/contenido/${slug}.md`, import.meta.url), 'utf8');
  return `  { slug: '${slug}', title: ${JSON.stringify(title)}, body: ${JSON.stringify(body)} },`;
});
const out = `// GENERADO por scripts/build-content.mjs. No editar a mano: edita docs/contenido/*.md.
export const LEGAL_VERSION = '2026-12-13';

export type AppDocument = { slug: string; title: string; body: string };

export const documents: AppDocument[] = [
${entries.join('\n')}
];

export function getDocument(slug: string): AppDocument | undefined {
  return documents.find((d) => d.slug === slug);
}
`;
writeFileSync(new URL('../src/content/documents.ts', import.meta.url), out);
console.log('src/content/documents.ts generado con', docs.length, 'documentos');
