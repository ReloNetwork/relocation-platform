import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { routeLandReady, funnelLeadSchema, LAND_READY } from '@/lib/land-ready';
import { buildFunnelContext, getLandReadyConfig, workshopIsOpen } from '@/lib/land-ready-server';
import { getRouteDecision } from '@/lib/route-policy';

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), subscribe: vi.fn(), update: vi.fn(), eq: vi.fn() }));
vi.mock('@/lib/supabase/service', () => ({ createServiceClient: () => ({ rpc: mocks.rpc, from: () => ({ update: mocks.update }) }) }));
vi.mock('@/lib/beehiiv', () => ({ beehiiv: { subscribe: mocks.subscribe } }));
import { POST } from '@/app/api/funnel/lead/route';

const brief = { moveDate: '', urgent: false, housing: 'rent' as const, household: 'solo' as const };
const lead = { ...brief, sessionId: 'd87c9d13-05cd-4ec0-a270-646ea1988586', email: 'mover@example.test', name: 'Example', source: 'ask-relo', serviceConsent: true, newsletterConsent: false };
function request(body: unknown, origin = 'https://example.test') {
  return new NextRequest('https://example.test/api/funnel/lead', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-30T12:00:00Z'));
  vi.stubEnv('ASK_RELO_USAGE_SECRET', 'test-only');
  mocks.rpc.mockResolvedValue({ data: [{ allowed: true, lead_id: 'saved-id' }], error: null });
  mocks.update.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockResolvedValue({ error: null });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe('Land Ready routing', () => {
  it('uses the workshop at the exact ten-day boundary, including an urgent move', () => {
    expect(routeLandReady(brief, new Date('2027-01-11T13:00:00Z')).kind).toBe('workshop-ticket');
    expect(routeLandReady({ ...brief, urgent: true }, new Date('2027-01-11T13:00:00Z')).kind).toBe('workshop-ticket');
    expect(routeLandReady(brief, new Date('2027-01-11T12:59:59Z')).kind).toBe('workshop-reserve');
  });
  it('routes urgent or imminent moves directly when the workshop is weeks away', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    expect(routeLandReady({ ...brief, urgent: true }, now).href).toBe('/land-ready/introduction');
    expect(routeLandReady({ ...brief, moveDate: '2026-12-20' }, now).kind).toBe('sales-video');
    expect(routeLandReady({ ...brief, moveDate: '2027-03-01' }, now).kind).toBe('workshop-reserve');
  });
  it('never routes to a workshop that has started, expired or has no scheduled date', () => {
    expect(routeLandReady(brief, new Date(LAND_READY.workshopAt)).kind).toBe('sales-video');
    expect(routeLandReady(brief, new Date('2027-02-01')).kind).toBe('sales-video');
    expect(routeLandReady(brief, new Date('2026-12-01'), null).kind).toBe('sales-video');
    expect(routeLandReady(brief, new Date('2026-12-01'), 'invalid').kind).toBe('sales-video');
  });
  it('rejects invalid dates, a honeypot, and absent service permission', () => {
    expect(funnelLeadSchema.safeParse(lead).success).toBe(true);
    for (const change of [{ moveDate: '2027-02-30' }, { website: 'spam' }, { serviceConsent: false }, { email: 'invalid' }]) {
      expect(funnelLeadSchema.safeParse({ ...lead, ...change }).success).toBe(false);
    }
  });
  it('keeps prices and checkout separate until explicitly enabled with safe links', () => {
    vi.stubEnv('LAND_READY_RENTAL_PAYMENT_LINK', 'https://buy.stripe.com/example');
    vi.stubEnv('LAND_READY_SALES_ENABLED', '');
    expect(getLandReadyConfig().rentalCheckout).toBeNull();
    vi.stubEnv('LAND_READY_SALES_ENABLED', '1');
    expect(getLandReadyConfig().rentalCheckout).toBe('https://buy.stripe.com/example');
    for (const value of ['javascript:alert(1)', 'https://buy.stripe.com.evil.test/x', 'https://user:secret@buy.stripe.com/x']) {
      vi.stubEnv('LAND_READY_RENTAL_PAYMENT_LINK', value);
      expect(getLandReadyConfig().rentalCheckout).toBeNull();
    }
  });
  it('opens tickets only within the registration window', () => {
    vi.stubEnv('RELO_WORKSHOP_SALES_ENABLED', '1');
    vi.stubEnv('RELO_WORKSHOP_PAYMENT_LINK', 'https://buy.stripe.com/example');
    const config = getLandReadyConfig();
    expect(workshopIsOpen(config, new Date('2026-12-31'))).toBe(false);
    expect(workshopIsOpen(config, new Date('2027-01-04'))).toBe(true);
    expect(workshopIsOpen(config, new Date('2027-01-21T13:00:00Z'))).toBe(false);
  });
  it('supplies the same factual routing context for text and voice without contact details', () => {
    const context = buildFunnelContext({ ...brief, urgent: true }, new Date('2026-12-01'));
    expect(context).toContain('sales-video');
    expect(context).toContain('"workshopTicketsOpen":false');
    expect(context).toContain('"introductionVideoAvailable":false');
    expect(context).not.toContain('mover@example.test');
  });
  it('keeps every new funnel destination reachable in production', () => {
    for (const path of ['/land-ready', '/land-ready/introduction', '/workshop', '/property-hunt-live']) {
      expect(getRouteDecision(path, { isProduction: true, devToolsEnabled: false })).toEqual({ action: 'allow', indexable: true });
    }
  });
});

describe('Land Ready sign-up', () => {
  it('saves the lead and returns a purchase path without subscribing a non-consenting user', async () => {
    const response = await POST(request(lead));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, newsletter: 'not-requested', nextStep: { href: '/workshop' } });
    expect(mocks.subscribe).not.toHaveBeenCalled();
    expect(mocks.rpc.mock.calls[0][1]).toMatchObject({ p_newsletter_consent: false, p_consent_version: LAND_READY.consentVersion });
  });
  it('records explicit consent before attempting subscription and reports a failed sync honestly', async () => {
    mocks.subscribe.mockResolvedValue({ success: false, code: 'network_error' });
    const response = await POST(request({ ...lead, newsletterConsent: true }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ success: true, newsletter: 'failed' });
    expect(mocks.subscribe).toHaveBeenCalledWith(expect.objectContaining({ email: lead.email, reactivateExisting: false }));
    expect(mocks.rpc.mock.invocationCallOrder[0]).toBeLessThan(mocks.subscribe.mock.invocationCallOrder[0]);
  });
  it('distinguishes pending newsletter confirmation from an active subscription', async () => {
    mocks.subscribe.mockResolvedValue({ success: true, status: 'pending' });
    const response = await POST(request({ ...lead, newsletterConsent: true }));
    expect(await response.json()).toMatchObject({ newsletter: 'pending' });
  });
  it('does not subscribe or claim success when storage fails or the daily limit is reached', async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: 'unavailable' } });
    expect((await POST(request({ ...lead, newsletterConsent: true }))).status).toBe(503);
    mocks.rpc.mockResolvedValueOnce({ data: [{ allowed: false }], error: null });
    expect((await POST(request({ ...lead, newsletterConsent: true }))).status).toBe(429);
    expect(mocks.subscribe).not.toHaveBeenCalled();
  });
  it('rejects foreign origins and oversized requests before saving anything', async () => {
    expect((await POST(request(lead, 'https://other.test'))).status).toBe(403);
    expect((await POST(request({ ...lead, name: 'x'.repeat(5000) }))).status).toBe(413);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
