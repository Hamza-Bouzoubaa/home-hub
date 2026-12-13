/** How an occurrence felt, 1 to 5, as the emoji people pick and see. */
export const FEELINGS = ["😫", "😕", "😐", "🙂", "🤩"] as const;

export function feelingEmoji(feeling: number) {
  return FEELINGS[feeling - 1];
}
