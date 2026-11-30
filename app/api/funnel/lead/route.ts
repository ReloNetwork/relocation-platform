import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { funnelLeadSchema, LAND_READY, routeLandReady } from '@/lib/land-ready';
import { getLandReadyConfig } from '@/lib/land-ready-server';
import { createServiceClient } from '@/lib/supabase/service';
import { beehiiv } from '@/lib/beehiiv';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'Please submit from the Relo Network website.' }, { status: 403 });
  }
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4000) return NextResponse.json({ error: 'Please shorten your details.' }, { status: 413 });
    body = JSON.parse(raw);
  } catch { return NextResponse.json({ error: 'Please check your details.' }, { status: 400 }); }
  const parsed = funnelLeadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Please enter your email, move details and permission to save them.' }, { status: 400 });
  if (!process.env.ASK_RELO_USAGE_SECRET) return NextResponse.json({ error: 'We cannot save your details just now. Please try again shortly.' }, { status: 503 });
  const lead = parsed.data;
  const nextStep = routeLandReady(lead, new Date(), getLandReadyConfig().workshopAt);
  try {
    const db = createServiceClient();
    const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
    const hash = createHmac('sha256', process.env.ASK_RELO_USAGE_SECRET).update(address).digest('hex');
    const { data, error } = await db.rpc('register_land_ready_lead', {
      p_session_id: lead.sessionId, p_email: lead.email.toLowerCase(), p_name: lead.name,
      p_brief: { moveDate: lead.moveDate, urgent: lead.urgent, housing: lead.housing, household: lead.household },
      p_source: lead.source, p_next_step: nextStep.kind, p_newsletter_consent: lead.newsletterConsent,
      p_consent_version: LAND_READY.consentVersion, p_consent_text: LAND_READY.newsletterConsent, p_ip_hash: hash,
    });
    if (error || !data?.[0]) throw new Error('Lead storage unavailable');
    if (!data[0].allowed) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    let newsletter: 'not-requested' | 'subscribed' | 'pending' | 'failed' = 'not-requested';
    if (lead.newsletterConsent) {
      const result = await beehiiv.subscribe({
        email: lead.email, name: lead.name, source: lead.source, utmCampaign: 'land-ready',
        reactivateExisting: false,
        automationIds: process.env.BEEHIIV_LAND_READY_AUTOMATION_ID ? [process.env.BEEHIIV_LAND_READY_AUTOMATION_ID] : [],
      });
      newsletter = result.success ? (result.status === 'active' ? 'subscribed' : 'pending') : 'failed';
      const { error: syncError } = await db.from('land_ready_leads').update({ newsletter_status: newsletter }).eq('id', data[0].lead_id);
      if (syncError) console.error('Land Ready newsletter status could not be saved');
    }
    return NextResponse.json({ success: true, nextStep, newsletter });
  } catch {
    console.error('Land Ready lead could not be saved');
    return NextResponse.json({ error: 'We could not save your details. Please try again or email hello@therelonetwork.com.' }, { status: 503 });
  }
}
