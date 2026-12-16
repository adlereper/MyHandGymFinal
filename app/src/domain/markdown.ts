// Interpreta el Markdown sencillo de los documentos de la app (títulos, listas, citas, tablas y negritas).
export type Block =
  | { type: 'h1' | 'h2' | 'h3' | 'quote' | 'bullet' | 'row' | 'p'; text: string };

const isTableSeparator = (line: string) => /^\|[\s:|-]+\|?$/.test(line.trim());

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of source.split('\n')) {
    const line = raw.trimEnd();
    if (line.trim() === '' || isTableSeparator(line)) continue;
    if (line.startsWith('### ')) blocks.push({ type: 'h3', text: line.slice(4) });
    else if (line.startsWith('## ')) blocks.push({ type: 'h2', text: line.slice(3) });
    else if (line.startsWith('# ')) blocks.push({ type: 'h1', text: line.slice(2) });
    else if (line.startsWith('> ')) blocks.push({ type: 'quote', text: line.slice(2) });
    else if (line.startsWith('- ')) blocks.push({ type: 'bullet', text: line.slice(2) });
    else if (line.startsWith('|')) blocks.push({ type: 'row', text: line.split('|').slice(1, -1).map((c) => c.trim()).join('  ·  ') });
    else blocks.push({ type: 'p', text: line });
  }
  return blocks;
}

/** Parte un texto en tramos normales y en negrita (**así**). */
export function splitBold(text: string): { text: string; bold: boolean }[] {
  return text.split(/\*\*(.+?)\*\*/g).map((t, i) => ({ text: t, bold: i % 2 === 1 })).filter((s) => s.text !== '');
}
