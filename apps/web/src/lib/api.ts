import type { AppType } from "@home-hub/api";
import { hc } from "hono/client";

/**
 * Typed API client: `api.members.$get()` knows the route, its input and its response.
 * Wrap calls in `parseResponse` (from "hono/client") to get the JSON or throw on an error status.
 */
export const { api } = hc<AppType>("/");
