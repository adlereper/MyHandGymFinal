import { documents } from '@/content/documents';

import { parseMarkdown, splitBold } from '../markdown';

describe('lector de documentos', () => {
  it('reconoce títulos, listas, citas y párrafos', () => {
    expect(parseMarkdown('# Título\n\n## Sub\n- punto\n> aviso\ntexto')).toEqual([
      { type: 'h1', text: 'Título' }, { type: 'h2', text: 'Sub' }, { type: 'bullet', text: 'punto' }, { type: 'quote', text: 'aviso' }, { type: 'p', text: 'texto' },
    ]);
  });
  it('convierte una tabla en filas legibles y omite la línea separadora', () => {
    const b = parseMarkdown('| Paquete | Precio |\n|---|---|\n| 5 créditos | 35,00 |');
    expect(b).toEqual([{ type: 'row', text: 'Paquete  ·  Precio' }, { type: 'row', text: '5 créditos  ·  35,00' }]);
  });
  it('separa las negritas', () => expect(splitBold('hola **mundo** fin')).toEqual([{ text: 'hola ', bold: false }, { text: 'mundo', bold: true }, { text: ' fin', bold: false }]));
  it('texto vacío no genera bloques', () => expect(parseMarkdown('\n\n')).toEqual([]));
});

describe.each(documents.map((d) => [d.title, d.body]))('documento "%s" se interpreta sin restos de Markdown', (_title, body) => {
  const blocks = parseMarkdown(body);
  it('empieza con un título', () => expect(blocks[0].type).toBe('h1'));
  it('no quedan símbolos sin interpretar al inicio de ningún bloque', () => blocks.forEach((b) => expect(b.text).not.toMatch(/^(#|>|-\s|\|)/)));
  it('no quedan marcas de negrita sueltas', () => blocks.forEach((b) => splitBold(b.text).forEach((s) => expect(s.text).not.toContain('**'))));
  it('no quedan filas de separador de tabla', () => blocks.forEach((b) => expect(b.text).not.toMatch(/^[-|:\s]+$/)));
});
