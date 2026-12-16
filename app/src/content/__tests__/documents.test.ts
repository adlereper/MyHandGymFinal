import { documents, getDocument, LEGAL_VERSION } from '../documents';

describe('información y políticas (HU-15)', () => {
  it('hay exactamente 6 documentos con los títulos del requisito (CA1)', () =>
    expect(documents.map((d) => d.title)).toEqual([
      'Cómo funcionan los créditos',
      'Política de cancelación',
      'Preguntas frecuentes',
      'Términos y condiciones',
      'Política de privacidad',
      'Acerca de MyHandGym',
    ]));
  it('los enlaces son únicos y cada documento se encuentra por su enlace', () => {
    const slugs = documents.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach((s) => expect(getDocument(s)?.slug).toBe(s));
  });
  it('un enlace desconocido no devuelve nada (pantalla "no encontramos este documento")', () => expect(getDocument('no-existe')).toBeUndefined());
  it('todos traen texto, resumen y fecha de última actualización (CA2)', () => {
    documents.forEach((d) => {
      expect(d.body.length).toBeGreaterThan(200);
      expect(d.summary.length).toBeGreaterThan(10);
      expect(d.body).toMatch(/Última actualización: \d{4}-\d{2}-\d{2}/);
    });
  });
  it('todos indican que es un proyecto académico ficticio con pago simulado (CA5, RN-28)', () =>
    documents.forEach((d) => expect(d.body).toContain('Proyecto académico ficticio')));
  it('los documentos legales usan la misma fecha que se guarda al aceptar (RN-26)', () =>
    ['terminos', 'privacidad'].forEach((s) => expect(getDocument(s)?.body).toContain(`Última actualización: ${LEGAL_VERSION}`)));
});

describe('los textos no prometen lo que la app no hace', () => {
  const all = documents.map((d) => d.body.toLowerCase()).join('\n');
  it('no mencionan la lista de espera (descartada)', () => expect(all).not.toContain('lista de espera'));
  it('no mencionan una página web pública ni Google Play', () => {
    expect(all).not.toContain('página pública');
    expect(all).not.toContain('google play');
  });
  it('explican cómo eliminar la cuenta desde la app (HU-16)', () => expect(getDocument('privacidad')?.body).toContain('Perfil > Eliminar cuenta'));
  it('la política de privacidad aclara que no se envían datos a proveedores externos de IA', () =>
    expect(getDocument('privacidad')?.body).toContain('no se envían tus datos a ningún proveedor externo de IA'));
  it('las preguntas frecuentes explican cómo mostrar el QR (HU-11)', () => expect(getDocument('faq')?.body).toContain('código QR'));
  it('los precios coinciden con el caso de negocio (RN-01)', () => {
    const c = getDocument('creditos')?.body ?? '';
    ['8,00', '35,00', '60,00', '110,00', '5,50'].forEach((p) => expect(c).toContain(p));
  });
});
