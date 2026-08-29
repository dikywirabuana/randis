export type AppRole =
  | "super_admin"
  | "admin"
  | "operator"
  | "verifier"
  | "pimpinan"
  | "auditor"
  | "viewer";

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Admin",
  admin: "Admin Armada",
  operator: "Operator",
  verifier: "Verifikator",
  pimpinan: "Pimpinan",
  auditor: "Auditor",
  viewer: "Viewer (lihat saja)",
};

export const ROLE_HINTS: Record<AppRole, string> = {
  super_admin: "Penuh: setujui user, kelola master, reset data awal",
  admin: "Kelola armada, setujui user, sinkron cloud — tidak reset seed",
  operator: "Input / revisi pemeliharaan & BBM, tanpa ubah master",
  verifier: "Verifikasi nota, tanpa input master",
  pimpinan: "Lihat dashboard & laporan saja",
  auditor: "Lihat data + jejak audit",
  viewer: "Lihat saja, tanpa input",
};

export const ACCESS_STATUS_LABELS: Record<"pending" | "approved" | "rejected", string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

export function parseRole(v: unknown): AppRole {
  const s = String(v ?? "");
  if (
    s === "super_admin" ||
    s === "admin" ||
    s === "operator" ||
    s === "verifier" ||
    s === "pimpinan" ||
    s === "auditor" ||
    s === "viewer"
  ) {
    return s;
  }
  return "viewer";
}

export function capsFor(role: AppRole | null | undefined, isSeedAdmin = false) {
  const r = isSeedAdmin ? "super_admin" : (role ?? "viewer");
  const admin = r === "super_admin" || r === "admin";
  return {
    role: r,
    isAdmin: admin,
    isSuperAdmin: r === "super_admin",
    canEdit: admin || r === "operator",
    canManageMaster: admin,
    canDelete: admin,
    canSync: admin,
    canVerify: admin || r === "verifier",
    canReset: r === "super_admin",
    canViewAudit: admin || r === "auditor" || r === "pimpinan",
    readOnly: r === "pimpinan" || r === "auditor" || r === "viewer",
  };
}

export const ASSIGNABLE_ROLES = (Object.keys(ROLE_LABELS) as AppRole[]).filter(
  (r) => r !== "super_admin",
);
