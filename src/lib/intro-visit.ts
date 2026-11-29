export const INTRO_SEEN_KEY = 'zonafit_intro_seen';
let claimedInThisPage = false;

// Claim the first display before mounting the animation. A refresh during the
// animation therefore cannot trigger another display or preload its image.
export function claimIntroVisit(): boolean {
  if (typeof window === 'undefined' || claimedInThisPage) return false;
  claimedInThisPage = true;
  let seen = false;
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[name];
      if (storage.getItem(INTRO_SEEN_KEY) === 'true' || storage.getItem('introShown') === 'true') seen = true;
    } catch {
      // Site storage may be blocked; the other store and in-page guard still work.
    }
  }
  // Migrate previous session-only/legacy markers to the persistent marker.
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try { window[name].setItem(INTRO_SEEN_KEY, 'true'); } catch {}
  }
  return !seen;
}
