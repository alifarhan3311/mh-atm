import { useState } from 'react';
import { PROGRAMS, VENUES } from '@/lib/content';
import { Button, Hinge, Leaf, Odometer, Rise } from './ui';

const cad = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
const TALLEST = 26;

function CashStack({ share, amount }) {
  const count = Math.max(3, Math.min(TALLEST, Math.round(amount / 420)));
  return (
    <div className="cash" aria-hidden="true">
      <div className="cash__pile" style={{ '--n': count }}>
        {Array.from({ length: TALLEST }, (_, i) => (
          <div key={i} className={`note note--${i % 5} ${i < count ? 'is-in' : ''}`} style={{ '--i': i, '--r': `${((i * 37) % 9) - 4}deg` }}>
            {i === count - 1 && <><Leaf /><b>{Math.round(share * 100)}%</b></>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Simulator({ onLock }) {
  const [venue, setVenue] = useState(VENUES[0]);
  const [tx, setTx] = useState(VENUES[0].tx);
  const [fee, setFee] = useState(VENUES[0].fee);
  const [id, setId] = useState('cash-load');
  const program = PROGRAMS.find((p) => p.id === id);
  const monthly = (p) => Math.round(tx * 30 * fee * p.share);
  const month = monthly(program);

  return (
    <section className="sim" id="simulator">
      <div className="wrap">
        <Hinge>What would it earn at your place?</Hinge>
        <Rise from={24}>
          <div className="sim__grid">
            <div className="sim__controls">
              <fieldset>
                <legend>Your venue</legend>
                <div className="chips">
                  {VENUES.map((v) => (
                    <button key={v.id} type="button" aria-pressed={venue?.id === v.id} onClick={() => { setVenue(v); setTx(v.tx); setFee(v.fee); }}>{v.label}</button>
                  ))}
                </div>
              </fieldset>
              <label className="slider">
                <span>Withdrawals a day<output>{tx}</output></span>
                <input type="range" min="10" max="120" step="5" value={tx} style={{ '--v': (tx - 10) / 110 }} onChange={(e) => { setTx(+e.target.value); setVenue(null); }} />
              </label>
              <label className="slider">
                <span>Surcharge per withdrawal<output>${fee.toFixed(2)}</output></span>
                <input type="range" min="2.5" max="4.5" step="0.25" value={fee} style={{ '--v': (fee - 2.5) / 2 }} onChange={(e) => { setFee(+e.target.value); setVenue(null); }} />
              </label>
              <fieldset>
                <legend>Your program</legend>
                <div className="compare">
                  {PROGRAMS.map((p) => (
                    <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
                      <i style={{ transform: `scaleX(${p.share})` }} />
                      <span>{p.short}</span><b>{cad.format(monthly(p))}</b>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="sim__result">
              <CashStack share={program.share} amount={month} />
              <p className="sim__total"><Odometer value={cad.format(month)} /><span>a month, or {cad.format(month * 12)} a year</span></p>
              <Button tone="red" onClick={() => onLock(program.name, `Estimate: ${tx} withdrawals a day at $${fee.toFixed(2)}${venue ? ` (${venue.label.toLowerCase()})` : ''}, about ${cad.format(month)} a month on ${program.name}.`)}>Use this estimate</Button>
              <small>An estimate over 30 days{id === 'turnkey' ? ', at an average 40% share' : ''}. Your agreement sets the final split.</small>
            </div>
          </div>
        </Rise>
      </div>
    </section>
  );
}
