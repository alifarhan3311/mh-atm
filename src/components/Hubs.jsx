import { useRef, useState } from 'react';
import { HUBS } from '@/lib/content';
import { Stage } from '@/three/Stage';
import { GoLink } from './Transition';
import { Hinge, Roll } from './ui';

export function Hubs() {
  const [open, setOpen] = useState(null);
  const scene = useRef(null);
  const pick = (id) => {
    const next = id === open ? null : id;
    setOpen(next);
    scene.current?.select(next);
  };
  return (
    <section className="hubs">
      <div className="wrap hubs__grid">
        <div>
          <Hinge>Three hubs, one province</Hinge>
          <div className="accordion">
            {HUBS.map((hub) => (
              <div key={hub.id} className={open === hub.id ? 'is-open' : ''}>
                <h3><button type="button" aria-expanded={open === hub.id} aria-controls={`hub-${hub.id}`} onClick={() => pick(hub.id)}>
                  <Roll>{hub.city}</Roll><span>{hub.region}</span><i />
                </button></h3>
                <div id={`hub-${hub.id}`} className="accordion__body" inert={open !== hub.id}><div>
                  <p>{hub.street}, {hub.postal}</p><p>Covers {hub.covers}.</p>
                  <GoLink to="/contact" className="link">Contact this hub</GoLink>
                </div></div>
              </div>
            ))}
          </div>
        </div>
        <div data-cursor="Pick a hub">
          <Stage scene="ontario" label="3D map of Ontario with the Scarborough, Mississauga and Timmins hubs" options={{ onSelect: (id) => { setOpen(id); scene.current?.select(id); } }} onReady={(h) => { scene.current = h; }} />
        </div>
      </div>
    </section>
  );
}
