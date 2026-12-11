// @ts-nocheck
'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Note, Tick } from '../../components/contact/Guide';
import { WhatsAppDoodle, WHATSAPP_URL } from '../../components/WhatsApp';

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

/* Animated underline input. What the visitor types is written in Indie
   Flower, the same hand as the guide notes. */
function Field({
  label,
  type = 'text',
  name,
  value,
  onChange,
  required = true,
  multiline = false,
  autoComplete,
  onFocusField,
  onBlurField,
  hint = null,
  done = false,
}) {
  const [focused, setFocused] = useState(false);
  const filled = value.length > 0;

  // The message box starts as one line on its underline and grows with
  // the text, so what's typed always sits right on the line.
  const areaRef = useRef(null);
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value, multiline]);

  const baseClass =
    'w-full bg-transparent text-white font-hand outline-none border-b pb-2 pt-6 pr-8 text-[22px] leading-snug tracking-wide resize-none transition-colors duration-300 caret-thynkGreen';
  const borderColor = focused ? '#03FFD1' : done ? 'rgba(3,255,209,0.45)' : 'rgba(255,255,255,0.2)';

  const common = {
    id: `field-${name}`,
    name,
    required,
    value,
    onChange,
    autoComplete,
    onFocus: () => {
      setFocused(true);
      onFocusField?.(name);
    },
    onBlur: () => {
      setFocused(false);
      onBlurField?.(name);
    },
    className: baseClass,
    style: { borderBottomColor: borderColor, borderBottomWidth: 1, borderBottomStyle: 'solid' },
  };

  return (
    <div className="relative">
      {/* Floating label */}
      <label
        htmlFor={`field-${name}`}
        className="absolute left-0 font-futura uppercase tracking-[0.3em] pointer-events-none transition-all duration-300"
        style={{
          fontSize: focused || filled ? '10px' : '12px',
          top: focused || filled ? '4px' : '28px',
          color: focused ? '#03FFD1' : 'rgba(255,255,255,0.5)',
        }}
      >
        {label}
      </label>

      {multiline ? (
        <textarea ref={areaRef} rows={1} {...common} className={`${baseClass} overflow-hidden block`} />
      ) : (
        <input type={type} {...common} />
      )}

      {/* Done: a hand-drawn tick at the end of the line */}
      <AnimatePresence>
        {done && (
          <motion.span
            key="tick"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute right-0 bottom-3"
          >
            <Tick />
          </motion.span>
        )}
      </AnimatePresence>

      {/* Guide note: sits in the gap above the field, arrow pointing in */}
      <AnimatePresence>{hint}</AnimatePresence>
    </div>
  );
}

