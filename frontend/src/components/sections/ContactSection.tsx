"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Eye, Feather, Mail, MapPin, PenLine, Send, Sparkles, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import type { PortfolioProfile } from "@/types/portfolio";
import type { OwlDeliveryState } from "@/components/three/OwleryScene";
import { CornerFlourishes, WaxSealBadge } from "@/components/ui/OrnamentalFrame";
import { DeferredScene } from "@/components/three/DeferredScene";
import { MagicalSceneLoader } from "@/components/three/MagicalSceneLoader";

const OwleryScene = dynamic(() => import("@/components/three/OwleryScene"), {
  ssr: false,
  loading: () => (
    <MagicalSceneLoader
      title="Opening Owlery Window"
      subtitle="Summoning your snowy messenger owl..."
    />
  ),
});

type FieldKey = "name" | "email" | "subject" | "message";
type FieldErrors = Partial<Record<FieldKey, string>>;

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

function validateField(field: FieldKey, rawValue: string): string | undefined {
  const value = rawValue.trim();
  if (field === "name") {
    if (!value) return "Please enter your name.";
    if (value.length < 2) return "Name must be at least 2 characters.";
    if (value.length > 120) return "Name must be 120 characters or fewer.";
    if (!/[a-zA-Z\p{L}]/u.test(value)) return "Name must contain at least one letter.";
    return undefined;
  }
  if (field === "email") {
    if (!value) return "Please enter your email address.";
    if (value.length > 160) return "Email address is too long.";
    if (/\s/.test(value) || value.includes("..") || !EMAIL_PATTERN.test(value)) {
      return "Please enter a valid email address (e.g., name@company.com).";
    }
    return undefined;
  }
  if (field === "subject") {
    if (!value) return "Please enter a subject.";
    if (value.length < 3) return "Subject must be at least 3 characters.";
    if (value.length > 200) return "Subject must be 200 characters or fewer.";
    return undefined;
  }
  if (!value) return "Please write your message.";
  if (value.length < 10) return "Please write at least 10 characters.";
  if (value.length > 4000) return "Message must be 4000 characters or fewer.";
  return undefined;
}

function validateAllFields(values: Record<FieldKey, string>): FieldErrors {
  const next: FieldErrors = {};
  (Object.keys(values) as FieldKey[]).forEach((key) => {
    const err = validateField(key, values[key]);
    if (err) next[key] = err;
  });
  return next;
}

