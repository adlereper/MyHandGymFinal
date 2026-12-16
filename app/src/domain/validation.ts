// Reglas de cuenta (RN-19, RN-20). Funciones puras para poder probarlas.
export const PASSWORD_MIN_LENGTH = 8;

/** Devuelve la lista de requisitos de contraseña que faltan (vacía si es válida). */
export function passwordProblems(password: string): string[] {
  const problems: string[] = [];
  if (password.length < PASSWORD_MIN_LENGTH) problems.push(`Mínimo ${PASSWORD_MIN_LENGTH} caracteres`);
  if (!/\p{L}/u.test(password)) problems.push('Al menos una letra');
  if (!/\d/.test(password)) problems.push('Al menos un número');
  return problems;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
