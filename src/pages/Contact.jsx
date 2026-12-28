import { useRef, useState } from 'react';
import { HUBS } from '@/lib/content';
import { scrollTo } from '@/lib/scroll';
import { Stage } from '@/three/Stage';
import { Button, Hinge, Tilt } from '@/components/ui';
import { Quote } from '@/components/Quote';

export default function Contact() {
  const [focus, setFocus] = useState(null);
  const [active, setActive] = useState('scarborough');
  const scene = useRef(null);
  const hub = HUBS.find((h) => h.id === active);
  const zoom = (id) => {
    setFocus(id);
    scene.current?.select(id);
    if (id) setActive(id);
  };
  return (
    <>
      <section className="chero">
        <div className="chero__map" data-cursor="Pick a hub">
          <Stage scene="ontario" label="3D map of Ontario with our three hubs" options={{ onSelect: zoom }} onReady={(h) => { scene.current = h; }} />
        </div>
        <div className="wrap chero__copy">
          <h1>Talk to someone in Ontario</h1>
          <p>Dispatch answers 24 hours a day. For everything else, write to the hub nearest you.</p>
          <Button onClick={() => scrollTo('#quote')}>Send a message</Button>
          <div className="tabs" role="group" aria-label="Zoom the map">
            {HUBS.map((h) => <button key={h.id} type="button" aria-pressed={focus === h.id} onClick={() => zoom(focus === h.id ? null : h.id)}>{h.city}</button>)}
          </div>
        </div>
      </section>

      <section className="wrap facilities" aria-label="Our hubs">
        {HUBS.map((h) => (
          <Tilt key={h.id} max={6} className={`facility ${active === h.id ? 'is-on' : ''}`}>
            <h2>{h.city}</h2><strong>{h.region}</strong>
            <address>{h.street}<br />{h.postal}</address>
            <p>{h.hours}. Technicians on call 24/7.</p><p>{h.note}</p>
            <div className="row">
              <button type="button" className="link" onClick={() => { setActive(h.id); scrollTo('#maps'); }}>View on map</button>
              <a className="link" href={h.link} target="_blank" rel="noreferrer">Directions</a>
            </div>
          </Tilt>
        ))}
      </section>

      <section className="wrap maps" id="maps">
        <Hinge>Find the door</Hinge>
        <div className="tabs" role="group" aria-label="Hub shown on the map">
          {HUBS.map((h) => <button key={h.id} type="button" aria-pressed={active === h.id} onClick={() => setActive(h.id)}>{h.city}</button>)}
        </div>
        <div className="maps__frame"><iframe key={hub.id} src={hub.embed} title={`Google map of the ${hub.city} hub`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
      </section>

      <Quote
        title="Send a message" text="It goes to the hub you choose. For a machine that is down right now, call the toll-free line instead."
        choice="hub" value={hub.city} onChoice={(city) => setActive(HUBS.find((h) => h.city === city).id)} button="Send message" needMessage
      />
    </>
  );
}
