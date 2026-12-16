import { deleteAccountErrorMessage, isDeleteConfirmed } from '../account';
import { qrPayload, shortCode } from '../qr';

const TOKEN = '3f2a9c1e-7b44-4d6a-9e10-5c8a2b7d4f31';

describe('código QR de la reserva (HU-11)', () => {
  it('el contenido lleva el token de la reserva (único por reserva)', () => expect(qrPayload(TOKEN)).toBe(`myhandgym:${TOKEN}`));
  it('dos reservas distintas dan QR distintos', () => expect(qrPayload(TOKEN)).not.toBe(qrPayload('aaaaaaaa-7b44-4d6a-9e10-5c8a2b7d4f31')));
  it('el código corto son 8 caracteres en mayúsculas', () => expect(shortCode(TOKEN)).toBe('2B7D4F31'));
});

describe('eliminar cuenta (HU-16)', () => {
  it('solo se habilita al escribir ELIMINAR exacto (CA3)', () => {
    expect(isDeleteConfirmed('ELIMINAR')).toBe(true);
    expect(isDeleteConfirmed('  ELIMINAR ')).toBe(true);
  });
  it('rechaza minúsculas, palabras parecidas y vacío', () => {
    expect(isDeleteConfirmed('eliminar')).toBe(false);
    expect(isDeleteConfirmed('ELIMINA')).toBe(false);
    expect(isDeleteConfirmed('')).toBe(false);
  });
  it('errores: sin sesión, sin conexión y genérico dicen que la cuenta sigue (CA7)', () => {
    expect(deleteAccountErrorMessage({ code: '28000' })).toContain('sesión expiró');
    expect(deleteAccountErrorMessage({ message: 'Network request failed' })).toContain('no se eliminó');
    expect(deleteAccountErrorMessage({ message: 'boom' })).toContain('Sigue activa');
  });
});
