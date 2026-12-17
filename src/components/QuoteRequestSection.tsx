import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Mail, Phone } from 'lucide-react';
import { Magnetic, SplitText } from '@/components/motion';
import { DURATION, EASE, useReducedMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export const REVENUE_PROGRAM_OPTIONS = [
  'Turnkey Free Placement',
  'Merchant Cash Load',
  'Own ATM & Keep 100%',
] as const;

export const ATM_MACHINE_OPTIONS = [
  'Nautilus Hyosung Halo II',
  'Nautilus Hyosung 2700 CE',
  'Nautilus Hyosung Force MX2800SE',
  'Not Sure — Recommend Best Fit',
] as const;

export const ATM_SERVICE_OPTIONS = [
  'Cash Management',
  'Transaction Processing',
  'Equipment and Supplies',
  'Telecommunications',
  'Maintenance',
  'Full-Stack Turnkey Package',
] as const;

export interface QuoteFormState {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  city: string;
  program: string;
  machineModel: string;
  service: string;
  notes: string;
}

export interface QuoteRequestSectionProps {
  id?: string;
  kicker?: string;
  heading?: string;
  description?: string;
  selectedProgram?: string;
  selectedMachine?: string;
  selectedService?: string;
  prefilledNotes?: string;
  showMachineSelect?: boolean;
  showServiceSelect?: boolean;
  onProgramChange?: (program: string) => void;
  onMachineChange?: (machine: string) => void;
  onServiceChange?: (service: string) => void;
}

interface UnderlineFieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  autoComplete?: string;
}