export function ContactSection({ profile }: { profile: PortfolioProfile }) {
  const { reducedMotion } = useGrimoire();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const [previewOpen, setPreviewOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [deliveryState, setDeliveryState] = useState<OwlDeliveryState>("idle");
  const [skipAnim, setSkipAnim] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [receipt, setReceipt] = useState<{ referenceCode: string; receivedAt: string } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const deskRef = useRef<HTMLDivElement | null>(null);
  const perchRef = useRef<HTMLDivElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!previewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [previewOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const canPreview = Boolean(fullName.trim() || email.trim() || subject.trim() || message.trim());
  const validationSnapshot = validateAllFields({ name: fullName, email, subject, message });
  const isFormValid = Object.keys(validationSnapshot).length === 0;

  const handleFieldChange = (field: FieldKey, value: string) => {
    if (field === "name") setFullName(value);
    if (field === "email") setEmail(value);
    if (field === "subject") setSubject(value);
    if (field === "message") setMessage(value);

    if (touched[field] || fieldErrors[field]) {
      const nextErr = validateField(field, value);
      setFieldErrors((prev) => {
        if (nextErr === prev[field]) return prev;
        const copy = { ...prev };
        if (nextErr) copy[field] = nextErr;
        else delete copy[field];
        return copy;
      });
    }
  };

  const handleFieldBlur = (field: FieldKey, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateField(field, value);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      if (nextErr) copy[field] = nextErr;
      else delete copy[field];
      return copy;
    });
  };

  const focusFirstInvalidField = (errs: FieldErrors) => {
    const order: FieldKey[] = ["name", "email", "subject", "message"];
    const first = order.find((k) => Boolean(errs[k]));
    if (!first) return;
    setTimeout(() => {
      const el = document.getElementById(`owl-${first}`);
      el?.focus();
    }, 30);
  };

  const dispatchEmail = async () => {
    if (deliveryState === "sending" || deliveryState === "flying") return;
    if (website.trim()) {
      setError("Invalid submission.");
      return;
    }

    const errors = validateAllFields({ name: fullName, email, subject, message });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setTouched({ name: true, email: true, subject: true, message: true });
      setPreviewOpen(false);
      setError("Please fix the highlighted fields below before sending your owl.");
      focusFirstInvalidField(errors);
      return;
    }

    setError(null);
    setFieldErrors({});
    setDeliveryState("sending");
    setPreviewOpen(false);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
      if (!accessKey) {
        throw new Error(
          "Owl Post is not configured yet (missing NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY)."
        );
      }

      const formData = new FormData();
      formData.append("access_key", accessKey);
      formData.append("name", fullName.trim());
      formData.append("email", email.trim());
      formData.append("subject", `[Portfolio Owl Post] ${subject.trim()}`);
      formData.append("message", message.trim());
      formData.append("from_name", "The Developer's Grimoire");

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success !== true) {
        throw new Error(data.message || `Web3Forms returned HTTP ${res.status}.`);
      }

      const refCode = `OWL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      setReceipt({ referenceCode: refCode, receivedAt: new Date().toISOString() });
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setTouched({});
      setFieldErrors({});

      if (reducedMotion || skipAnim) {
        setDeliveryState("delivered");
      } else {
        setDeliveryState("flying");
      }
    } catch (err) {
      setDeliveryState("idle");
      const isAbort = err instanceof Error && err.name === "AbortError";
      setError(
        isAbort
          ? "The mail server timed out. Your message is kept intact — please retry or use the direct email link below."
          : err instanceof Error
          ? `${err.message} Your message has been kept intact below.`
          : "Could not send message right now. Your message has been kept intact below."
      );
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchEmail();
  };

  const formattedDate = new Date().toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <section
      id="contact"
      aria-label="The Owlery — Owl Post Contact"
      className="relative py-12 sm:py-20 lg:py-28 px-4 sm:px-6 border-t border-gold/25 day-canvas bg-[#080B12] overflow-hidden"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-px w-8 bg-gold/45" />
            <span className="font-mono text-[11px] tracking-[0.26em] uppercase text-gold">
              Chapter VII • The Owlery
            </span>
            <span className="h-px w-8 bg-gold/45" />
          </div>
          <h2 className="font-magical text-3xl sm:text-4xl lg:text-[2.75rem] tracking-[0.06em] leading-tight gold-engraved uppercase">
            Owl Post
          </h2>
          <p className="font-cormorant italic text-lg sm:text-xl text-[var(--text-muted)] mt-3">
            Inscribe Your Parchment, Preview the Enchanted Letter &amp; Dispatch Straight to Hari&apos;s Inbox
          </p>
        </div>

        {/* 3-Element Owlery Stage: Writing Desk (Left) | 3D Owl Window (Center) | Portrait & Letter Tray (Right) */}
        <div ref={stageRef} className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Antique Writing Desk & Parchment Form */}
          <div ref={deskRef} className="relative z-10 lg:col-span-5">
            {deliveryState === "delivered" && receipt ? (
              <div className="relative parchment-surface rounded-frame border-2 border-gold p-8 text-center text-parchment-ink space-y-4">
                <CornerFlourishes />
                <div className="flex justify-center">
                  <WaxSealBadge label="✓" size="lg" />
                </div>
                <h3 className="font-magical text-3xl text-house-burgundy tracking-wider">
                  Your Owl Has Taken Flight
                </h3>
                <p className="font-cormorant italic text-lg text-parchment-ink/90">
                  Your missive has been dispatched straight to {profile.fullName}&apos;s inbox.
                </p>
                <p className="font-mono text-xs text-parchment-ink/75">
                  REF: {receipt.referenceCode} •{" "}
                  {new Date(receipt.receivedAt).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setDeliveryState("idle");
                  }}
                  className="bevel-gold px-5 py-2.5 rounded-frame font-cinzel text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Send Another Missive
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="relative parchment-surface rounded-frame border-2 border-gold p-6 sm:p-7 text-parchment-ink space-y-4"
              >
                <CornerFlourishes />
                <div className="flex items-center justify-between border-b border-parchment-ink/20 pb-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-parchment-ink/60">
                      Writing Desk
                    </p>
                    <h3 className="font-cinzel-dec text-xl font-bold text-parchment-ink">
                      Inscribe Your Letter
                    </h3>
                  </div>
                  <Feather className="w-5 h-5 text-house-burgundy" />
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="owl-website">Website</label>
                  <input
                    id="owl-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-frame border border-house-burgundy bg-house-burgundy/10 text-house-burgundy text-xs space-y-1"
                  >
                    <p className="font-semibold">{error}</p>
                    <p>
                      Direct email:{" "}
                      <a
                        href={`mailto:${profile.contactEmail}?subject=${encodeURIComponent(
                          subject || "Portfolio Inquiry"
                        )}&body=${encodeURIComponent(message)}`}
                        className="underline font-bold"
                      >
                        {profile.contactEmail}
                      </a>
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="owl-name"
                      className="block font-cinzel text-[10px] font-bold uppercase tracking-wider mb-1"
                    >
                      Name *
                    </label>
                    <input
                      id="owl-name"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "owl-name-error" : undefined}
                      value={fullName}
                      onChange={(e) => handleFieldChange("name", e.target.value)}
                      onBlur={(e) => handleFieldBlur("name", e.target.value)}
                      placeholder="Your name"
                      className={`w-full px-3 py-2 rounded-frame border bg-white/95 text-[#1E1812] text-sm focus:outline-none ${
                        fieldErrors.name
                          ? "border-house-burgundy ring-1 ring-house-burgundy/40 focus:border-house-burgundy"
                          : "border-parchment-ink/30 focus:border-house-burgundy"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p id="owl-name-error" role="alert" className="mt-1 text-[11px] font-medium text-house-burgundy">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="owl-email"
                      className="block font-cinzel text-[10px] font-bold uppercase tracking-wider mb-1"
                    >
                      Email *
                    </label>
                    <input
                      id="owl-email"
                      type="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "owl-email-error" : undefined}
                      value={email}
                      onChange={(e) => handleFieldChange("email", e.target.value)}
                      onBlur={(e) => handleFieldBlur("email", e.target.value)}
                      placeholder="you@company.com"
                      className={`w-full px-3 py-2 rounded-frame border bg-white/95 text-[#1E1812] text-sm focus:outline-none ${
                        fieldErrors.email
                          ? "border-house-burgundy ring-1 ring-house-burgundy/40 focus:border-house-burgundy"
                          : "border-parchment-ink/30 focus:border-house-burgundy"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p id="owl-email-error" role="alert" className="mt-1 text-[11px] font-medium text-house-burgundy">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="owl-subject"
                    className="block font-cinzel text-[10px] font-bold uppercase tracking-wider mb-1"
                  >
                    Subject *
                  </label>
                  <input
                    id="owl-subject"
                    type="text"
                    required
                    maxLength={200}
                    aria-invalid={Boolean(fieldErrors.subject)}
                    aria-describedby={fieldErrors.subject ? "owl-subject-error" : undefined}
                    value={subject}
                    onChange={(e) => handleFieldChange("subject", e.target.value)}
                    onBlur={(e) => handleFieldBlur("subject", e.target.value)}
                    placeholder="Backend Developer Opportunity"
                    className={`w-full px-3 py-2 rounded-frame border bg-white/95 text-[#1E1812] text-sm focus:outline-none ${
                      fieldErrors.subject
                        ? "border-house-burgundy ring-1 ring-house-burgundy/40 focus:border-house-burgundy"
                        : "border-parchment-ink/30 focus:border-house-burgundy"
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p id="owl-subject-error" role="alert" className="mt-1 text-[11px] font-medium text-house-burgundy">
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="owl-message"
                      className="block font-cinzel text-[10px] font-bold uppercase tracking-wider"
                    >
                      Message *
                    </label>
                    <span
                      className={`font-mono text-[10px] ${
                        message.trim().length > 0 && message.trim().length < 10
                          ? "text-house-burgundy font-semibold"
                          : "text-parchment-ink/60"
                      }`}
                    >
                      {message.trim().length}/4000
                    </span>
                  </div>
                  <textarea
                    id="owl-message"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={4000}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? "owl-message-error" : undefined}
                    value={message}
                    onChange={(e) => handleFieldChange("message", e.target.value)}
                    onBlur={(e) => handleFieldBlur("message", e.target.value)}
                    placeholder="Write your missive here (minimum 10 characters)..."
                    className={`w-full px-3 py-2 rounded-frame border bg-white/95 text-[#1E1812] text-sm focus:outline-none ${
                      fieldErrors.message
                        ? "border-house-burgundy ring-1 ring-house-burgundy/40 focus:border-house-burgundy"
                        : "border-parchment-ink/30 focus:border-house-burgundy"
                    }`}
                  />
                  {fieldErrors.message && (
                    <p id="owl-message-error" role="alert" className="mt-1 text-[11px] font-medium text-house-burgundy">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-parchment-ink/70 cursor-pointer">
                    <input
                      id="owl-skip-animation"
                      name="skipAnimation"
                      type="checkbox"
                      checked={skipAnim}
                      onChange={(e) => setSkipAnim(e.target.checked)}
                    />
                    <span>Skip animation</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      disabled={!canPreview}
                      title={canPreview ? "Preview as a traditional Hogwarts letter" : "Type something first to preview"}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-frame border border-parchment-ink/45 bg-parchment-ink/5 text-parchment-ink font-cinzel text-[11px] font-bold uppercase tracking-wider hover:bg-parchment-ink/15 disabled:opacity-45 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="submit"
                      disabled={deliveryState === "sending" || deliveryState === "flying"}
                      className="day-inverse inline-flex items-center gap-2 px-4 py-2.5 rounded-frame bg-gradient-to-b from-[#6B1E2A] to-[#46111A] border border-[#C9A45C] text-[#FFEAAC] hover:brightness-110 font-cinzel text-[11px] font-bold uppercase tracking-[0.14em] shadow-sm cursor-pointer disabled:opacity-60 transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {deliveryState === "sending"
                          ? "Sending..."
                          : deliveryState === "flying"
                          ? "Owl in Flight..."
                          : "Send via Owl Post"}
                      </span>
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* CENTER: 3D Moonlit Owlery Window */}
          <div className="relative z-10 lg:col-span-4 space-y-3">
            <div
              ref={perchRef}
              className="day-inverse relative w-full h-[230px] sm:h-[300px] lg:h-[360px] rounded-frame border border-gold/35 bg-gradient-to-b from-[#0E162B] via-[#0B1020] to-[#080B12] overflow-hidden"
            >
              <DeferredScene className="w-full h-full" loadingTitle="Opening Owlery Window">
                <OwleryScene
                  deliveryState={deliveryState}
                  skipAnimation={skipAnim || reducedMotion}
                  onDeliveryComplete={() => setDeliveryState("delivered")}
                  stageRef={stageRef}
                  deskRef={deskRef}
                  perchRef={perchRef}
                  portraitRef={portraitRef}
                />
              </DeferredScene>
            </div>
            <div className="p-3.5 rounded-frame border border-gold/30 day-panel bg-[#0B1020] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-gold-pale">
                <Mail className="w-3.5 h-3.5 text-gold" />
                {profile.contactEmail}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-frame border border-gold/40 text-[10px] text-gold-light hover:bg-gold/10 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Golden Portrait Frame & Illuminated Letter Tray */}
          <div
            ref={portraitRef}
            className="relative z-10 lg:col-span-3 w-full max-w-[250px] sm:max-w-[280px] lg:max-w-none mx-auto"
          >
            <div
              className={`hogwarts-gilded-frame p-2.5 sm:p-3.5 transition-shadow duration-500 ${
                deliveryState === "delivered"
                  ? "shadow-[0_0_40px_rgba(246,210,139,0.55)]"
                  : ""
              }`}
            >
              <div className="day-panel bg-[#0B1020] border border-gold/35 p-3 sm:p-4 text-center space-y-2.5 sm:space-y-3">
                <div className="aspect-[3/4] w-full rounded-sm overflow-hidden border border-gold/30 bg-[#F5F2EB] flex flex-col items-center justify-center">
                  {profile.portraitUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.portraitUrl}
                      alt={profile.fullName}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="space-y-2 text-center p-4">
                      <Sparkles className="w-8 h-8 text-gold/75 mx-auto" />
                      <p className="font-cinzel text-xs uppercase text-gold-pale">
                        Portrait Frame
                      </p>
                      <p className="font-mono text-[9px] text-[var(--text-muted)]">
                        Set `portraitUrl` in `src/data/resume.json`
                      </p>
                    </div>
                  )}
                </div>
                <div className="border-t border-gold/25 pt-2.5">
                  <p className="font-cinzel text-sm font-bold text-gold-pale">{profile.fullName}</p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)] flex items-center justify-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-gold" /> Pune, India
                  </p>
                </div>
                <div
                  className={`py-2 px-3 rounded-sm border text-[10px] font-mono uppercase tracking-wider transition-colors ${
                    deliveryState === "delivered"
                      ? "border-candlelight bg-gold/20 text-candlelight"
                      : "border-gold/30 day-inset bg-[#080B12] text-[var(--text-muted)]"
                  }`}
                >
                  {deliveryState === "delivered" ? "Sealed Letter in Tray" : "Letter Tray Ready"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Authentic Harry Potter Traditional Letter Preview Modal (Portal to document.body) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {previewOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setPreviewOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label="Hogwarts Letter Preview"
                className="fixed inset-0 z-[9999] bg-[#070605]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  onClick={(e) => e.stopPropagation()}
                  className="letter-preview-surface relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-[6px] border-[3px] border-[#6E4D1B] text-[#1E140B] shadow-[0_36px_100px_rgba(0,0,0,0.88),inset_0_0_80px_rgba(120,76,28,0.24)] overflow-hidden"
                  style={{
                    background:
                      "radial-gradient(circle at 24% 16%, #FDF6E4 0%, #F1E2BE 48%, #DEC796 86%, #CCAF75 100%)",
                  }}
                >
                  {/* Ornate double ruled stationery frame */}
                  <div
                    className="pointer-events-none absolute inset-2.5 border-2 border-[#6B461B]/45 rounded-[3px] z-10"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-[15px] border border-[#6B461B]/25 rounded-[2px] z-10"
                    aria-hidden="true"
                  />
                  <CornerFlourishes className="text-[#6B461B]/70 z-10" />

                  {/* Close button tucked neatly inside corner */}
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    aria-label="Close letter preview"
                    className="absolute top-6 right-6 z-30 p-1.5 rounded-full border border-[#5A3916]/45 bg-[#F6E9CB]/90 text-[#3B240E] hover:bg-[#5A3916]/15 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Scrollable Letter Content */}
                  <div className="relative z-20 flex-1 min-h-0 overflow-y-auto px-8 sm:px-12 pt-8 pb-5">
                    {/* Hogwarts-Inspired Letterhead */}
                    <div className="text-center pb-4 mb-5 border-b-2 border-[#6B461B]/30">
                      <div className="flex justify-center mb-2.5">
                        <WaxSealBadge label="HS" size="md" />
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-[#6B461B] mb-1">
                        Owl Post • Official Correspondence
                      </p>
                      <h3 className="font-magical text-3xl sm:text-4xl tracking-[0.06em] text-[#4A171E] leading-tight">
                        The Developer&apos;s Grimoire
                      </h3>
                      <p className="font-cormorant italic text-sm text-[#4A3219] mt-1">
                        Pune, Maharashtra, India • {formattedDate}
                      </p>
                    </div>

                    {/* Crisp Addressed Metadata Box */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mb-5 px-4 py-3 rounded-[3px] border border-[#6B461B]/25 bg-[#FBF3DF]/65 text-xs sm:text-sm font-cormorant text-[#2B1B0D]">
                      <p className="truncate">
                        <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#641C23] mr-1.5">
                          To:
                        </span>
                        <span className="font-semibold">{profile.fullName}</span>
                      </p>
                      <p className="truncate">
                        <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#641C23] mr-1.5">
                          From:
                        </span>
                        <span className="font-semibold">
                          {fullName.trim() || "Your Sender"}
                        </span>
                      </p>
                      <p className="truncate">
                        <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#641C23] mr-1.5">
                          Inbox:
                        </span>
                        <span className="text-[#4A3219]">{profile.contactEmail}</span>
                      </p>
                      <p className="truncate">
                        <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#641C23] mr-1.5">
                          Reply To:
                        </span>
                        <span className="text-[#4A3219]">
                          {email.trim() || "Not provided yet"}
                        </span>
                      </p>
                      <p className="sm:col-span-2 pt-1.5 mt-1 border-t border-[#6B461B]/20">
                        <span className="font-cinzel text-[10px] font-bold uppercase tracking-wider text-[#641C23] mr-1.5">
                          Subject:
                        </span>
                        <span className="font-cinzel font-bold text-[#2B180A]">
                          {subject.trim() || "An Enchanted Inquiry"}
                        </span>
                      </p>
                    </div>

                    {/* Handwritten Emerald-Ink Letter Body */}
                    <div className="min-h-[110px] space-y-3 mb-6">
                      <p className="font-magical text-2xl sm:text-3xl tracking-wide text-[#143D28]">
                        Dear {profile.fullName},
                      </p>
                      <p className="font-cormorant text-lg sm:text-[1.2rem] font-medium leading-relaxed whitespace-pre-wrap text-[#1A261E]">
                        {message.trim() || "Your inscribed message will appear here in crisp emerald ink..."}
                      </p>
                    </div>

                    {/* Authentic Signature Block */}
                    <div className="flex items-end justify-between gap-4 pt-4 border-t border-[#6B461B]/25">
                      <div>
                        <p className="font-cormorant italic text-base text-[#4A3219]">
                          Yours sincerely,
                        </p>
                        <p className="font-magical text-2xl sm:text-3xl text-[#4A171E] tracking-wide mt-0.5 leading-tight">
                          {fullName.trim() || "Your Sender"}
                        </p>
                        {email.trim() && (
                          <p className="font-mono text-[10px] text-[#5A3916]/85 mt-0.5">
                            {email.trim()}
                          </p>
                        )}
                      </div>
                      <Feather className="w-7 h-7 text-[#641C23]/55 shrink-0 mb-1" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Pinned Action Bar (ALWAYS visible — never clipped or scrolled away!) */}
                  <div className="relative z-30 shrink-0 flex flex-wrap items-center justify-between gap-3 px-8 sm:px-12 py-4 border-t-2 border-[#6B461B]/30 bg-[#E6D0A0]/85">
                    {!isFormValid && (
                      <p className="w-full text-[11px] font-medium text-[#6B1E2A]">
                        Please complete all fields with a valid email address and at least 10 characters in your message before sending.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-frame border border-[#5A3916]/55 bg-[#F8EDD2] text-[#3B240E] hover:bg-[#EFE0BC] font-cinzel text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                      <span>Edit Letter</span>
                    </button>

                    <button
                      type="button"
                      onClick={dispatchEmail}
                      disabled={deliveryState === "sending" || deliveryState === "flying"}
                      className="day-inverse inline-flex items-center gap-2 px-6 py-2.5 rounded-frame bg-gradient-to-b from-[#6B1E2A] to-[#46111A] border border-[#C9A45C] text-[#FFEAAC] font-cinzel text-xs font-bold uppercase tracking-[0.14em] shadow-lg hover:brightness-110 disabled:opacity-60 cursor-pointer transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Seal &amp; Send via Owl Post</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
