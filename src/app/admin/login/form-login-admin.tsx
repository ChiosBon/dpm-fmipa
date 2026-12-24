"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { masukAdmin, type StatusMasukAdmin } from "@/app/admin/login/actions";
import { LogoDpm } from "@/components/logo-dpm";

const STATUS_AWAL: StatusMasukAdmin = {};

function IkonGalatKecil() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 shrink-0"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export function FormLoginAdmin() {
  const [status, aksiMasuk, sedangMemproses] = useActionState(
    masukAdmin,
    STATUS_AWAL,
  );
  const idEmail = useId();
  const idPassword = useId();
  const idErrorUmum = useId();
  const idErrorEmail = useId();
  const idErrorPassword = useId();

  const deskripsiEmail =
    [
      status.errorField?.email ? idErrorEmail : null,
      status.errorUmum ? idErrorUmum : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const deskripsiPassword =
    [
      status.errorField?.password ? idErrorPassword : null,
      status.errorUmum ? idErrorUmum : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="admin-konten-masuk w-full max-w-[440px]">
      <div className="rounded-xl bg-white/45 p-2 shadow-float ring-1 ring-white/60 backdrop-blur-md">
        <div className="rounded-lg border border-[#dce8fb] bg-surface-card p-space-lg sm:p-space-xl">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-surface-tray p-1.5 ring-1 ring-hairline">
              <LogoDpm ukuran="sedang" prioritas />
            </span>
            <h1 className="mt-space-base font-heading text-headline text-on-surface">
              Masuk Admin
            </h1>
            <p className="mt-space-xs text-body text-on-surface-variant">
              Panel pengelolaan website DPM FMIPA.
            </p>
          </div>

          <form
            action={aksiMasuk}
            noValidate
            className="mt-space-xl flex flex-col gap-space-base"
          >
            {status.errorUmum ? (
              <div
                id={idErrorUmum}
                role="alert"
                className="flex items-start gap-space-sm rounded-md border border-error/25 bg-error-container px-space-base py-space-md text-label text-error"
              >
                <IkonGalatKecil />
                <span>{status.errorUmum}</span>
              </div>
            ) : null}

            <div>
              <label
                htmlFor={idEmail}
                className="mb-space-sm block text-label text-on-surface"
              >
                Email
              </label>
              <input
                id={idEmail}
                name="email"
                type="email"
                autoComplete="username"
                defaultValue={status.emailNilai ?? ""}
                aria-invalid={Boolean(status.errorField?.email) || undefined}
                aria-describedby={deskripsiEmail}
                className={`h-12 w-full rounded-md border bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                  status.errorField?.email
                    ? "border-2 border-error"
                    : "border-outline hover:border-on-surface"
                }`}
              />
              {status.errorField?.email ? (
                <p
                  id={idErrorEmail}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.email}</span>
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor={idPassword}
                className="mb-space-sm block text-label text-on-surface"
              >
                Kata sandi
              </label>
              <input
                id={idPassword}
                name="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(status.errorField?.password) || undefined}
                aria-describedby={deskripsiPassword}
                className={`h-12 w-full rounded-md border bg-surface-card px-4 text-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-150 ease-clearday focus-visible:border-2 focus-visible:border-primary motion-reduce:transition-none ${
                  status.errorField?.password
                    ? "border-2 border-error"
                    : "border-outline hover:border-on-surface"
                }`}
              />
              {status.errorField?.password ? (
                <p
                  id={idErrorPassword}
                  role="alert"
                  className="mt-space-xs flex items-start gap-1.5 text-caption text-error"
                >
                  <IkonGalatKecil />
                  <span>{status.errorField.password}</span>
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={sedangMemproses}
              aria-disabled={sedangMemproses}
              className="mt-space-sm inline-flex h-12 w-full items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed disabled:bg-surface-tray disabled:text-on-surface-variant disabled:shadow-none motion-reduce:transition-none"
            >
              {sedangMemproses ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-space-lg flex justify-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xs px-space-sm text-label text-on-surface-variant transition-colors duration-150 ease-clearday hover:text-on-surface hover:underline hover:underline-offset-4 active:text-primary-pressed motion-reduce:transition-none"
        >
          Kembali ke situs
        </Link>
      </div>
    </div>
  );
}