const UnderlineField: React.FC<UnderlineFieldProps> = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  required,
  error,
  autoComplete,
}) => {
  const [focused, setFocused] = useState(false);
  const lifted = focused || value.trim().length > 0;

  return (
    <div className="relative pt-4">
      <label
        htmlFor={id}
        className={cn(
          'pointer-events-none absolute left-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] font-heading',
          lifted
            ? 'top-0 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700'
            : 'top-6 text-sm font-medium text-slate-500'
        )}
      >
        {label}
        {required && <span className="ml-0.5 text-emerald-600">*</span>}
      </label>

      <input
        id={id}
        name={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full bg-transparent pb-2.5 pt-2 text-sm sm:text-base font-medium text-slate-900 placeholder-transparent border-b border-slate-300 focus:outline-none"
      />

      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
          error
            ? 'bg-red-500 scale-x-100'
            : focused
              ? 'bg-emerald-600 scale-x-100'
              : 'bg-emerald-600 scale-x-0'
        )}
      />

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export const QuoteRequestSection: React.FC<QuoteRequestSectionProps> = ({
  id = 'quote-form',
  kicker = 'Free Site & Revenue Assessment',
  heading = 'Put an ATM to Work in Your Location',
  description = 'Tell us about your venue and preferred hardware or revenue program. An Ontario placement specialist will reply within one business day with a tailored surcharge forecast and installation schedule.',
  selectedProgram,
  selectedMachine,
  selectedService,
  prefilledNotes,
  showMachineSelect = false,
  showServiceSelect = false,
  onProgramChange,
  onMachineChange,
  onServiceChange,
}) => {
  const reduced = useReducedMotion();

  const [form, setForm] = useState<QuoteFormState>({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    city: '',
    program: selectedProgram || REVENUE_PROGRAM_OPTIONS[0],
    machineModel: selectedMachine || ATM_MACHINE_OPTIONS[0],
    service: selectedService || ATM_SERVICE_OPTIONS[0],
    notes: prefilledNotes || '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof QuoteFormState, string>>>({});
  const [submitPhase, setSubmitPhase] = useState<'idle' | 'loading' | 'check'>('idle');
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Sync external pre-selection from cards, revenue simulator, modal CTAs, or deep links
  useEffect(() => {
    if (selectedProgram) {
      setForm((prev) => ({ ...prev, program: selectedProgram }));
      setFormSubmitted(false);
      setSubmitPhase('idle');
    }
  }, [selectedProgram]);

  useEffect(() => {
    if (selectedMachine) {
      setForm((prev) => ({ ...prev, machineModel: selectedMachine }));
      setFormSubmitted(false);
      setSubmitPhase('idle');
    }
  }, [selectedMachine]);

  useEffect(() => {
    if (selectedService) {
      setForm((prev) => ({ ...prev, service: selectedService }));
      setFormSubmitted(false);
      setSubmitPhase('idle');
    }
  }, [selectedService]);

  useEffect(() => {
    if (prefilledNotes) {
      setForm((prev) => ({ ...prev, notes: prefilledNotes }));
      setFormSubmitted(false);
      setSubmitPhase('idle');
    }
  }, [prefilledNotes]);

  const formCompletionPct = useMemo(() => {
    const requiredChecks = [
      form.fullName.trim().length > 1,
      form.businessName.trim().length > 1,
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
      form.phone.replace(/\D/g, '').length >= 10,
    ];
    const done = requiredChecks.filter(Boolean).length;
    return Math.round((done / requiredChecks.length) * 100);
  }, [form]);

  const updateField = <K extends keyof QuoteFormState>(key: K, value: QuoteFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === 'program') onProgramChange?.(value);
    if (key === 'machineModel') onMachineChange?.(value);
    if (key === 'service') onServiceChange?.(value);
    if (formErrors[key]) {
      setFormErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitPhase !== 'idle') return;

    const nextErrors: Partial<Record<keyof QuoteFormState, string>> = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!form.businessName.trim()) nextErrors.businessName = 'Please enter your business name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please provide a valid business email address.';
    }
    if (form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Please enter a 10-digit Ontario phone number.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setSubmitPhase('loading');
    window.setTimeout(() => {
      setSubmitPhase('check');
      window.setTimeout(() => {
        setFormSubmitted(true);
        setSubmitPhase('idle');
      }, reduced ? 80 : 650);
    }, reduced ? 80 : 750);
  };

  const resetForm = () => {
    setForm({
      fullName: '',
      businessName: '',
      email: '',
      phone: '',
      city: '',
      program: selectedProgram || REVENUE_PROGRAM_OPTIONS[0],
      machineModel: selectedMachine || ATM_MACHINE_OPTIONS[0],
      service: selectedService || ATM_SERVICE_OPTIONS[0],
      notes: '',
    });
    setFormErrors({});
    setSubmitPhase('idle');
    setFormSubmitted(false);
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="relative bg-section-alt/80 py-20 sm:py-28 border-t border-slate-200/75"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Direct Contact Column */}
          <div className="lg:col-span-5 space-y-6">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              {kicker}
            </p>

            <SplitText
              id={`${id}-heading`}
              as="h2"
              type="words"
              trigger="scroll"
              text={heading}
              className="font-heading text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900"
            />

            <p className="text-sm sm:text-base leading-relaxed text-slate-600">{description}</p>

            <div className="space-y-3 pt-2">
              <a
                href="tel:+18449399378"
                aria-label="Call Smart Access Solution toll-free across Canada at 1-844-939-9378"
                className="glass-panel glass-card-interactive flex items-center gap-4 rounded-2xl p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xs font-heading font-bold uppercase tracking-wider text-slate-500">
                    Toll-Free Across Canada
                  </span>
                  <span className="block font-heading text-base font-extrabold text-slate-900 tabular-nums">
                    1-844-939-9378
                  </span>
                </div>
              </a>

              <a
                href="tel:+14374102121"
                aria-label="Call Smart Access Solution direct GTA line at 437-410-2121"
                className="glass-panel glass-card-interactive flex items-center gap-4 rounded-2xl p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200/80">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xs font-heading font-bold uppercase tracking-wider text-slate-500">
                    Direct / Greater Toronto Area
                  </span>
                  <span className="block font-heading text-base font-extrabold text-slate-900 tabular-nums">
                    (437) 410-2121
                  </span>
                </div>
              </a>

              <a
                href="mailto:info@mhatm.ca"
                aria-label="Email Smart Access Solution placement desk at info@mhatm.ca"
                className="glass-panel glass-card-interactive flex items-center gap-4 rounded-2xl p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xs font-heading font-bold uppercase tracking-wider text-slate-500">
                    Email Placement Desk
                  </span>
                  <span className="block font-heading text-base font-extrabold text-slate-900">
                    info@mhatm.ca
                  </span>
                </div>
              </a>
            </div>
          </div>

          {/* Right Interactive Quote Form Card with Live Progress Bar */}
          <div className="lg:col-span-7">
            <div className="glass-panel-emerald relative overflow-hidden rounded-3xl p-6 sm:p-10 shadow-[0_24px_60px_-28px_rgba(6,78,59,0.16)]">
              {!formSubmitted && (
                <div className="absolute inset-x-0 top-0 h-1 bg-emerald-100/80">
                  <motion.div
                    animate={{ scaleX: formCompletionPct / 100 }}
                    transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                    className="h-full origin-left bg-gradient-to-r from-emerald-500 to-teal-400"
                  />
                </div>
              )}

              <AnimatePresence mode="wait">
                {formSubmitted ? (
                  <motion.div
                    key="quote-success"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
                    animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: DURATION.base, ease: EASE.expoOut }}
                    className="flex flex-col items-center py-10 text-center"
                  >
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
                      {!reduced &&
                        Array.from({ length: 10 }).map((_, i) => {
                          const angle = (i / 10) * Math.PI * 2;
                          const dx = Math.cos(angle) * 58;
                          const dy = Math.sin(angle) * 58;
                          return (
                            <motion.span
                              key={`spark-${i}`}
                              aria-hidden="true"
                              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                              animate={{ x: dx, y: dy, scale: 0, opacity: 0 }}
                              transition={{ duration: DURATION.base, ease: EASE.expoOut }}
                              className={cn(
                                'pointer-events-none absolute h-2 w-2 rounded-full',
                                i % 2 === 0 ? 'bg-emerald-400' : 'bg-amber-400'
                              )}
                            />
                          );
                        })}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping"
                        style={{ animationDuration: '2.2s', animationIterationCount: 2 }}
                      />
                      <Check className="relative h-8 w-8 stroke-[2.5]" aria-hidden="true" />
                    </div>

                    <h3 className="mt-6 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Placement Quote Request Received
                    </h3>
                    <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-slate-600">
                      Thank you, <strong className="text-slate-900">{form.fullName}</strong>. Our
                      Ontario ATM team is reviewing{' '}
                      <strong className="text-slate-900">{form.businessName}</strong> for{' '}
                      <strong className="text-emerald-700">
                        {showServiceSelect
                          ? form.service
                          : showMachineSelect
                            ? form.machineModel
                            : form.program}
                      </strong>{' '}
                      and will respond within one business day.
                    </p>

                    <div className="mt-6 w-full max-w-md rounded-2xl morphic-inset p-4 text-left text-xs sm:text-sm text-slate-700 space-y-1.5">
                      {showServiceSelect && (
                        <p>
                          <span className="font-semibold text-slate-500">Service Pillar:</span>{' '}
                          {form.service}
                        </p>
                      )}
                      {showMachineSelect && (
                        <p>
                          <span className="font-semibold text-slate-500">ATM Model:</span>{' '}
                          {form.machineModel}
                        </p>
                      )}
                      <p>
                        <span className="font-semibold text-slate-500">Program:</span>{' '}
                        {form.program}
                      </p>
                      <p>
                        <span className="font-semibold text-slate-500">Contact:</span>{' '}
                        {form.email} · {form.phone}
                      </p>
                      {form.city && (
                        <p>
                          <span className="font-semibold text-slate-500">Location:</span>{' '}
                          {form.city}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={resetForm}
                      className="mt-8 inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-white px-6 py-2.5 font-heading text-xs sm:text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-50 cursor-pointer"
                    >
                      Submit Another Location
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="quote-form-fields"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: DURATION.fast, ease: EASE.expoOut }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between text-xs font-heading font-semibold text-slate-500">
                      <span>Quote Details</span>
                      <span className="text-emerald-700 tabular-nums">
                        {formCompletionPct}% Ready
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.04, ease: EASE.expoOut }}
                      >
                        <UnderlineField
                          id={`${id}-full-name`}
                          label="Full Name"
                          value={form.fullName}
                          onChange={(v) => updateField('fullName', v)}
                          required
                          autoComplete="name"
                          error={formErrors.fullName}
                        />
                      </motion.div>

                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.1, ease: EASE.expoOut }}
                      >
                        <UnderlineField
                          id={`${id}-business-name`}
                          label="Business / Venue Name"
                          value={form.businessName}
                          onChange={(v) => updateField('businessName', v)}
                          required
                          autoComplete="organization"
                          error={formErrors.businessName}
                        />
                      </motion.div>

                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.16, ease: EASE.expoOut }}
                      >
                        <UnderlineField
                          id={`${id}-email`}
                          label="Business Email"
                          type="email"
                          value={form.email}
                          onChange={(v) => updateField('email', v)}
                          required
                          autoComplete="email"
                          error={formErrors.email}
                        />
                      </motion.div>

                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.22, ease: EASE.expoOut }}
                      >
                        <UnderlineField
                          id={`${id}-phone`}
                          label="Phone Number"
                          type="tel"
                          value={form.phone}
                          onChange={(v) => updateField('phone', v)}
                          required
                          autoComplete="tel"
                          error={formErrors.phone}
                        />
                      </motion.div>

                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.28, ease: EASE.expoOut }}
                      >
                        <UnderlineField
                          id={`${id}-city`}
                          label="Ontario City / Postal Code"
                          value={form.city}
                          onChange={(v) => updateField('city', v)}
                          autoComplete="address-level2"
                        />
                      </motion.div>

                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.34, ease: EASE.expoOut }}
                        className="relative pt-4"
                      >
                        <label
                          htmlFor={`${id}-program`}
                          className="block font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700"
                        >
                          Preferred Revenue Program
                        </label>
                        <select
                          id={`${id}-program`}
                          name="program"
                          value={form.program}
                          onChange={(e) => updateField('program', e.target.value)}
                          className="mt-1.5 w-full bg-transparent pb-2.5 pt-1 text-sm sm:text-base font-medium text-slate-900 border-b border-slate-300 focus:border-emerald-600 focus:outline-none cursor-pointer"
                        >
                          {REVENUE_PROGRAM_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </motion.div>
                    </div>

                    {showServiceSelect && (
                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.36, ease: EASE.expoOut }}
                        className="relative pt-3"
                      >
                        <label
                          htmlFor={`${id}-service`}
                          className="block font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700"
                        >
                          Primary ATM Infrastructure Service
                        </label>
                        <select
                          id={`${id}-service`}
                          name="service"
                          value={form.service}
                          onChange={(e) => updateField('service', e.target.value)}
                          className="mt-1.5 w-full bg-transparent pb-2.5 pt-1 text-sm sm:text-base font-medium text-slate-900 border-b border-slate-300 focus:border-emerald-600 focus:outline-none cursor-pointer"
                        >
                          {ATM_SERVICE_OPTIONS.map((service) => (
                            <option key={service} value={service}>
                              {service}
                            </option>
                          ))}
                        </select>
                      </motion.div>
                    )}

                    {showMachineSelect && (
                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: DURATION.base, delay: 0.38, ease: EASE.expoOut }}
                        className="relative pt-3"
                      >
                        <label
                          htmlFor={`${id}-machine-model`}
                          className="block font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700"
                        >
                          Preferred ATM Machine Model
                        </label>
                        <select
                          id={`${id}-machine-model`}
                          name="machineModel"
                          value={form.machineModel}
                          onChange={(e) => updateField('machineModel', e.target.value)}
                          className="mt-1.5 w-full bg-transparent pb-2.5 pt-1 text-sm sm:text-base font-medium text-slate-900 border-b border-slate-300 focus:border-emerald-600 focus:outline-none cursor-pointer"
                        >
                          {ATM_MACHINE_OPTIONS.map((model) => (
                            <option key={model} value={model}>
                              {model}
                            </option>
                          ))}
                        </select>
                      </motion.div>
                    )}

                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: DURATION.base, delay: 0.42, ease: EASE.expoOut }}
                    >
                      <UnderlineField
                        id={`${id}-notes`}
                        label="Venue Details & Estimated Daily Foot Traffic (Optional)"
                        value={form.notes}
                        onChange={(v) => updateField('notes', v)}
                      />
                    </motion.div>

                    <div className="flex flex-col gap-4 pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500">
                        No obligation. Direct Ontario placement specialist response.
                      </p>

                      <Magnetic maxDistance={10}>
                        <button
                          type="submit"
                          disabled={submitPhase !== 'idle'}
                          className={cn(
                            'relative overflow-hidden rounded-full px-8 py-3.5 font-heading text-sm font-bold text-white shadow-lg transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap cursor-pointer',
                            submitPhase === 'check'
                              ? 'bg-emerald-500 shadow-emerald-500/40 scale-[1.03]'
                              : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-700/25'
                          )}
                        >
                          {submitPhase === 'loading' && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer"
                            />
                          )}

                          {submitPhase === 'check' && !reduced && (
                            <motion.span
                              aria-hidden="true"
                              initial={{ scale: 0.2, opacity: 0.85 }}
                              animate={{ scale: 3.4, opacity: 0 }}
                              transition={{ duration: DURATION.base, ease: EASE.expoOut }}
                              className="pointer-events-none absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-200/70"
                            />
                          )}

                          <span className="relative z-10 inline-flex items-center gap-2">
                            {submitPhase === 'idle' && (
                              <>
                                <span>Request Free Quote</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </>
                            )}
                            {submitPhase === 'loading' && <span>Preparing Proposal...</span>}
                            {submitPhase === 'check' && (
                              <motion.span
                                initial={{ scale: 0.6, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: DURATION.fast, ease: EASE.backOut }}
                                className="inline-flex items-center gap-1.5"
                              >
                                <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                                <span>Request Sent</span>
                              </motion.span>
                            )}
                          </span>
                        </button>
                      </Magnetic>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
