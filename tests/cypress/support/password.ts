const CHARACTERS =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

// A random password of letters and numbers, from the browser's crypto
export function generatePassword(length = 10): string {
  const values = crypto.getRandomValues(new Uint32Array(length));

  return Array.from(
    values,
    (value) => CHARACTERS[value % CHARACTERS.length]
  ).join("");
}
