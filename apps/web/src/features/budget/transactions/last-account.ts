const storageKey = "home-hub:last-account";

/** The account last used for a transaction on this device: the likely one next time. */
export function lastAccountId() {
  const stored = localStorage.getItem(storageKey);
  return stored ? Number(stored) : undefined;
}

export function rememberAccount(accountId: number) {
  localStorage.setItem(storageKey, String(accountId));
}
