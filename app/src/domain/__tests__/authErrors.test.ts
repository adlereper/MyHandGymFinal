import { authErrorMessage } from '../authErrors';

describe('mensajes de error de autenticación', () => {
  it('correo repetido (HU-01 CA2)', () => expect(authErrorMessage({ code: 'user_already_exists' }, 'signUp')).toBe('Este correo ya está registrado'));
  it('credenciales incorrectas sin decir cuál falló (HU-02 CA2)', () =>
    expect(authErrorMessage({ code: 'invalid_credentials' })).toBe('Correo o contraseña incorrectos'));
  it('contraseña actual incorrecta al cambiarla (HU-03 CA2)', () =>
    expect(authErrorMessage({ code: 'invalid_credentials' }, 'changePassword')).toBe('La contraseña actual no es correcta'));
  it('sin conexión (HU-01 CA4)', () =>
    expect(authErrorMessage({ name: 'AuthRetryableFetchError', message: 'Network request failed' })).toBe('Sin conexión. Revisa tu internet e inténtalo de nuevo.'));
  it('contraseña igual a la actual', () => expect(authErrorMessage({ code: 'same_password' }, 'changePassword')).toContain('distinta'));
  it('error desconocido no filtra detalles técnicos', () => expect(authErrorMessage({ message: 'pg: relation x' })).toContain('Algo salió mal. Inténtalo de nuevo.'));
});
