import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MACHINES, MACHINE_OPTIONS } from '@/lib/content';
import { scrollTo, useScrollProgress } from '@/lib/scroll';
import { Stage } from '@/three/Stage';
import turnkey from '@/assets/turnkey.webp';
import { Button, Hinge, Tilt } from '@/components/ui';
import { Quote } from '@/components/Quote';

const HERO_SPECS = ['Note capacity', 'Cassettes', 'Display', 'Weight'];
const STANDARDS = [
  ['Interac® member', 'Connected directly to the Canadian debit network.'],
  ['Level 1 PCI-PTS', 'Encrypted keypads on every machine we place.'],
  ['EMV chip and tap', 'Works with cards, phones and watches.'],
  ['UL-291 vaults', 'Steel safes bolted to your floor.'],
];

export default function Machines() {
  const [params, setParams] = useSearchParams();
  const fromUrl = MACHINES.find((m) => m.id === params.get('model'))?.name;
  const chosen = fromUrl ?? MACHINE_OPTIONS.at(-1);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const scene = useRef(null);

  useScrollProgress(ref, (p) => {
    const next = Math.min(2, Math.floor(p * 3));
    setActive(next);
    scene.current?.setModel(next);
  });
  const jump = (i) => scrollTo(ref.current.offsetTop + (ref.current.offsetHeight - window.innerHeight) * ((i + 0.5) / 3));
  const setMachine = (name) => {
    const id = MACHINES.find((m) => m.name === name)?.id;
    setParams(id ? { model: id } : {}, { replace: true, preventScrollReset: true });
  };
  const quote = (name) => {
    setMachine(name);
    scrollTo('#quote');
  };

  return (
    <>
      <section className="showroom" ref={ref}>
        <div className={`showroom__sticky is-${active}`}>
          <h1>Pick your machine<small>3D illustration. Finishes vary by model.</small></h1>
          <p className="showroom__ghost" aria-hidden="true">{MACHINES.map((m, i) => <span key={m.id} className={i === active ? 'is-on' : ''}>{m.short.replace(' MX2800SE', '')}</span>)}</p>
          <div className="showroom__stage" data-cursor="Drag or tap">
            <Stage scene="showroom" fallback={turnkey} label="3D ATM. Drag to turn it, click to make a withdrawal." onReady={(h) => { scene.current = h; h.setModel(active); }} />
          </div>
          {MACHINES.map((m, i) => (
            <div key={m.id} className={`model ${i === active ? 'is-on' : ''}`} inert={i !== active}>
              <div className="model__copy"><h2>{m.name}</h2><p>{m.text}</p><Button onClick={() => quote(m.name)}>{`Quote the ${m.short.split(' MX')[0]}`}</Button></div>
              <dl className="model__specs">{HERO_SPECS.map((s, k) => <div key={s} style={{ '--i': k }}><dt>{s}</dt><dd>{m.specs[s]}</dd></div>)}</dl>
            </div>
          ))}
          <div className="tabs showroom__tabs" role="group" aria-label="Models">
            {MACHINES.map((m, i) => <button key={m.id} type="button" aria-pressed={i === active} onClick={() => jump(i)}>{m.short.replace(' MX2800SE', '')}</button>)}
          </div>
        </div>
      </section>

      <section className="wrap specs">
        <Hinge>Side by side</Hinge>
        <div className="table" tabIndex={0} role="region" aria-label="Specification comparison">
          <table>
            <thead><tr><td />{MACHINES.map((m) => <th key={m.id} scope="col">{m.short}</th>)}</tr></thead>
            <tbody>
              {Object.keys(MACHINES[0].specs).map((spec) => (
                <tr key={spec}><th scope="row">{spec}</th>{MACHINES.map((m) => <td key={m.id}>{m.specs[spec]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap standards">
        {STANDARDS.map(([title, text]) => <Tilt key={title} className="standard"><h3>{title}</h3><p>{text}</p></Tilt>)}
      </section>

      <Quote title="Get a price" text="Choose a model, or let us recommend one for your space and traffic." choice="machine" value={chosen} onChoice={setMachine} />
    </>
  );
}
