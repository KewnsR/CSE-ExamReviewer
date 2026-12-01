export type LocalAccount = {
  id: string;
  identifier: string;
  salt: string;
  passwordHash: string;
};

const ACCOUNTS_KEY = "cse-review-hub-accounts-v1";
const ACTIVE_ACCOUNT_KEY = "cse-review-hub-active-account-v1";
const PASSWORD_ITERATIONS = 310_000;

function readAccounts(): LocalAccount[] {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  const accounts: unknown = JSON.parse(raw);
  if (!Array.isArray(accounts) || accounts.some((account) =>
    !account || typeof account.id !== "string" || typeof account.identifier !== "string" ||
    typeof account.salt !== "string" || typeof account.passwordHash !== "string"
  )) {
    throw new Error("Saved account data is invalid. Clear this app's browser storage to continue.");
  }
  return accounts as LocalAccount[];
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

async function hashPassword(password: string, salt: ArrayBuffer): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PASSWORD_ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return new Uint8Array(bits);
}

function hashesMatch(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index++) difference |= left[index] ^ right[index];
  return difference === 0;
}

export function readActiveLocalAccount(): { account: LocalAccount | null; error: string } {
  try {
    const activeId = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
    if (!activeId) return { account: null, error: "" };
    const account = readAccounts().find((item) => item.id === activeId) ?? null;
    if (!account) localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
    return { account, error: "" };
  } catch (error) {
    return {
      account: null,
      error: error instanceof Error ? error.message : "Could not read saved account data.",
    };
  }
}

export async function registerLocalAccount(identifier: string, password: string): Promise<{
  account: LocalAccount;
  firstAccount: boolean;
}> {
  const normalized = identifier.trim().toLowerCase();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
  const isUsername = /^[a-z0-9._-]{3,32}$/.test(normalized);
  if (!isEmail && !isUsername) {
    throw new Error("Enter a valid email address or a username (3–32 letters, numbers, dots, underscores, or hyphens).");
  }
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");

  const accounts = readAccounts();
  if (accounts.some((account) => account.identifier === normalized)) {
    throw new Error("An account with that username or email already exists. Sign in instead.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const account: LocalAccount = {
    id: crypto.randomUUID(),
    identifier: normalized,
    salt: toBase64(salt),
    passwordHash: toBase64(await hashPassword(password, toArrayBuffer(salt))),
  };
  const firstAccount = accounts.length === 0;
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, account.id);
  return { account, firstAccount };
}

export async function signInLocalAccount(identifier: string, password: string): Promise<LocalAccount | null> {
  const normalized = identifier.trim().toLowerCase();
  const account = readAccounts().find((item) => item.identifier === normalized);
  if (!account) return null;
  const candidate = await hashPassword(password, toArrayBuffer(fromBase64(account.salt)));
  if (!hashesMatch(candidate, fromBase64(account.passwordHash))) return null;
  localStorage.setItem(ACTIVE_ACCOUNT_KEY, account.id);
  return account;
}

export function clearActiveLocalAccount(): void {
  localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
}

export function progressStorageKey(accountId: string): string {
  return `cse-review-hub-state-v1:${accountId}`;
}
