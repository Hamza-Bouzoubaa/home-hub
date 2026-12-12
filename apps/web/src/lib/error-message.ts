import { DetailedError } from "hono/client";

/** A sentence to show the user: the API's `{ error }` when there is one. */
export function errorMessage(error: unknown) {
  if (error instanceof DetailedError && typeof error.detail?.data?.error === "string") {
    return error.detail.data.error as string;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
