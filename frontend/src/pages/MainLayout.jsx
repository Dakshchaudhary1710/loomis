import "../styles/workspace.css";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import SidebarMain from "../components/layout/SidebarMain";
import HeaderMain from "../components/layout/HeaderMain";
import { ToastStack } from "../components/workspace/WorkspaceUI";
import { useWorkspace } from "../context/WorkspaceContext";

export default function MainLayout() {
  const { preferences, updatePreferences, toasts, dismissToast } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = Boolean(preferences.compactSidebar);

  const handleToggleCollapse = () => {
    updatePreferences({ compactSidebar: !collapsed });
  };

  return (
    <div className="lm-app">
      <div className="lm-shell">
        <SidebarMain
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="lm-main-col">
          <HeaderMain onOpenMobileNav={() => setMobileOpen(true)} />
          <main className="lm-content" id="workspace-main">
            <Outlet />
          </main>
        </div>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
