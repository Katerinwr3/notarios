/**
 * Utilidades de validación compartidas por las Server Actions.
 */

export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

/**
 * Reglas para una contraseña "blindada". Devuelve la lista de requisitos NO
 * cumplidos (vacía si la contraseña es válida).
 */
export function passwordIssues(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 8) issues.push("Al menos 8 caracteres.");
  if (!/[A-Z]/.test(password)) issues.push("Una letra mayúscula.");
  if (!/[a-z]/.test(password)) issues.push("Una letra minúscula.");
  if (!/[0-9]/.test(password)) issues.push("Un número.");
  if (!/[^A-Za-z0-9]/.test(password)) issues.push("Un carácter especial.");
  return issues;
}

/**
 * Valida un número de teléfono ecuatoriano de forma flexible: acepta espacios,
 * guiones y prefijo internacional (+593). Debe contener entre 7 y 13 dígitos.
 */
export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  return /^\d{7,13}$/.test(digits);
}

/**
 * Valida una cédula ecuatoriana (10 dígitos) con su dígito verificador
 * (algoritmo módulo 10) y el código de provincia.
 */
export function isValidCedulaEC(cedula: string): boolean {
  if (!/^\d{10}$/.test(cedula)) return false;

  const province = parseInt(cedula.slice(0, 2), 10);
  if (province < 1 || (province > 24 && province !== 30)) return false;

  // El tercer dígito debe ser menor a 6 para personas naturales.
  if (parseInt(cedula[2], 10) >= 6) return false;

  const coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    let product = parseInt(cedula[i], 10) * coefficients[i];
    if (product >= 10) product -= 9;
    sum += product;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === parseInt(cedula[9], 10);
}
