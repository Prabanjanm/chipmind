import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { WorkflowBar } from "./WorkflowBar";
import { Sidebar } from "./Sidebar";

export function AppShell() {
  return (
    <div className="flex h-screen flex-col bg-[var(--color-bg-void)] text-[var(--color-text-primary)]">
      <Header />
      <WorkflowBar />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1400px] p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
