import { useLocation } from "@tanstack/react-router";
import { tools } from "../../tools";

/** The tool whose pages are showing, or undefined on Home and Settings. */
export function useActiveTool() {
  const { pathname } = useLocation();
  return tools.find((tool) => pathname.startsWith(String(tool.to)));
}
