import type { ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { authEnabled, signOut } from "./client";
import { useCurrentUser, useCurrentUserState } from "./use-current-user";
import { useAccess } from "./access-context";

/**
 * Auth state components — plain wrappers around `useCurrentUserState()`.
 */

/** Where `RedirectToSignIn` sends signed-out visitors. */
export const SIGN_IN_PATH = "/login";

/** Render children only when a user is present. */
export function SignedIn({ children }: { children: ReactNode }) {
  const { user } = useCurrentUserState();
  return user ? <>{children}</> : null;
}

/**
 * Render children only once we KNOW the visitor is signed out.
 */
export function SignedOut({ children }: { children: ReactNode }) {
  const { user, isPending } = useCurrentUserState();
  if (isPending || user) return null;
  return <>{children}</>;
}

export function RedirectToSignIn({ to = SIGN_IN_PATH }: { to?: string }) {
  return <Navigate to={to} />;
}

/**
 * Chip identitas + tombol keluar (Bahasa Indonesia).
 */
export function UserButton() {
  const user = useCurrentUser();
  const { roleLabel } = useAccess();
  if (!user) return null;
  const label = user.displayName ?? user.primaryEmail ?? "Akun";
  const niceLabel = /^admin$/i.test(label.trim())
    ? (user.primaryEmail ?? label)
    : label;
  return (
    <div className="flex items-center gap-2 min-w-0">
      {user.profileImageUrl ? (
        <img
          src={user.profileImageUrl}
          alt=""
          className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-border"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      ) : (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
          {niceLabel.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-sm font-medium truncate max-w-[9rem]">{niceLabel}</span>
        <span className="block text-[10px] text-fg-muted truncate max-w-[9rem]">{roleLabel}</span>
      </span>
      {authEnabled && (
        <button
          type="button"
          onClick={() => void signOut()}
          className="cursor-pointer text-xs shrink-0 underline-offset-4 opacity-70 hover:underline hover:opacity-100"
        >
          Keluar
        </button>
      )}
    </div>
  );
}