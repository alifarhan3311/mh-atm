import { PHONE } from '@/lib/content';
import { Button, Leaf } from '@/components/ui';

export default function NotFound() {
  return (
    <section className="lost">
      <p className="lost__code" aria-hidden="true"><span>4</span><Leaf /><span>4</span></p>
      <h1>This page blew away</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <div className="row"><Button to="/">Back to home</Button><Button tone="ink" href={PHONE.href}>{PHONE.label}</Button></div>
    </section>
  );
}
