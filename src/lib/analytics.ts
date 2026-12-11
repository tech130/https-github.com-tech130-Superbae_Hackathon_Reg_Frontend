import type { HackathonCategory } from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const VISITOR_ID_KEY = 'sb_visitor_id';
const SESSION_ID_KEY = 'sb_session_id';
const VISIT_RECORDED_KEY = 'sb_visit_recorded';

let visitDispatchedThisRuntime = false;

function createAnonymousId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_ID_KEY);
    if (existing) return existing;
    const created = createAnonymousId('vis');
    localStorage.setItem(VISITOR_ID_KEY, created);
    return created;
  } catch {
    return createAnonymousId('vis');
  }
}

export function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_ID_KEY);
    if (existing) return existing;
    const created = createAnonymousId('ses');
    sessionStorage.setItem(SESSION_ID_KEY, created);
    return created;
  } catch {
    return createAnonymousId('ses');
  }
}

function postAnalyticsEvent(payload: Record<string, string>): void {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}/analytics/track/`;
  try {
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Analytics must never interrupt registration or navigation.
    });
  } catch {
    // Ignore storage/network restrictions.
  }
}

export function trackSiteVisit(pathname: string): void {
  const cleanPath = (pathname || '/').trim() || '/';
  if (cleanPath.startsWith('/admin')) return;
  if (visitDispatchedThisRuntime) return;

  try {
    if (sessionStorage.getItem(VISIT_RECORDED_KEY) === '1') {
      visitDispatchedThisRuntime = true;
      return;
    }
    sessionStorage.setItem(VISIT_RECORDED_KEY, '1');
  } catch {
    // Fall back to runtime guard if sessionStorage is unavailable.
  }

  visitDispatchedThisRuntime = true;
  postAnalyticsEvent({
    activity_type: 'SITE_VISIT',
    visitor_id: getOrCreateVisitorId(),
    session_id: getOrCreateSessionId(),
    path: cleanPath,
    referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
  });
}

export function trackEventRegisterClick(category: HackathonCategory): void {
  const currentPath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.hash}` || '/'
      : '/';
  if (currentPath.startsWith('/admin')) return;

  postAnalyticsEvent({
    activity_type: 'EVENT_REGISTER_CLICK',
    category,
    visitor_id: getOrCreateVisitorId(),
    session_id: getOrCreateSessionId(),
    path: currentPath,
    referrer: typeof document !== 'undefined' ? document.referrer || '' : '',
  });
}
