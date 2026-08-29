import { useEffect } from "react";
import { applyThemeClass, useThemeStore } from "@/lib/theme";

/** Sync class `dark` on <html> from persisted theme */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  // Apply immediately on client first paint if already hydrated from localStorage
  useEffect(() => {
    const unsub = useThemeStore.persist.onFinishHydration((state) => {
      applyThemeClass(state.theme);
    });
    if (useThemeStore.persist.hasHydrated()) {
      applyThemeClass(useThemeStore.getState().theme);
    }
    return unsub;
  }, []);

  return children;
}
