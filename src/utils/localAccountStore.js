const STORAGE_KEY = "accounts";
const HASH_ITERATIONS = 600_000;
const HASH_BITS = 256;
const encoder = new TextEncoder();

function getCrypto(cryptoApi) {
  if (
    !cryptoApi?.subtle ||
    typeof cryptoApi.getRandomValues !== "function"
  ) {
    throw new Error("Web Crypto is unavailable in this browser");
  }
  return cryptoApi;
}

function readAccounts(storage) {
  let accounts;
  const saved = storage.getItem(STORAGE_KEY);

  if (saved === null) {
    return [];
  }

  try {
    accounts = JSON.parse(saved);
  } catch {
    throw new Error("Saved account data is invalid");
  }

  if (
    !Array.isArray(accounts) ||
    accounts.some(
      (account) =>
        !account ||
        typeof account.name !== "string" ||
        typeof account.username !== "string" ||
        typeof account.email !== "string" ||
        typeof account.salt !== "string" ||
        typeof account.passwordHash !== "string",
    )
  ) {
    throw new Error("Saved account data is invalid");
  }

  return accounts;
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex) {
  if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) {
    throw new Error("Saved account data is invalid");
  }

  return Uint8Array.from(
    hex.match(/.{2}/g),
    (byte) => Number.parseInt(byte, 16),
  );
}

async function hashPassword(password, salt, cryptoApi) {
  const key = await cryptoApi.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await cryptoApi.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: HASH_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    HASH_BITS,
  );
  return new Uint8Array(bits);
}

function equalBytes(left, right) {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

export function saveLoginState(username, storage = window.localStorage) {
  storage.setItem("isLoggedIn", "true");
  storage.setItem("username", username);
}

export function clearLoginState(storage = window.localStorage) {
  storage.removeItem("isLoggedIn");
  storage.removeItem("username");
}

export function getCurrentAccountKey(storage = window.localStorage) {
  if (storage.getItem("isLoggedIn") !== "true") {
    return null;
  }

  const username = storage.getItem("username")?.trim().toLowerCase();
  return username || null;
}

export async function registerLocalAccount(
  { name, username, email, password },
  storage = window.localStorage,
  cryptoApi = window.crypto,
) {
  const crypto = getCrypto(cryptoApi);
  const cleanName = name?.trim();
  const cleanUsername = username?.trim();
  const cleanEmail = email?.trim().toLowerCase();

  if (!cleanName || !cleanUsername || !cleanEmail || !password) {
    throw new Error("All registration fields are required");
  }

  const accounts = readAccounts(storage);
  const normalizedUsername = cleanUsername.toLowerCase();
  if (
    accounts.some(
      (account) => account.username.toLowerCase() === normalizedUsername,
    )
  ) {
    throw new Error("Username already exists");
  }
  if (accounts.some((account) => account.email.toLowerCase() === cleanEmail)) {
    throw new Error("Email already exists");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await hashPassword(password, salt, crypto);
  accounts.push({
    name: cleanName,
    username: cleanUsername,
    email: cleanEmail,
    salt: toHex(salt),
    passwordHash: toHex(passwordHash),
  });
  storage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

export async function authenticateLocalAccount(
  username,
  password,
  storage = window.localStorage,
  cryptoApi = window.crypto,
) {
  const crypto = getCrypto(cryptoApi);
  const cleanUsername = username?.trim().toLowerCase();
  if (!cleanUsername || !password) {
    return null;
  }

  const account = readAccounts(storage).find(
    (savedAccount) => savedAccount.username.toLowerCase() === cleanUsername,
  );
  if (!account) {
    return null;
  }

  const actualHash = await hashPassword(
    password,
    fromHex(account.salt),
    crypto,
  );
  if (!equalBytes(actualHash, fromHex(account.passwordHash))) {
    return null;
  }

  return {
    name: account.name,
    username: account.username,
    email: account.email,
  };
}
