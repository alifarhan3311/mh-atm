import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { SERVICES } from '@/lib/content';
import { clamp01, useReducedMotion } from '@/lib/motion';
import { lockScroll, scrollTo, useScrollProgress } from '@/lib/scroll';
import { Button, Leaf } from '@/components/ui';
import { Tornado } from '@/components/Tornado';
import { Quote } from '@/components/Quote';

const STEP = 360 / SERVICES.length;

function Detail({ service, onClose, onInquire }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    lockScroll(true);
    return () => {
      lockScroll(false);
      dialog.close();
    };
  }, []);
  return (
    <dialog ref={ref} className="detail" aria-labelledby="detail-title" data-lenis-prevent onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="detail__inner">
        <button type="button" className="detail__close" onClick={onClose} aria-label="Close"><X /></button>
        <img src={service.image} alt="" />
        <h2 id="detail-title">{service.name}</h2>
        <p>{service.detail}</p>
        <div className="detail__cols">
          <div><h3>What we do</h3><ul>{service.can.map((c) => <li key={c}><Leaf />{c}</li>)}</ul></div>
          <div><h3>Included</h3><ul>{service.included.map((c) => <li key={c}><Leaf />{c}</li>)}</ul><p>Available from all three hubs: Scarborough, Mississauga and Timmins.</p></div>
        </div>
        <Button onClick={onInquire}>Ask about this service</Button>
      </div>
    </dialog>
  );
}

export default function Services() {
  const [service, setService] = useState(SERVICES[0].name);
  const [detail, setDetail] = useState(null);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const wheel = useRef(null);
  const reduced = useReducedMotion();

  useScrollProgress(ref, (p) => {
    const at = p * (SERVICES.length - 1);
    const i = Math.min(SERVICES.length - 2, Math.floor(at));
    // Each face rests square to the viewer before the drum turns on.
    const t = clamp01((at - i - 0.25) / 0.5);
    const eased = i + (reduced ? Math.round(t) : t * t * (3 - 2 * t));
    wheel.current.style.setProperty('--turn', `${eased * STEP}deg`);
    setActive(Math.round(eased));
  });
  const jump = (i) => scrollTo(ref.current.offsetTop + (ref.current.offsetHeight - window.innerHeight) * (i / (SERVICES.length - 1)));

  return (
    <>
      <section className="shero">
        <Tornado />
        <div className="shero__copy">
          <h1>Everything behind the cash</h1>
          <p>Cash, processing, equipment, connection and repairs, all from one Ontario team.</p>
          <Button onClick={() => scrollTo('#quote')}>Ask about a service</Button>
        </div>
      </section>

      <section className="drum" ref={ref} aria-label="Our services">
        <div className="drum__sticky wrap">
          <div className="drum__copy">
            {SERVICES.map((s, i) => (
              <div key={s.id} className={i === active ? 'is-on' : i < active ? 'is-past' : ''} inert={i !== active}>
                <h2>{s.name}</h2><p>{s.summary}</p>
                <Button tone="ink" onClick={() => setDetail(s)}>See full details</Button>
              </div>
            ))}
          </div>
          <div className="drum__view" aria-hidden="true">
            <div className="drum__wheel" ref={wheel}>
              {SERVICES.map((s, i) => <figure key={s.id} style={{ '--a': `${-i * STEP}deg` }}><img src={s.image} alt="" /></figure>)}
            </div>
          </div>
          <div className="tabs drum__tabs" role="group" aria-label="Services">
            {SERVICES.map((s, i) => <button key={s.id} type="button" aria-pressed={i === active} onClick={() => jump(i)}>{s.name}</button>)}
          </div>
        </div>
      </section>

      <Quote title="Ask about a service" text="Take one service or all five. Tell us what you run today and we’ll suggest what to change." choice="service" value={service} onChoice={setService} />
      {detail && <Detail service={detail} onClose={() => setDetail(null)} onInquire={() => { setService(detail.name); setDetail(null); setTimeout(() => scrollTo('#quote'), 60); }} />}
    </>
  );
}
