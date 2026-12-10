import { customAlphabet } from "nanoid";

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
const gen = customAlphabet(alphabet, 16);

/** Identifiant aléatoire (16 caractères [0-9a-z]) pour toutes les clés primaires. */
export function newId(): string {
  return gen();
}

/** Code court lisible (invitation de classe, certificat…). */
export function newCode(length = 8): string {
  return customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", length)();
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