// Guide notes sit in the gap above a field: the arrow starts at the field's
// left edge and the words run off to its right.
const HINT_POS = 'absolute left-0 bottom-full -mb-1 gap-0.5';
const ARROW_DIP = '-ml-1.5';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* Handwritten nudge under the WhatsApp button: writes itself in once it
   scrolls into view (on phones it's below the form). */
function WhatsAppNote() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  return (
    <div ref={ref} className="min-h-[96px] pl-6 pt-1">
      {inView && (
        <Note id="whatsapp" dir="up" delay={0.3}>
          rather talk to me directly?
          <br />
          skip the form &amp; WhatsApp me :)
        </Note>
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
  const [sentName, setSentName] = useState('');
  const [waReplay, setWaReplay] = useState(0);

  // Arriving from the Lab's "Build a scent": start the message with it.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const scent = (q.get('scent') || '').slice(0, 40);
    const notes = (q.get('notes') || '').slice(0, 120);
    if (!scent) return;
    setForm((f) =>
      f.message
        ? f
        : { ...f, message: `I built "${scent}" in the Lab${notes ? ` (${notes})` : ''} and I'd love to make a fragrance like it.` }
    );
  }, []);

  // Which part of the form the visitor is on. Blur waits a tick so that
  // moving from one field to the next doesn't flash the guide back to the
  // first empty field in between.
  const [focus, setFocus] = useState(null);
  const onFocusField = (k) => setFocus(k);
  const onBlurField = (k) => setTimeout(() => setFocus((f) => (f === k ? null : f)), 0);

  const firstName = form.name.trim().split(/\s+/)[0].slice(0, 10);
  const nameDone = form.name.trim().length > 1;
  const emailDone = EMAIL_RE.test(form.email.trim());
  const messageDone = form.message.trim().length > 0;
  const allDone = nameDone && emailDone && messageDone;

  // The step the guide points at: wherever the visitor is, otherwise the
  // first thing still to do. Services and company are optional, so they're
  // only suggested before the message is written.
  const nextStep = !nameDone
    ? 'name'
    : !emailDone
    ? 'email'
    : selected.length === 0 && !messageDone
    ? 'services'
    : !messageDone
    ? 'message'
    : 'submit';
  const step = focus || nextStep;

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
      setSentName(firstName);
      setFocus(null);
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
      // Network failure: handled below
    }

    setErrorMsg(
      serverError
        ? 'Could not send your message right now. Please email doug@thynk.uk or message us on WhatsApp.'
        : 'Could not send your message right now. Please check your connection and try again, or message us on WhatsApp.'
    );
    setStatus('error');
  };

  return (
    <main className="bg-black min-h-screen overflow-x-clip pt-32 pb-24 px-8 md:px-14 lg:px-20">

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
              <p className="font-hand text-thynkGreen text-[24px] leading-tight -rotate-2 w-fit">
                {sentName ? `thank you, ${sentName}! talk soon :)` : 'thank you! talk soon :)'}
              </p>
              <p className="font-futura text-white/50 text-[13px] tracking-wide leading-relaxed mt-2">
                Thank you for reaching out. Your message is with the THYNK
                studio and we'll get back to you personally.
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
            <form onSubmit={handleSubmit} className="flex flex-col gap-14">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-14">
                <Field
                  label="Name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={set('name')}
                  onFocusField={onFocusField}
                  onBlurField={onBlurField}
                  done={nameDone}
                  hint={
                    step === 'name' && (
                      <Note
                        key="name"
                        id={nameDone ? 'name-hi' : 'name'}
                        delay={focus ? 0 : 1}
                        className={HINT_POS}
                        arrowClassName={ARROW_DIP}
                      >
                        {nameDone ? `hello, ${firstName}!` : 'start here: your name'}
                      </Note>
                    )
                  }
                />
                <Field
                  label="Email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set('email')}
                  onFocusField={onFocusField}
                  onBlurField={onBlurField}
                  done={emailDone}
                  hint={
                    step === 'email' && (
                      <Note
                        key="email"
                        id={emailDone ? 'email-ok' : form.email ? 'email-typing' : 'email'}
                        className={HINT_POS}
                        arrowClassName={ARROW_DIP}
                      >
                        {emailDone
                          ? 'perfect, we’ll write back here'
                          : form.email
                          ? 'keep going…'
                          : nameDone
                          ? `hi ${firstName}! now your email`
                          : 'your email, so we can reply'}
                      </Note>
                    )
                  }
                />
              </div>

              <Field
                label="Company / Brand"
                name="company"
                autoComplete="organization"
                value={form.company}
                onChange={set('company')}
                required={false}
                onFocusField={onFocusField}
                onBlurField={onBlurField}
                done={form.company.trim().length > 1}
                hint={
                  step === 'company' && (
                    <Note key="company" id="company" className={HINT_POS} arrowClassName={ARROW_DIP}>
                      your brand? (optional)
                    </Note>
                  )
                }
              />

              {/* Services */}
              <div
                className="relative"
                onFocus={() => setFocus('services')}
                onBlur={() => onBlurField('services')}
              >
                <AnimatePresence>
                  {step === 'services' && (
                    <Note
                      key="services"
                      id={selected.length ? 'services-more' : 'services'}
                      className={HINT_POS}
                      arrowClassName={ARROW_DIP}
                    >
                      {selected.length ? 'good choice! any more?' : 'so, what would you like to do?'}
                    </Note>
                  )}
                </AnimatePresence>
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
                        className="font-futura text-[10px] tracking-[0.3em] uppercase px-4 py-2.5 border transition-all duration-250 hover:border-white/60 hover:text-white active:scale-[0.97]"
                        style={{
                          borderColor: active ? '#03FFD1' : 'rgba(255,255,255,0.2)',
                          color: active ? '#03FFD1' : 'rgba(255,255,255,0.6)',
                          background: active ? 'rgba(3,255,209,0.08)' : 'transparent',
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
                onFocusField={onFocusField}
                onBlurField={onBlurField}
                done={messageDone}
                hint={
                  step === 'message' && (
                    <Note
                      key="message"
                      id={messageDone ? 'message-ok' : 'message'}
                      className={HINT_POS}
                      arrowClassName={ARROW_DIP}
                    >
                      {messageDone ? 'lovely, tell us more…' : 'now, tell us a little about it'}
                    </Note>
                  )
                }
              />

              {errorMsg && (
                <p
                  role="alert"
                  className="font-futura text-xs tracking-wide text-thynkRed border border-thynkRed/40 bg-thynkRed/10 px-4 py-3"
                >
                  {errorMsg}
                </p>
              )}

              {/* Submit, with its note: to the right on wider screens, below on phones */}
              <div
                className="relative w-fit pb-20 sm:pb-0"
                onFocus={() => setFocus('submit')}
                onBlur={() => onBlurField('submit')}
              >
                <AnimatePresence>
                  {step === 'submit' && (
                    <Note
                      key="submit-side"
                      id={status === 'sending' ? 'sending' : 'submit'}
                      dir="left"
                      className="hidden sm:flex absolute left-full top-1/2 -translate-y-1/2 ml-2 gap-1"
                      arrowClassName="mb-1"
                    >
                      {status === 'sending' ? 'off it goes…' : 'all set! click this one'}
                    </Note>
                  )}
                  {step === 'submit' && (
                    <Note
                      key="submit-below"
                      id={status === 'sending' ? 'sending' : 'submit'}
                      dir="up"
                      className="sm:hidden absolute left-10 top-full -mt-[72px]"
                    >
                      {status === 'sending' ? 'off it goes…' : 'all set! tap this one'}
                    </Note>
                  )}
                </AnimatePresence>
                <motion.button
                  type="submit"
                  disabled={status === 'sending'}
                  aria-busy={status === 'sending'}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  className={`group relative font-futura text-[10px] tracking-[0.3em] uppercase px-10 py-5 border transition-all duration-300 overflow-hidden hover:border-thynkGreen hover:text-thynkGreen ${
                    allDone ? 'border-thynkGreen text-thynkGreen' : 'border-white/20 text-white/70'
                  }`}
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
                aria-label="Message Doug on WhatsApp"
                onMouseEnter={() => setWaReplay((n) => n + 1)}
                onFocus={() => setWaReplay((n) => n + 1)}
                className="group inline-flex items-center gap-4 border border-thynkGreen bg-thynkGreen/5 px-5 py-4 text-thynkGreen shadow-[4px_4px_0_0_#03FFD1] hover:bg-thynkGreen/10 hover:shadow-[6px_6px_0_0_#03FFD1] hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:bg-thynkGreen/10 transition-[background-color,box-shadow,transform] duration-200"
              >
                <WhatsAppDoodle className="w-12 h-12" replay={waReplay} margin="0px 0px -10% 0px" />
                <span className="flex flex-col gap-1">
                  <span className="font-futura text-[11px] tracking-[0.3em] uppercase">Chat with Doug</span>
                  <span className="font-futura text-[13px] tracking-wide text-white/80">
                    on WhatsApp
                  </span>
                </span>
                <span aria-hidden="true" className="font-futura text-sm ml-2">→</span>
              </a>
              <WhatsAppNote />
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
        {/* Decorative watermark: drawn as CSS content so it isn't read out
            or judged as body text. */}
        <p
          aria-hidden="true"
          data-text="THYNK"
          className="font-futura font-bold text-white/8 leading-none tracking-tight before:content-[attr(data-text)]"
          style={{ fontSize: 'clamp(3rem, 10vw, 11rem)' }}
        />
      </FadeUp>
    </main>
  );
}
