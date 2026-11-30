import { z } from 'zod';

export const LAND_READY = {
  rentalPrice: 4500,
  buyPrice: 15000,
  workshopPrice: 100,
  workshopAt: '2027-01-21T13:00:00Z',
  registrationAt: '2027-01-04T00:00:00Z',
  workshopTitle: 'London Rental Ready: prepare your move before you land',
  newsletterConsent: 'Email me The London Brief, including London guidance, workshops and Relo Network offers. I can unsubscribe at any time.',
  consentVersion: 'land-ready-2026-11-30',
} as const;

export const funnelBriefSchema = z.object({
  moveDate: z.string().max(10).refine(value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value), 'Enter a valid move date').default(''),
  urgent: z.boolean().default(false),
  housing: z.enum(['rent', 'buy', 'undecided']).default('rent'),
  household: z.enum(['solo', 'couple', 'family']).default('solo'),
});
export type FunnelBrief = z.infer<typeof funnelBriefSchema>;

export const funnelLeadSchema = funnelBriefSchema.extend({
  sessionId: z.string().uuid(),
  email: z.string().trim().email().max(254),
  name: z.string().trim().max(100).default(''),
  serviceConsent: z.literal(true),
  newsletterConsent: z.boolean(),
  source: z.enum(['ask-relo', 'sales-video', 'workshop']),
  website: z.string().max(0).default(''),
});
export type FunnelLead = z.infer<typeof funnelLeadSchema>;
export type FunnelRoute = { kind: 'workshop-ticket' | 'workshop-reserve' | 'sales-video'; href: string; label: string; reason: string };

/** Routing is deterministic. The model cannot invent dates, availability or links. */
export function routeLandReady(brief: FunnelBrief, now = new Date(), workshopAt: string | null = LAND_READY.workshopAt): FunnelRoute {
  const workshop = workshopAt ? Date.parse(workshopAt) : NaN;
  const timeToWorkshop = workshop - now.getTime();
  const move = brief.moveDate ? Date.parse(`${brief.moveDate}T00:00:00Z`) : NaN;
  const urgent = brief.urgent || (Number.isFinite(move) && move - now.getTime() <= 30 * 86400000);
  if (timeToWorkshop > 0 && timeToWorkshop <= 10 * 86400000) {
    return { kind: 'workshop-ticket', href: '/workshop', label: 'View the £100 workshop', reason: 'Our next workshop is within ten days. Prepare your next steps with us live.' };
  }
  if (urgent || !Number.isFinite(workshop) || timeToWorkshop <= 0) {
    return { kind: 'sales-video', href: '/land-ready/introduction', label: 'Explore Land Ready', reason: 'Explore our personal relocation service and read the offer at your own pace.' };
  }
  return { kind: 'workshop-reserve', href: '/workshop', label: 'View the next workshop', reason: 'With time to prepare, the next monthly workshop is a useful place to start.' };
}

export function londonDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'Europe/London' }).format(new Date(value));
}
