import { Outlet } from "@tanstack/react-router";
import { accentVars } from "../../lib/accent";
import { useHousehold } from "../household/use-household";
import { OfflineBanner } from "../system/offline-banner";
import { Sidebar } from "./sidebar";
import { TabBar } from "./tab-bar";
import { useActiveTool } from "./use-active-tool";

/**
 * Layout around every page: sidebar from 768px, bottom tabs below.
 * Sets the accent colour: the open tool's, or the household's on Home.
 */
export function AppShell() {
  const activeTool = useActiveTool();
  const { data: household } = useHousehold();

  return (
    <div style={accentVars(activeTool?.accent ?? household?.accent ?? "teal")} className="md:flex">
      <Sidebar />
      <main className="min-h-dvh min-w-0 flex-1 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8">
        <OfflineBanner />
        <div className="px-4 pt-6 md:px-8 md:pt-8">
          <Outlet />
        </div>
      </main>
      <TabBar />
    </div>
  );
}
