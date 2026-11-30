'use client';
import { FormEvent, useId, useState } from 'react';
import Link from 'next/link';
import { FunnelBrief, FunnelRoute, LAND_READY } from '@/lib/land-ready';
import { trackCommercialEvent } from '@/lib/commercial-analytics';

export default function FunnelSignup({ source, onComplete }: {
  source: 'ask-relo' | 'sales-video' | 'workshop';
  onComplete?: (brief: FunnelBrief) => void;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ nextStep: FunnelRoute; newsletter: string } | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const brief: FunnelBrief = {
      moveDate: String(form.get('moveDate') || ''), urgent: form.get('urgent') === 'on',
      housing: form.get('housing') as FunnelBrief['housing'], household: form.get('household') as FunnelBrief['household'],
    };
    try {
      const stored = localStorage.getItem('ask_relo_session_id');
      const sessionId = stored && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(stored) ? stored : crypto.randomUUID();
      localStorage.setItem('ask_relo_session_id', sessionId);
      const response = await fetch('/api/funnel/lead', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...brief, sessionId, source, name: form.get('name'), email: form.get('email'),
          serviceConsent: form.get('serviceConsent') === 'on', newsletterConsent: form.get('newsletterConsent') === 'on', website: form.get('website') }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'We could not save your details.');
      setResult(data);
      sessionStorage.setItem('land_ready_brief', JSON.stringify(brief));
      trackCommercialEvent('funnel_signup_completed', 'relocation', { source, route: data.nextStep.kind });
      onComplete?.(brief);
    } catch (err) { setError(err instanceof Error ? err.message : 'Please try again shortly.'); }
    finally { setBusy(false); }
  }
  if (result) return <div className="funnel-signup" role="status">
    <h3>Your next step is ready.</h3><p>{result.nextStep.reason}</p>
    <Link href={result.nextStep.href} className="funnel-button">{result.nextStep.label}</Link>
    {result.newsletter === 'failed' && <p>We saved your move details, but could not add you to The London Brief. You can <Link href="/newsletter">try subscribing again</Link>.</p>}
    {result.newsletter === 'pending' && <p>Your newsletter request has been sent. Check your inbox for any confirmation needed.</p>}
    {result.newsletter === 'subscribed' && <p>You are also subscribed to The London Brief.</p>}
    {source === 'workshop' && <p>This saves your interest only. A place is confirmed after ticket payment.</p>}
  </div>;
  return <form className="funnel-signup" onSubmit={submit}>
    <p className="funnel-kicker">YOUR LONDON MOVE</p>
    <h3>{source === 'ask-relo' ? 'Make your next step personal.' : source === 'workshop' ? 'Register your interest.' : 'Find your next step.'}</h3>
    <p>Share a few details so we can point you towards the right Land Ready next step.</p>
    <div className="funnel-form-grid">
      <label htmlFor={`${id}-name`}>First name<input id={`${id}-name`} name="name" autoComplete="given-name" maxLength={100} /></label>
      <label htmlFor={`${id}-email`}>Email address<input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label htmlFor={`${id}-housing`}>Your home search<select id={`${id}-housing`} name="housing"><option value="rent">Renting</option><option value="buy">Buying</option><option value="undecided">Still deciding</option></select></label>
      <label htmlFor={`${id}-household`}>Who is moving?<select id={`${id}-household`} name="household"><option value="solo">Just me</option><option value="couple">Me and my partner</option><option value="family">My family</option></select></label>
      <label htmlFor={`${id}-date`}>Target move date (optional)<input id={`${id}-date`} name="moveDate" type="date" /></label>
    </div>
    <label className="funnel-check"><input name="urgent" type="checkbox" />I have an urgent move or a fixed deadline.</label>
    <label className="funnel-check"><input name="serviceConsent" type="checkbox" required />Save these details and use them to help with my move. <Link href="/privacy">Privacy notice</Link>.</label>
    <label className="funnel-check"><input name="newsletterConsent" type="checkbox" />{LAND_READY.newsletterConsent}</label>
    <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <button className="funnel-button" disabled={busy} type="submit">{busy ? 'Saving…' : 'Show my next step'}</button>
    {error && <p className="funnel-error" role="alert">{error}</p>}
  </form>;
}
