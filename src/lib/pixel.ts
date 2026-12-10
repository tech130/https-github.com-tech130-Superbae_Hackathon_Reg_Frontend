/**
 * Meta Pixel events.
 *
 * The base code and PageView live in index.html, so they run before the app mounts. This module is
 * only for the events the app itself decides to send.
 *
 * Purchase must be sent once per registration and only once the payment is actually verified by the
 * backend. Two things make that safe:
 *
 *  - the status page polls every couple of seconds, so the same verified registration is seen many
 *    times; a localStorage marker keyed by registration means it is reported once, and survives a
 *    refresh or the participant reopening the link later;
 *  - every event carries an eventID. If server-side events are added later (Conversions API), Meta
 *    uses that id to collapse the browser and server copies into one conversion instead of two.
 */

const PURCHASE_SENT_PREFIX = 'sb_pixel_purchase_';

type PixelParams = Record<string, string | number | string[] | undefined>;

declare global {
  interface Window {
    fbq?: (
      command: string,
      event: string,
      params?: PixelParams,
      options?: { eventID?: string },
    ) => void;
  }
}

/** The pixel is absent in local development and if an ad blocker removed it. Never throw. */
function send(event: string, params: PixelParams, eventID?: string): boolean {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return false;
  try {
    window.fbq('track', event, params, eventID ? { eventID } : undefined);
    return true;
  } catch {
    return false;
  }
}

/**
 * Report a completed ₹99 registration, at most once per registration.
 * `key` should be the registration id, which is stable across reloads.
 */
export function trackPurchaseOnce(key: string, amountInr: number): boolean {
  if (!key) return false;
  const marker = PURCHASE_SENT_PREFIX + key;
  try {
    if (localStorage.getItem(marker)) return false;
  } catch {
    // private mode with storage disabled: better to risk a duplicate than to lose the conversion
  }

  const sent = send(
    'Purchase',
    {
      value: amountInr,
      currency: 'INR',
      content_name: 'Unboxed Hackathon',
      content_category: 'hackathon',
      content_ids: ['HACKATHON2026'],
      content_type: 'product',
    },
    // the registration id doubles as the deduplication key for a future server-side event
    key,
  );

  if (sent) {
    try {
      localStorage.setItem(marker, String(Date.now()));
    } catch {
      // nothing to do; the event already went
    }
  }
  return sent;
}
