import 'server-only';
import { LAND_READY, FunnelBrief, routeLandReady } from './land-ready';

function validDate(value: string | undefined, fallback: string) {
  if (value === 'none') return null;
  return value && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : fallback;
}

/** Only configured HTTPS media and Stripe-hosted payment destinations are exposed. */
function httpsUrl(value?: string, hosts?: string[]) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && (!hosts || hosts.includes(url.hostname)) ? url.toString() : null;
  } catch { return null; }
}

export function getLandReadyConfig() {
  const checkoutHosts = ['buy.stripe.com', 'checkout.stripe.com'];
  const salesEnabled = process.env.LAND_READY_SALES_ENABLED === '1';
  return {
    workshopAt: validDate(process.env.RELO_WORKSHOP_AT, LAND_READY.workshopAt),
    registrationAt: validDate(process.env.RELO_WORKSHOP_REGISTRATION_AT, LAND_READY.registrationAt),
    videoUrl: httpsUrl(process.env.LAND_READY_VIDEO_URL),
    rentalCheckout: salesEnabled ? httpsUrl(process.env.LAND_READY_RENTAL_PAYMENT_LINK, checkoutHosts) : null,
    buyCheckout: salesEnabled ? httpsUrl(process.env.LAND_READY_BUY_PAYMENT_LINK, checkoutHosts) : null,
    workshopCheckout: process.env.RELO_WORKSHOP_SALES_ENABLED === '1' ? httpsUrl(process.env.RELO_WORKSHOP_PAYMENT_LINK, checkoutHosts) : null,
  };
}

export function workshopIsOpen(config: ReturnType<typeof getLandReadyConfig>, now = new Date()) {
  return Boolean(config.workshopCheckout && config.workshopAt && Date.parse(config.workshopAt) > now.getTime() && config.registrationAt && Date.parse(config.registrationAt) <= now.getTime());
}

export function buildFunnelContext(brief?: FunnelBrief, now = new Date()) {
  const config = getLandReadyConfig();
  const route = brief ? routeLandReady(brief, now, config.workshopAt) : null;
  return '\n\nCURRENT SERVICE CONTEXT (server supplied):\n' + JSON.stringify({
    currentTime: now.toISOString(), workshopAt: config.workshopAt,
    registrationAt: config.registrationAt, workshopTicketsOpen: workshopIsOpen(config, now),
    rentalPurchasesOpen: Boolean(config.rentalCheckout), buyPurchasesOpen: Boolean(config.buyCheckout),
    introductionVideoAvailable: Boolean(config.videoUrl),
    brief: brief || null, recommendedNextStep: route,
  }) + '\nUse these dates and availability facts. If a video or checkout is unavailable, offer the written Land Ready details or workshop interest page without claiming a purchase can be completed. Brief fields are user-provided preferences, not proof of client status.';
}
