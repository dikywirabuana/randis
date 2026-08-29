import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { KeyRound, Mail } from "lucide-react";
import { toast } from "sonner";
import { authClient, authEnabled, GROK_PROVIDERS, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { prepareEmailPasswordLogin } from "@/lib/server/email-login.fns";
import { APP_NAME, APP_ORG, APP_COPYRIGHT } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandLogos } from "@/components/brand-logos";
import { anggaranYearLabel } from "@/lib/anggaran-year";
import lobbyDishub from "@/assets/lobby-dishub.jpg";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);

  if (!isPending && user) {
    return <Navigate to="/" />;
  }

  async function handleSignIn(providerId: string, label: string) {
    if (busyId || emailBusy) return;
    setBusyId(providerId);
    try {
      await signIn(providerId, { callbackURL: "/", errorCallbackURL: "/login" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Gagal masuk";
      toast.error(`Login ${label} gagal`, {
        description: /pop-up|popup/i.test(msg)
          ? "Izinkan pop-up di browser, lalu coba lagi."
          : msg,
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    if (emailBusy || busyId) return;
    const em = email.trim();
    if (!em) {
      toast.error("Isi email terlebih dahulu");
      return;
    }
    if (!password) {
      toast.error("Isi password");
      return;
    }

    setEmailBusy(true);
    try {
      await prepareEmailPasswordLogin({
        data: { email: em, password },
      });

      const { error } = await authClient.signIn.email({
        email: em.trim().toLowerCase(),
        password,
        callbackURL: "/",
      });
      if (error) {
        throw new Error(error.message ?? "Gagal masuk dengan email");
      }

      toast.success("Berhasil masuk");
      try {
        await authClient.getSession();
      } catch {
        /* ignore */
      }
      window.location.href = "/";
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login email gagal");
    } finally {
      setEmailBusy(false);
    }
  }

  return (
    <div className="relative z-0 min-h-[calc(100dvh-var(--grok-banner-h,0px))] flex flex-col items-center justify-center bg-[#0b2a2e] px-4 py-8 sm:py-10 pb-[max(2rem,env(safe-area-inset-bottom))] overflow-hidden">
      <img
        src={lobbyDishub}
        alt="Lobby Dinas Perhubungan Provinsi Banten"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_70%]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#041c22]/50 via-[#041c22]/25 to-[#041c22]/82" />
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
        <ThemeToggle />
      </div>

      <div className="mb-6 sm:mb-8 flex flex-col items-center text-center w-full max-w-md relative z-10">
        <div className="flex items-center gap-2 sm:gap-3 rounded-[var(--radius-lg)] border border-white/25 bg-white/85 px-4 sm:px-5 py-3 shadow-lg backdrop-blur-md">
          <BrandLogos size="lg" />
        </div>
        <p className="mt-4 text-xs font-medium uppercase tracking-wider text-[#b7f0e4] drop-shadow">
          {APP_ORG}
        </p>
        <h1 className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-2xl leading-snug px-1 drop-shadow-md">
          Pemeliharaan Kendaraan Dinas Perhubungan Provinsi Banten
        </h1>
        <p className="mt-2 max-w-sm text-sm text-white/85 px-2 drop-shadow">
          Masuk dengan email yang didaftarkan admin, atau Google. Akun Google baru menunggu
          persetujuan admin.
        </p>
      </div>

      <Card className="w-full max-w-sm shadow-xl relative z-20 isolate bg-white/93 dark:bg-zinc-950/80 backdrop-blur-md border-white/30">
        <CardHeader className="text-center space-y-1">
          <CardTitle className="text-lg">Masuk ke Aplikasi</CardTitle>
          <CardDescription>
            Email yang didaftarkan admin, atau Google (akun baru menunggu persetujuan)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {authEnabled ? (
            <>
              <form onSubmit={(ev) => void handleEmailLogin(ev)} className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="username"
                      placeholder="nama@email.com"
                      className="pl-9"
                      value={email}
                      onChange={(ev) => setEmail(ev.target.value)}
                      disabled={emailBusy}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle" />
                    <Input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="Masukkan password"
                      className="pl-9"
                      value={password}
                      onChange={(ev) => setPassword(ev.target.value)}
                      disabled={emailBusy}
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  variant="accent"
                  className="w-full h-11"
                  disabled={emailBusy || busyId !== null}
                >
                  {emailBusy ? "Memverifikasi…" : "Masuk dengan Email"}
                </Button>
                <p className="text-[11px] text-center text-fg-subtle leading-snug">
                  Email harus sudah didaftarkan admin. Password diberikan oleh admin.
                </p>
              </form>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wide">
                  <span className="bg-bg-elevated px-2 text-fg-subtle">atau</span>
                </div>
              </div>

              {GROK_PROVIDERS.filter(
                (p) => p.idp === "google" || p.providerId === "grok-google",
              ).map((p) => (
                <Button
                  key={p.providerId}
                  type="button"
                  variant="outline"
                  className="w-full h-11 text-sm relative z-20 pointer-events-auto cursor-pointer select-none"
                  disabled={busyId !== null || emailBusy}
                  onClick={(ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    void handleSignIn(p.providerId, p.label);
                  }}
                  onPointerDown={(ev) => {
                    ev.stopPropagation();
                  }}
                >
                  <GoogleIcon />
                  {busyId === p.providerId ? "Membuka login…" : `Lanjutkan dengan ${p.label}`}
                </Button>
              ))}
            </>
          ) : (
            <p className="text-sm text-center text-fg-muted">
              Login dinonaktifkan di lingkungan ini.
            </p>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 sm:mt-8 text-center text-[11px] text-white/75 max-w-xs px-2 relative z-10 drop-shadow">
        {anggaranYearLabel()} · Dinas Perhubungan Provinsi Banten
      </p>
      <p className="mt-2 text-center text-[10px] text-white/60 max-w-xs relative z-10">
        {APP_NAME}
      </p>
      <p className="mt-3 text-center text-[10px] tracking-wide text-white/55 relative z-10">
        {APP_COPYRIGHT}
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
