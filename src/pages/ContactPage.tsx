import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePageTransition } from "../transition/TransitionContext";
import { useEscapeBack } from "../hooks/useEscapeBack";
import { playBack, playConfirm } from "../audio/sfxEngine";
import { profile } from "../data/profile";

const ENTER_EASE = [0.16, 1, 0.3, 1] as const;

interface Channel {
  key: string;
  label: string;
  value: string; // "" = slot terkunci
  href?: string; // dihitung dari value
  copyable: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  name: string;
  email: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_FORM: FormState = { name: "", email: "", message: "" };

export function ContactPage() {
  const { phase, navigateWithTransition } = usePageTransition();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const [navigatedAway, setNavigatedAway] = useState(false);
  const navigatingRef = useRef(false);
  const revealed = navigatedAway || phase === "idle" || phase === "exit";

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  // Reset guard anti double-fire.
  useEffect(() => {
    if (phase === "idle") navigatingRef.current = false;
  }, [phase]);
  useEffect(() => {
    return () => {
      navigatingRef.current = false;
    };
  }, []);

  // Esc di input/textarea/select diabaikan di dalam hook (guard bawaan).
  useEscapeBack({ target: "/menu", enabled: true });

  const channels: Channel[] = [
    { key: "email", label: "EMAIL", value: profile.email, href: profile.email !== "" ? `mailto:${profile.email}` : undefined, copyable: true },
    { key: "github", label: "GITHUB", value: profile.github, href: profile.github !== "" ? profile.github : undefined, copyable: true },
    { key: "linkedin", label: "LINKEDIN", value: profile.linkedin, href: profile.linkedin !== "" ? profile.linkedin : undefined, copyable: false },
    { key: "cv", label: "CV", value: profile.cv, href: profile.cv !== "" ? profile.cv : undefined, copyable: false },
  ];

  const backToMenu = useCallback(() => {
    if (navigatingRef.current || phase !== "idle") return;
    navigatingRef.current = true;
    setNavigatedAway(true);
    playBack();
    navigateWithTransition("/menu", "ribbon");
  }, [phase, navigateWithTransition]);

  const copyValue = useCallback(async (channel: Channel) => {
    try {
      await navigator.clipboard.writeText(channel.value);
      setCopied(channel.key);
      playConfirm();
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      // clipboard tak tersedia (permission/HTTP): abaikan, status tidak berubah
    }
  }, []);

  const validate = (state: FormState): FormErrors => {
    const next: FormErrors = {};
    if (state.name.trim() === "") next.name = "Nama wajib diisi";
    if (state.email.trim() === "") next.email = "Email wajib diisi";
    else if (!EMAIL_RE.test(state.email.trim())) next.email = "Format email tidak valid";
    if (state.message.trim() === "") next.message = "Pesan wajib diisi";
    return next;
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    // Jujur: ini simulasi lokal — BELUM terhubung ke backend/email.
    setSubmitted(true);
    playConfirm();
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitted(false);
  };

  const delay = (i: number) => (shouldReduceMotion ? 0 : 0.08 + i * 0.06);

  const inputClass = (invalid: boolean) =>
    `w-full border-2 bg-cobalt-bg px-4 py-3 font-sans text-sm text-cobalt-text outline-none transition-colors duration-150 placeholder:text-cobalt-text/35 ${
      invalid
        ? "border-cobalt-accent"
        : "border-cobalt-highlight focus:border-cobalt-accent"
    }`;

  return (
    <main className="relative min-h-screen overflow-x-clip bg-cobalt-bg pt-20 pb-16 sm:pt-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="halftone-corner absolute right-0 bottom-0 h-56 w-56" />
        <div className="dot-grid-corner absolute inset-0" />
      </div>

      <section className="relative z-10 mx-auto w-full max-w-3xl px-5 sm:px-6">
        <motion.div
          initial={revealed ? false : { y: shouldReduceMotion ? 0 : 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE }}
        >
          <p className="text-center font-mono text-sm text-cobalt-accent">
            No. 04 — CHANNEL
          </p>
          <h1 className="skew-title mt-4 text-center font-display text-5xl font-normal text-cobalt-text sm:text-6xl md:text-7xl">
            CONTACT
          </h1>
        </motion.div>

        {/* Panel saluran komunikasi */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {channels.map((channel, i) => {
            const isSet = channel.value !== "";
            return (
              <motion.div
                key={channel.key}
                initial={revealed ? false : { x: i % 2 === 0 ? -40 : 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(i) }}
                className={`border-2 p-5 ${
                  isSet
                    ? "border-cobalt-highlight bg-cobalt-surface shadow-hard"
                    : "border-dashed border-cobalt-highlight/50 bg-cobalt-surface/40"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs tracking-widest text-cobalt-accent">
                    {channel.label}
                  </p>
                  {isSet ? (
                    <span className="font-mono text-xs text-cobalt-highlight">OPEN</span>
                  ) : (
                    <span className="font-mono text-xs text-cobalt-text/50">NOT SET</span>
                  )}
                </div>
                {isSet ? (
                  <>
                    <a
                      href={channel.href}
                      target={channel.href?.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="mt-2 block break-all font-sans text-sm text-cobalt-text/85 underline-offset-4 hover:text-cobalt-accent hover:underline"
                    >
                      {channel.value}
                    </a>
                    {channel.copyable && (
                      <button
                        type="button"
                        onClick={() => copyValue(channel)}
                        className="skew-title mt-3 cursor-pointer bg-cobalt-text px-4 py-1.5 font-mono text-xs text-cobalt-bg shadow-hard hover:shadow-hard-hover"
                      >
                        {copied === channel.key ? "COPIED!" : "COPY"}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="mt-2 font-sans text-sm text-cobalt-text/50">
                    Slot terkunci — akan diisi pemilik portofolio.
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Form pesan — client-side only, simulasi lokal */}
        <motion.div
          initial={revealed ? false : { y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: ENTER_EASE, delay: delay(4) }}
          className="mt-10 border-2 border-cobalt-highlight bg-cobalt-surface p-6 shadow-hard sm:p-8"
        >
          <p className="font-mono text-xs tracking-widest text-cobalt-accent">
            KIRIM PESAN
          </p>

          {submitted ? (
            <div className="mt-5">
              <p className="skew-title inline-block bg-cobalt-accent px-4 py-2 font-mono text-sm text-cobalt-bg shadow-hard-on-dark">
                MESSAGE LOGGED
              </p>
              <p className="mt-4 font-sans text-sm leading-relaxed text-cobalt-text/75">
                Pesan tersimpan secara simulasi lokal — belum terhubung ke
                backend/email. Konfigurasi pengiriman nyata menyusul di Tahap 6.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="skew-title mt-6 cursor-pointer bg-cobalt-text px-5 py-2.5 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
              >
                TULIS PESAN LAGI
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-5 flex flex-col gap-5">
              <div>
                <label htmlFor="contact-name" className="font-mono text-xs text-cobalt-highlight">
                  NAMA
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  aria-invalid={errors.name !== undefined}
                  className={`mt-2 ${inputClass(errors.name !== undefined)}`}
                  placeholder="Nama kamu"
                />
                {errors.name && (
                  <p className="mt-1.5 font-mono text-xs text-cobalt-accent">{errors.name}</p>
                )}
              </div>
              <div>
                <label htmlFor="contact-email" className="font-mono text-xs text-cobalt-highlight">
                  EMAIL
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  aria-invalid={errors.email !== undefined}
                  className={`mt-2 ${inputClass(errors.email !== undefined)}`}
                  placeholder="email@contoh.com"
                />
                {errors.email && (
                  <p className="mt-1.5 font-mono text-xs text-cobalt-accent">{errors.email}</p>
                )}
              </div>
              <div>
                <label htmlFor="contact-message" className="font-mono text-xs text-cobalt-highlight">
                  PESAN
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  aria-invalid={errors.message !== undefined}
                  className={`mt-2 resize-y ${inputClass(errors.message !== undefined)}`}
                  placeholder="Tulis pesanmu di sini…"
                />
                {errors.message && (
                  <p className="mt-1.5 font-mono text-xs text-cobalt-accent">{errors.message}</p>
                )}
              </div>
              <button
                type="submit"
                className="skew-title cursor-pointer self-start bg-cobalt-accent px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard-on-dark hover:shadow-hard-on-dark-hover"
              >
                SEND MESSAGE
              </button>
            </form>
          )}
        </motion.div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={backToMenu}
            className="skew-title cursor-pointer bg-cobalt-text px-6 py-3 font-mono text-sm text-cobalt-bg shadow-hard hover:shadow-hard-hover"
          >
            BACK TO MENU [ESC]
          </button>
        </div>
      </section>
    </main>
  );
}
