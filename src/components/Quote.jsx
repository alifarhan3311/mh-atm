import { useEffect, useRef, useState } from 'react';
import { EMAIL, HUBS, MACHINE_OPTIONS, PHONE, PHONE_LOCAL, PROGRAMS, SERVICE_OPTIONS } from '@/lib/content';
import { Button, Hinge, Leaf, Rise } from './ui';

const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;
const BLANK = { name: '', business: '', email: '', phone: '', message: '' };
const RULES = {
  name: (v) => (v.trim() ? '' : 'Enter your name'),
  business: (v) => (v.trim() ? '' : 'Enter your business name'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email like name@business.ca'),
  phone: (v) => (/^1?\d{10}$/.test(v.replace(/\D/g, '')) ? '' : 'Enter a 10-digit phone number'),
};

/** Posts to VITE_FORM_ENDPOINT when set; otherwise hands the message to the visitor's email app. */
async function deliver(subject, fields) {
  if (ENDPOINT) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ subject, ...fields }),
    });
    if (!response.ok) throw new Error(`Form endpoint answered ${response.status}`);
    return 'sent';
  }
  const body = Object.entries(fields).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return 'mail';
}

const CHOICES = {
  program: { label: 'Program', options: PROGRAMS.map((p) => p.name) },
  machine: { label: 'Machine', options: MACHINE_OPTIONS },
  service: { label: 'Service', options: SERVICE_OPTIONS },
  hub: { label: 'Nearest hub', options: HUBS.map((h) => h.city) },
};

/** Contact form. `choice` picks the dropdown; its value lives in the parent so page sections can set it. */
export function Quote({ title, text, choice, value, onChoice, notes = '', button = 'Send request', needMessage = false }) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const formRef = useRef(null);
  const doneRef = useRef(null);
  const field = CHOICES[choice];

  useEffect(() => { if (notes) setForm((f) => ({ ...f, message: notes })); }, [notes]);
  useEffect(() => { if (status === 'sent' || status === 'mail') doneRef.current?.focus(); }, [status]);

  const rules = needMessage ? { ...RULES, message: (v) => (v.trim() ? '' : 'Tell us what you need') } : RULES;
  const names = Object.keys(rules);
  const done = names.filter((n) => !rules[n](form[n])).length / names.length;
  const set = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    if (errors[name]) setErrors({ ...errors, [name]: rules[name]?.(e.target.value) });
  };
  const submit = async (e) => {
    e.preventDefault();
    const found = Object.fromEntries(names.map((n) => [n, rules[n](form[n])]).filter(([, v]) => v));
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    setStatus('sending');
    try {
      setStatus(await deliver(`${title}: ${form.business}`, {
        Name: form.name, Business: form.business, Email: form.email, Phone: form.phone, [field.label]: value, Message: form.message,
      }));
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };
  const input = (name, label, props = {}) => {
    const Tag = props.rows ? 'textarea' : 'input';
    return (
      <div className={`field ${props.rows ? 'field--wide' : ''}`}>
        <label htmlFor={`f-${name}`}>{label}</label>
        <Tag id={`f-${name}`} name={name} value={form[name]} onChange={set(name)} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `e-${name}` : undefined} {...props} />
        {errors[name] && <p id={`e-${name}`} className="field__error">{errors[name]}</p>}
      </div>
    );
  };

  return (
    <section className="quote" id="quote">
      <div className="wrap quote__grid">
        <div className="quote__side">
          <Hinge>{title}</Hinge>
          <p>{text}</p>
          <ul>
            <li><a href={PHONE.href}>{PHONE.label}</a>Toll-free, day or night</li>
            <li><a href={PHONE_LOCAL.href}>{PHONE_LOCAL.label}</a>GTA direct</li>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a>Email</li>
          </ul>
        </div>
        <Rise className="quote__stage">
          {status === 'sent' || status === 'mail' ? (
            <div className="quote__card quote__done" ref={doneRef} tabIndex={-1}>
              <Leaf />
              <h3>{status === 'sent' ? 'Request sent' : 'One more step'}</h3>
              <p>{status === 'sent' ? `Thanks, ${form.name.split(' ')[0]}. We’ll call you at ${form.phone}.` : `Your email app should now be open with your request filled in. Press send there and it reaches us at ${EMAIL}.`}</p>
              <Button tone="ink" onClick={() => { setForm(BLANK); setStatus('idle'); }}>Start another</Button>
            </div>
          ) : (
            <form className="quote__card" ref={formRef} onSubmit={submit} noValidate>
              <div className="quote__bar" role="progressbar" aria-label="Form completed" aria-valuenow={Math.round(done * 100)}><i style={{ transform: `scaleX(${done})` }} /></div>
              {input('name', 'Your name', { autoComplete: 'name' })}
              {input('business', 'Business name', { autoComplete: 'organization' })}
              {input('email', 'Email', { type: 'email', autoComplete: 'email' })}
              {input('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
              <div className="field field--wide">
                <label htmlFor="f-choice">{field.label}</label>
                <select id="f-choice" value={value} onChange={(e) => onChoice(e.target.value)}>{field.options.map((o) => <option key={o}>{o}</option>)}</select>
              </div>
              {input('message', needMessage ? 'Message' : 'Anything we should know? (optional)', { rows: 4 })}
              {status === 'failed' && <p className="field__error field--wide" role="alert">The request didn’t go through. Try again, or call {PHONE.label}.</p>}
              <Button type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : button}</Button>
            </form>
          )}
        </Rise>
      </div>
    </section>
  );
}
