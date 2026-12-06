"use client";

import { useState, type ReactNode } from "react";
import { useApp } from "@/components/app/context";
import * as api from "@/lib/api";
import { A, PageContainer } from "@/components/shop/common";
import { AlertIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/Logo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthShell({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <PageContainer className="pt-10 md:pt-16">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[1fr_1fr]">
        <div className="card p-6 md:p-8">
          <h1 className="text-4xl">{title}</h1>
          <div className="mt-6">{children}</div>
        </div>
        {aside}
      </div>
    </PageContainer>
  );
}

function DemoWarning() {
  const { t } = useApp();
  return (
    <p className="mb-5 flex items-center gap-2 bg-gold/20 px-3 py-2 text-xs font-medium text-gold-700">
      <AlertIcon size={16} /> {t("auth.demoWarning")}
    </p>
  );
}

function Benefits() {
  const { t } = useApp();
  return (
    <div className="hidden flex-col justify-center bg-forest p-8 text-linen md:flex">
      <LogoMark size={56} tone="linen" />
      <p className="mt-6 font-serif text-3xl">{t("home.heroTitle")}</p>
      <p className="mt-3 text-linen/75">{t("auth.benefits")}</p>
    </div>
  );
}

function useAfterLogin() {
  const { route, navigate, ui, t } = useApp();
  return (name: string, isNew = false) => {
    ui.toast(isNew ? t("auth.welcomeNew", { name }) : t("auth.welcome", { name }), "success");
    const next = route.query.get("next");
    navigate(next && next.startsWith("/") ? next : "/account");
  };
}

export function LoginPage() {
  const { t } = useApp();
  const after = useAfterLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <AuthShell title={t("auth.loginTitle")} aside={<Benefits />}>
      <DemoWarning />
      <button
        className="btn btn-gold w-full"
        onClick={() => {
          const u = api.loginDemo();
          after(u.firstName);
        }}
      >
        {t("auth.useDemo")}
      </button>
      <p className="mt-2 text-center text-xs text-muted">{t("auth.demoAccount")}</p>
      <div className="my-6 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-linen-300" /> {t("common.or")} <span className="h-px flex-1 bg-linen-300" />
      </div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const u = api.login(email, password);
          if (!u) setError(t("auth.invalid"));
          else after(u.firstName);
        }}
        className="space-y-4"
      >
        {error && <p role="alert" className="bg-terracotta-100 px-3 py-2 text-sm text-terracotta">{error}</p>}
        <div>
          <label htmlFor="login-email" className="label">{t("auth.email")}</label>
          <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" required />
        </div>
        <div>
          <label htmlFor="login-pw" className="label">{t("auth.password")}</label>
          <input id="login-pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" required />
        </div>
        <div className="flex justify-end">
          <A to="/forgot-password" className="text-sm underline underline-offset-4">{t("auth.forgot")}</A>
        </div>
        <button className="btn btn-primary w-full">{t("auth.login")}</button>
      </form>
      <p className="mt-6 text-center text-sm">
        {t("auth.noAccount")} <A to="/register" className="font-medium underline underline-offset-4">{t("auth.createOne")}</A>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { t, lang } = useApp();
  const after = useAfterLogin();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "", newsletter: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f, v: string | boolean) => setF((s) => ({ ...s, [k]: v }));
  const field = (k: "firstName" | "lastName" | "email" | "password", type = "text", autoComplete = "") => (
    <div>
      <label htmlFor={`reg-${k}`} className="label">{t(`auth.${k}`)}</label>
      <input
        id={`reg-${k}`}
        type={type}
        autoComplete={autoComplete}
        value={f[k]}
        onChange={(e) => set(k, e.target.value)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `reg-${k}-err` : undefined}
        className="field"
      />
      {errors[k] && <p id={`reg-${k}-err`} className="mt-1 text-xs text-terracotta">{errors[k]}</p>}
    </div>
  );
  return (
    <AuthShell title={t("auth.registerTitle")} aside={<Benefits />}>
      <DemoWarning />
      <form
        noValidate
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const errs: Record<string, string> = {};
          if (!f.firstName.trim()) errs.firstName = t("checkout.required");
          if (!f.lastName.trim()) errs.lastName = t("checkout.required");
          if (!EMAIL_RE.test(f.email.trim())) errs.email = f.email ? t("checkout.invalidEmail") : t("checkout.required");
          if (f.password.length < 6) errs.password = t("auth.passwordShort");
          setErrors(errs);
          if (Object.keys(errs).length) return;
          const res = api.register({ ...f, language: lang });
          if (res === "exists") setErrors({ email: t("auth.exists") });
          else after(res.firstName, true);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {field("firstName", "text", "given-name")}
          {field("lastName", "text", "family-name")}
        </div>
        {field("email", "email", "email")}
        {field("password", "password", "new-password")}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.newsletter} onChange={(e) => set("newsletter", e.target.checked)} className="h-4 w-4 accent-forest" />
          {t("auth.newsletter")}
        </label>
        <button className="btn btn-primary w-full">{t("auth.register")}</button>
      </form>
      <p className="mt-6 text-center text-sm">
        {t("auth.haveAccount")} <A to="/login" className="font-medium underline underline-offset-4">{t("auth.login")}</A>
      </p>
    </AuthShell>
  );
}

export function ForgotPage() {
  const { t } = useApp();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return (
    <AuthShell title={t("auth.forgotTitle")} aside={<Benefits />}>
      {sent ? (
        <div role="status">
          <p className="bg-sage-100 px-4 py-3 text-sm">{t("auth.forgotSent", { email })}</p>
          <A to="/login" className="btn btn-outline mt-6">{t("auth.backToLogin")}</A>
        </div>
      ) : (
        <form
          noValidate
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!EMAIL_RE.test(email.trim())) setError(t("checkout.invalidEmail"));
            else setSent(true);
          }}
        >
          <p className="text-sm text-muted">{t("auth.forgotText")}</p>
          <div>
            <label htmlFor="fp-email" className="label">{t("auth.email")}</label>
            <input id="fp-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "fp-err" : undefined} className="field" />
            {error && <p id="fp-err" className="mt-1 text-xs text-terracotta">{error}</p>}
          </div>
          <button className="btn btn-primary w-full">{t("auth.forgotSend")}</button>
          <A to="/login" className="block text-center text-sm underline underline-offset-4">{t("auth.backToLogin")}</A>
        </form>
      )}
    </AuthShell>
  );
}
