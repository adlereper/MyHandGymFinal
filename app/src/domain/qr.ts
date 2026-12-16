const PREFIX = 'myhandgym:';

/** Texto que lleva el QR de una reserva: único por reserva (viene de `qr_token`). */
export function qrPayload(token: string): string {
  return `${PREFIX}${token}`;
}

/** Código corto legible para dictarlo si el QR no se puede leer: los últimos 8 caracteres del token, en mayúsculas. */
export function shortCode(token: string): string {
  return token.replace(/-/g, '').slice(-8).toUpperCase();
}
