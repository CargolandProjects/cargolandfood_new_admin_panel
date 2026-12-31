"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { logoutAdmin } from "@/lib/api/auth";

interface LogoutContextValue {
  logout: () => Promise<void>;
  isLoggingOut: boolean;
}

const LogoutContext = createContext<LogoutContextValue | null>(null);

export function LogoutProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      router.push("/auth/admin");
    }
  }, [isLoggingOut, router]);

  return (
    <LogoutContext.Provider value={{ logout, isLoggingOut }}>
      {children}

      {isLoggingOut && (
        <div
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-[1px] flex items-center justify-center"
          role="status"
          aria-live="polite"
        >
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-4 py-3 text-sm font-medium text-[#00302E] shadow-lg">
            <Loader2 className="h-4 w-4 animate-spin text-[#F16622]" />
            Logging out...
          </div>
        </div>
      )}
    </LogoutContext.Provider>
  );
}

export function useLogout(): LogoutContextValue {
  const ctx = useContext(LogoutContext);
  if (!ctx) {
    throw new Error("useLogout must be used within a LogoutProvider");
  }
  return ctx;
}
