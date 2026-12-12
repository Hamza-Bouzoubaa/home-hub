import { useState } from "react";

/** An amount prefilled with `initial`, where the first key typed starts over instead of appending. */
export function useKeypadAmount(initial: number) {
  const [cents, setCents] = useState(initial);
  const [typed, setTyped] = useState(false);
  return {
    cents,
    /** What the keypad builds on: nothing until the first key. */
    keypadCents: typed ? cents : 0,
    setCents(next: number) {
      setTyped(true);
      setCents(next);
    },
  };
}
