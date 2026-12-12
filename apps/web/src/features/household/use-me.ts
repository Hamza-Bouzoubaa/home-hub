import { useSyncExternalStore } from "react";
import { useMembers } from "./use-members";

const storageKey = "home-hub:me";
const listeners = new Set<() => void>();

// The "storage" event only fires in other tabs, so this tab notifies its own listeners.
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** A member id, or "guest" for "Just visiting". */
function setMe(choice: number | "guest") {
  localStorage.setItem(storageKey, String(choice));
  for (const listener of listeners) listener();
}

/**
 * Who is holding this device, remembered in this browser until logins exist.
 * `asked` is false until someone picks a person or "Just visiting".
 */
export function useMe() {
  const stored = useSyncExternalStore(subscribe, () => localStorage.getItem(storageKey));
  const { data: members } = useMembers();
  const me = members?.find((member) => String(member.id) === stored);
  return { me, asked: stored !== null, setMe };
}
