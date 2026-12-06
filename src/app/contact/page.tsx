// @ts-nocheck
'use client';

import { useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { WhatsAppIcon, WHATSAPP_URL, WHATSAPP_NUMBER_DISPLAY } from '../../components/WhatsApp';

const EASE = [0.16, 1, 0.3, 1];

// Where the PHP mailer lives: the cPanel host keeps running PHP at
// mailer.thynk.uk, since Vercel can't. NEXT_PUBLIC_CONTACT_ENDPOINT can
// override it (for example for a local test).
const CONTACT_ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || 'https://mailer.thynk.uk/api-contact.php';

const SERVICES = [
  'Product Design',
  'Digital / UX',
  'Brand Identity',
  'AI Experience',
  'Packaging',
  'Other',
];

function FadeUp({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px' });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 36 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* Animated underline input */
function Field({ label, type = 'text', name, value, onChange, required = true, multiline = false }) {
  const [focused, setFocused] = useState(false);
  const filled = value.length > 0;

  const baseClass =
    'w-full bg-transparent text-white font-futura outline-none border-b pb-3 pt-6 text-base md:text-[15px] tracking-wide resize-none transition-colors duration-300';
  const borderColor = focused ? '#03FFD1' : 'rgba(255,255,255,0.2)';

  return (
    <div className="relative">
      {/* Floating label */}
      <label
        htmlFor={`field-${name}`}
        className="absolute left-0 font-futura uppercase tracking-[0.3em] pointer-events-none transition-all duration-300"
        style={{
          fontSize: focused || filled ? '10px' : '12px',
          top: focused || filled ? '4px' : '24px',
          color: focused ? '#03FFD1' : 'rgba(255,255,255,0.5)',
        }}
      >
        {label}
      </label>

      {multiline ? (
        <textarea
          id={`field-${name}`}
          name={name}
          rows={4}
          required={required}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={baseClass}
          style={{ borderBottomColor: borderColor, borderBottomWidth: 1, borderBottomStyle: 'solid' }}
        />
      ) : (
        <input
          type={type}
          id={`field-${name}`}
          name={name}
          required={required}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={baseClass}
          style={{ borderBottomColor: borderColor, borderBottomWidth: 1, borderBottomStyle: 'solid' }}
        />
      )}
    </div>
  );
}

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
  });
  const [selected, setSelected] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const toggleService = (s) =>
    setSelected((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (honeypot) {
      setStatus('sent');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      services: selected,
      message: form.message.trim(),
      _gotcha: honeypot,
    };

    const done = () => {
      setStatus('sent');
      setForm({ name: '', email: '', company: '', message: '' });
      setSelected([]);
    };

    // 1. Primary: PHP mailer on the cPanel host. Sends the themed "Message from THYNK"
    //    email to the studio and a confirmation email to the visitor.
    let serverError = '';
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok && data?.ok) return done();
        // Validation / rate-limit errors are the visitor's to fix: show them.
        if (res.status === 400 || res.status === 429) {
          setErrorMsg(data?.error || 'Please check the form and try again.');
          setStatus('error');
          return;
        }
        serverError = data?.error || '';
      }
    } catch {
      // Fall through to FormSubmit
    }

    // 2. Fallback: FormSubmit -> hi2doug@gmail.com (also sends the visitor an auto-reply).
    //    Only a real success counts: an un-activated form answers success:false.
    try {
      const fsRes = await fetch('https://formsubmit.co/ajax/hi2doug@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          company: payload.company || 'Not provided',
          services: payload.services.length ? payload.services.join(', ') : 'Not specified',
          message: payload.message,
          _subject: 'Message from THYNK',
          _replyto: payload.email,
          _template: 'table',
          _captcha: 'false',
          _autoresponse:
            'Thanks for getting in touch with THYNK. Your message reached the studio, and a member of the team will reply within 1-2 business days.',
        }),
      });
      const fsData = await fsRes.json().catch(() => null);
      if (fsRes.ok && (fsData?.success === true || fsData?.success === 'true')) return done();
    } catch {
      // handled below
    }

    setErrorMsg(
      serverError
        ? 'Could not send your message right now. Please email doug@thynk.uk directly.'
        : 'Could not send your message right now. Please check your connection and try again.'
    );
    setStatus('error');
  };

  return (
    <main className="bg-black min-h-screen pt-32 pb-24 px-8 md:px-14 lg:px-20">

      {/* ── Hero ── */}
      <FadeUp>
        <p className="font-futura w-fit bg-thynkRed text-black px-2.5 py-1 text-[10px] tracking-[0.4em] uppercase mb-6">
          Get in Touch
        </p>
      </FadeUp>

      <FadeUp delay={0.06}>
        <h1
          className="font-futura font-bold text-white leading-none tracking-tight mb-16 md:mb-24"
          style={{ fontSize: 'clamp(3rem, 9vw, 9.5rem)' }}
        >
          START A<br />PROJECT.
        </h1>
      </FadeUp>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 max-w-[1200px]">

        {/* ── Left — form ── */}
        <FadeUp delay={0.1}>
          {status === 'sent' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="flex flex-col gap-6 pt-8"
              role="status"
            >
              <span className="font-futura text-thynkGreen text-[10px] tracking-[0.4em] uppercase">
                Message Received
              </span>
              <p
                className="font-futura font-bold text-white leading-tight"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)' }}
              >
                We'll be in<br />touch soon.
              </p>
              <p className="font-futura text-white/40 text-[13px] tracking-wide leading-relaxed mt-2">
                Thank you for reaching out. A member of the THYNK team
                will respond within 1–2 business days.
              </p>
              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 hover:text-thynkGreen border-b border-white/20 hover:border-thynkGreen pb-1 transition-colors"
                >
                  Send another message
                </button>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-10">
              {/* Hidden honeypot for spam bots */}
              <input
                type="text"
                name="_gotcha"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                <Field label="Name" name="name" value={form.name} onChange={set('name')} />
                <Field label="Email" type="email" name="email" value={form.email} onChange={set('email')} />
              </div>

              <Field label="Company / Brand" name="company" value={form.company} onChange={set('company')} required={false} />

              {/* Services */}
              <div>
                <p id="services-label" className="font-futura text-[10px] tracking-[0.4em] uppercase text-white/50 mb-4">
                  I'm interested in
                </p>
                <div className="flex flex-wrap gap-2" role="group" aria-labelledby="services-label">
                  {SERVICES.map((s) => {
                    const active = selected.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleService(s)}
                        aria-pressed={active}
                        className="font-futura text-[10px] tracking-[0.3em] uppercase px-4 py-2 border transition-all duration-250"
                        style={{
                          borderColor: active ? '#03FFD1' : 'rgba(255,255,255,0.2)',
                          color: active ? '#03FFD1' : 'rgba(255,255,255,0.6)',
                          background: active ? 'rgba(3,255,209,0.06)' : 'transparent',
                        }}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Field
                label="Tell us about your project"
                name="message"
                value={form.message}
                onChange={set('message')}
                multiline
              />

              {errorMsg && (
                <p
                  role="alert"
                  className="font-futura text-xs tracking-wide text-thynkRed border border-thynkRed/40 bg-thynkRed/10 px-4 py-3"
                >
                  {errorMsg}
                </p>
              )}

              {/* Submit */}
              <div>
                <motion.button
                  type="submit"
                  disabled={status === 'sending'}
                  aria-busy={status === 'sending'}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className="group relative font-futura text-[10px] tracking-[0.3em] uppercase px-10 py-5 border border-white/20 text-white/70 transition-all duration-300 overflow-hidden hover:border-thynkGreen hover:text-thynkGreen"
                >
                  <span className="absolute inset-0 bg-thynkGreen/5 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-400" />
                  <span className="relative">
                    {status === 'sending' ? 'Sending…' : 'Send Message →'}
                  </span>
                </motion.button>
              </div>
            </form>
          )}
        </FadeUp>

        {/* ── Right — info (email removed) ── */}
        <FadeUp delay={0.18} className="lg:pt-2">
          <div className="flex flex-col gap-12">

            <div>
              <p className="font-futura text-[10px] tracking-[0.4em] uppercase text-white/50 mb-3">
                Studio
              </p>
              <p className="font-futura text-white/50 text-[13px] tracking-wide leading-loose">
                London, United Kingdom<br />
                Working globally
              </p>
            </div>

            <div>
              <p className="font-futura text-[10px] tracking-[0.4em] uppercase text-white/50 mb-3">
                WhatsApp
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Message Doug on WhatsApp, ${WHATSAPP_NUMBER_DISPLAY}`}
                className="group inline-flex items-center gap-4 border border-white/70 px-5 py-4 text-white hover:border-thynkGreen hover:text-thynkGreen focus-visible:outline-none focus-visible:border-thynkGreen focus-visible:text-thynkGreen transition-colors duration-200"
              >
                <WhatsAppIcon className="w-6 h-6 shrink-0" />
                <span className="flex flex-col gap-1">
                  <span className="font-futura text-[11px] tracking-[0.3em] uppercase">Chat with Doug</span>
                  <span className="font-futura text-[13px] tracking-wide text-white/60 group-hover:text-thynkGreen transition-colors duration-200">
                    {WHATSAPP_NUMBER_DISPLAY}
                  </span>
                </span>
                <span aria-hidden="true" className="font-futura text-sm ml-2">→</span>
              </a>
            </div>

            <div>
              <p className="font-futura text-[10px] tracking-[0.4em] uppercase text-white/50 mb-3">
                Response Time
              </p>
              <p className="font-futura text-white/50 text-[13px] tracking-wide">
                1–2 business days
              </p>
            </div>

            <div className="border-t border-white/8 pt-10">
              <p className="font-futura text-[10px] tracking-[0.4em] uppercase text-white/50 mb-4">
                Follow
              </p>
              <div className="flex gap-5">
                {['Instagram', 'LinkedIn', 'X'].map((s) => (
                  <a
                    key={s}
                    href="#"
                    className="font-futura text-[10px] tracking-[0.3em] uppercase text-white/50 hover:text-thynkGreen transition-colors duration-200"
                  >
                    {s}
                  </a>
                ))}
              </div>
            </div>

          </div>
        </FadeUp>

      </div>

      {/* ── Studio visual ── */}
      <FadeUp delay={0.1} className="mt-24 md:mt-32">
        <figure className="relative w-full aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9] overflow-hidden border border-white/10 bg-[#08080a]">
          <img
            src="/assets/contact/studio-desk.jpg"
            alt="Pencil sketches of perfume bottles, a black clay prototype and a steel ruler on a studio desk"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-[50%_40%]"
          />
          <figcaption className="absolute left-0 bottom-0 flex items-center gap-2 bg-black px-3 py-2 font-futura text-[10px] tracking-[0.3em] uppercase text-white/70">
            <span className="w-1.5 h-1.5 bg-thynkRed" />
            Every project starts on paper
          </figcaption>
        </figure>
      </FadeUp>

      {/* ── Bottom statement ── */}
      <FadeUp delay={0.1} className="mt-32 md:mt-40 border-t border-white/8 pt-12">
        <p
          className="font-futura font-bold text-white/8 leading-none tracking-tight"
          style={{ fontSize: 'clamp(3rem, 10vw, 11rem)' }}
        >
          THYNK
        </p>
      </FadeUp>
    </main>
  );
}
