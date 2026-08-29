import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function assertScriptUrl(url: string): string {
  const u = url.trim();
  if (!u.startsWith("https://script.google.com/macros/s/") || !u.includes("/exec")) {
    throw new Error("URL harus dari Deploy Web app (berakhiran /exec)");
  }
  return u.split("?")[0];
}

function rejectHtml(text: string, action: string) {
  const t = text.trim();
  if (!t || t.startsWith("<!") || t.startsWith("<html") || t.startsWith("<HTML")) {
    throw new Error(
      `${action}: Google mengembalikan halaman HTML. Deploy ulang Web app (Anyone) dan pakai URL /exec.`,
    );
  }
}

export const pushAppsScript = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { url: string; payload: string }) => ({
    url: String(data.url ?? ""),
    payload: String(data.payload ?? ""),
  }))
  .handler(async ({ context, data }): Promise<{ ok: true }> => {
    const { requireAdmin } = await import("./access.server");
    const { insertAudit } = await import("./audit.server");
    const bearer = (context as { bearerToken?: string }).bearerToken;
    const admin = await requireAdmin(context.userId, bearer);
    const url = assertScriptUrl(data.url);
    if (data.payload.length < 20) throw new Error("Payload kosong");
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      redirect: "follow",
      body: data.payload,
    });
    const text = await res.text().catch(() => "");
    if (!res.ok) {
      rejectHtml(text, "Kirim ke Sheets");
      throw new Error(text.slice(0, 160) || `Gagal kirim ke Sheets (${res.status})`);
    }
    rejectHtml(text, "Kirim ke Sheets");
    try {
      const { getSql } = await import("@/lib/db");
      await insertAudit(await getSql(), {
        userId: context.userId,
        userEmail: admin.email,
        action: "PUSH_SHEETS",
        entityType: "google_sheets",
      });
    } catch {
      /* ignore */
    }
    return { ok: true };
  });

export const pullAppsScript = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { url: string }) => ({ url: String(data.url ?? "") }))
  .handler(async ({ data }): Promise<{ payload: string }> => {
    const url = assertScriptUrl(data.url);
    const res = await fetch(url, { method: "GET", redirect: "follow" });
    const text = await res.text();
    if (!res.ok) throw new Error(`Gagal baca Sheets (${res.status})`);
    rejectHtml(text, "Baca Sheets");
    return { payload: text };
  });
