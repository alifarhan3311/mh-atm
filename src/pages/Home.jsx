import { useState } from 'react';
import { CREDENTIALS, PROGRAMS } from '@/lib/content';
import { scrollTo } from '@/lib/scroll';
import { Marquee, Odometer, ScrubText } from '@/components/ui';
import { Journey } from '@/components/Journey';
import { ProgramStack } from '@/components/ProgramStack';
import { Simulator } from '@/components/Simulator';
import { RouteMap } from '@/components/RouteMap';
import { Hubs } from '@/components/Hubs';
import { Quote } from '@/components/Quote';

const STATS = [['2007', 'Founded in Ontario'], ['10,000+', 'ATMs deployed'], ['3', 'Ontario hubs'], ['24/7', 'Live dispatch']];

export default function Home() {
  const [program, setProgram] = useState(PROGRAMS[0].name);
  const [notes, setNotes] = useState('');
  const choose = (name, message) => {
    setProgram(name);
    if (message) setNotes(message);
    scrollTo('#quote');
  };
  return (
    <>
      <Journey />
      <Marquee items={CREDENTIALS} />
      <section className="mission wrap">
        <ScrubText>We have been putting ATMs in Ontario businesses since 2007, from Toronto corner stores to gas stations on Highway 11, and we keep every one of them stocked, connected and earning.</ScrubText>
        <dl className="stats">
          {STATS.map(([value, label]) => <div key={label}><dd><Odometer value={value} /></dd><dt>{label}</dt></div>)}
        </dl>
      </section>
      <ProgramStack onChoose={choose} />
      <Simulator onLock={choose} />
      <RouteMap />
      <Hubs />
      <Quote
        title="Put an ATM in your business"
        text="Tell us about your venue. An Ontario placement specialist will call you back with a program and a number."
        choice="program" value={program} onChoice={setProgram} notes={notes}
      />
    </>
  );
}
