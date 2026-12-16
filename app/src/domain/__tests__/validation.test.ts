import { isValidEmail, normalizeEmail, passwordProblems } from '../validation';

describe('RN-20 contraseña', () => {
  it('acepta 8+ caracteres con letra y número', () => expect(passwordProblems('Gimnasio1')).toEqual([]));
  it('rechaza menos de 8 caracteres', () => expect(passwordProblems('Ab1')).toContain('Mínimo 8 caracteres'));
  it('exige un número', () => expect(passwordProblems('SoloLetras')).toEqual(['Al menos un número']));
  it('exige una letra', () => expect(passwordProblems('12345678')).toEqual(['Al menos una letra']));
  it('lista todos los requisitos que faltan', () => expect(passwordProblems('')).toHaveLength(3));
  it('acepta letras con tilde y ñ', () => expect(passwordProblems('contraseña9')).toEqual([]));
});

describe('RN-19 correo', () => {
  it('valida un correo normal', () => expect(isValidEmail('ana@correo.com')).toBe(true));
  it('rechaza sin arroba', () => expect(isValidEmail('ana.correo.com')).toBe(false));
  it('rechaza sin dominio', () => expect(isValidEmail('ana@')).toBe(false));
  it('normaliza mayúsculas y espacios', () => expect(normalizeEmail('  Ana@Correo.COM ')).toBe('ana@correo.com'));
});
