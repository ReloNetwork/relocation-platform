'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FunnelBrief, LAND_READY, routeLandReady } from '@/lib/land-ready';
import { trackCommercialEvent } from '@/lib/commercial-analytics';

export default function FunnelNextStep({ brief }: { brief?: FunnelBrief }) {
  const [urgent, setUrgent] = useState(brief?.urgent || false);
  const [workshopAt, setWorkshopAt] = useState<string | null>(LAND_READY.workshopAt);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    fetch('/api/funnel/config').then(r => r.ok ? r.json() : null).then(data => {
      setWorkshopAt(data && ('workshopAt' in data) ? data.workshopAt : null);
    }).catch(() => setWorkshopAt(null));
  }, []);
  const route = routeLandReady({ moveDate: brief?.moveDate || '', housing: brief?.housing || 'rent', household: brief?.household || 'solo', urgent }, now || new Date(LAND_READY.registrationAt), workshopAt);
  return <div className="funnel-next-step">
    <p className="funnel-kicker">YOUR NEXT STEP</p>
    <label className="funnel-check"><input type="checkbox" checked={urgent} onChange={e => setUrgent(e.target.checked)} />I need to move soon or have an urgent deadline.</label>
    <p>{route.reason}</p>
    <Link className="funnel-button" href={route.href} onClick={() => trackCommercialEvent('funnel_next_step_opened', 'relocation', { route: route.kind })}>{route.label}</Link>
    <Link className="funnel-text-link" href="/land-ready">Read the Land Ready offer</Link>
  </div>;
}
