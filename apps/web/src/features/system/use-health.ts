import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

// 200 and 503 are both answers from the API. Anything else (network error, dev-proxy 5xx)
// means the API itself is unreachable, so it surfaces as a query error.
async function fetchHealth() {
  const res = await api.health.$get();
  if (res.status !== 200 && res.status !== 503) {
    throw new Error(`API unreachable (HTTP ${res.status})`);
  }
  return res.json();
}

export function useHealth() {
  return useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    refetchInterval: 10_000,
    // The next poll is the retry; default retries would delay showing "API offline".
    retry: false,
  });
}
