import { StatusDot } from "../../components/status-dot";
import { useHealth } from "./use-health";

/** Just a dot while everything works; a label only when something is wrong. */
export function HealthIndicator() {
  const { data, isPending, isError } = useHealth();

  if (isPending) return <StatusDot tone="unknown" label="Checking…" showLabel={false} />;
  // Check the error before `data`: after a failed poll, `data` still holds the last good answer.
  if (isError) return <StatusDot tone="error" label="API offline" />;
  if (data.db === "down") return <StatusDot tone="warning" label="Database offline" />;
  return <StatusDot tone="ok" label="All systems go" showLabel={false} />;
}
