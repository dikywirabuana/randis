import { createContext, useContext, useMemo } from "react";
import type { AccessSnapshot } from "@/lib/access";
import { isAdminEmail } from "@/lib/access";
import { capsFor, ROLE_LABELS, type AppRole } from "@/lib/roles";

export type AccessCtx = {
  access: AccessSnapshot | null;
  isAdmin: boolean;
  role: AppRole;
  roleLabel: string;
  canEdit: boolean;
  canManageMaster: boolean;
  canDelete: boolean;
  canSync: boolean;
  canVerify: boolean;
  canReset: boolean;
  canViewAudit: boolean;
  readOnly: boolean;
};

const DEFAULT: AccessCtx = {
  access: null,
  isAdmin: false,
  role: "viewer",
  roleLabel: ROLE_LABELS.viewer,
  canEdit: false,
  canManageMaster: false,
  canDelete: false,
  canSync: false,
  canVerify: false,
  canReset: false,
  canViewAudit: false,
  readOnly: true,
};

const AccessContext = createContext<AccessCtx>(DEFAULT);

export function AccessProvider({
  value,
  children,
}: {
  value: { access: AccessSnapshot | null; isAdmin: boolean };
  children: React.ReactNode;
}) {
  const ctx = useMemo<AccessCtx>(() => {
    const seed = isAdminEmail(value.access?.email);
    let role: AppRole = seed ? "super_admin" : capsFor(value.access?.role, seed).role;
    if (!seed && value.isAdmin && role !== "admin" && role !== "super_admin") {
      role = "admin";
    }
    const final = capsFor(role, seed);
    return {
      access: value.access,
      isAdmin: final.isAdmin,
      role,
      roleLabel: ROLE_LABELS[role],
      canEdit: final.canEdit,
      canManageMaster: final.canManageMaster,
      canDelete: final.canDelete,
      canSync: final.canSync,
      canVerify: final.canVerify,
      canReset: final.canReset,
      canViewAudit: final.canViewAudit,
      readOnly: final.readOnly,
    };
  }, [value.access, value.isAdmin]);
  return <AccessContext.Provider value={ctx}>{children}</AccessContext.Provider>;
}

export function useAccess(): AccessCtx {
  return useContext(AccessContext);
}

export function useIsAdmin(): boolean {
  return useContext(AccessContext).isAdmin;
}

export function useCanEdit(): boolean {
  return useContext(AccessContext).canEdit;
}

export function adminFromSnapshot(
  snap: AccessSnapshot | null,
  email?: string | null,
): boolean {
  return Boolean(snap?.isAdmin || isAdminEmail(snap?.email) || isAdminEmail(email));
}
