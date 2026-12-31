// What the whole site agrees on. Change it here.

/** Where the site is. Previews and share links need whole addresses. */
export const SITE_URL = 'https://brawno.pages.dev';
export const CODE_URL = 'https://github.com/melo-maniac-29/brawno';
export const ISSUES_URL = `${CODE_URL}/issues`;
/** This website's own code. */
export const SITE_CODE_URL = 'https://github.com/melo-maniac-29/brawno-web';

/**
 * The download: the newest release. With `null` the site says "Coming soon" and links nowhere.
 */
export const RELEASE_URL: string | null = `${CODE_URL}/releases/latest`;

/** Whether the released app opens shared plan and team links. The first release has no online part. */
export const RELEASE_OPENS_LINKS = false as boolean;

/** Whether the app opens `brawno://u/{handle}`. It does not yet, so profiles show no such button. */
export const APP_OPENS_PROFILES = false as boolean;

/** Sent with every page: nothing is loaded from anywhere else, and nothing inline runs. */
export const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy':
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; " +
    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), interest-cohort=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

/** Where releases appear. */
export const RELEASES_URL = `${CODE_URL}/releases`;

/** What a shared page offers someone without the app: no promise of a download that is not there. */
export const APP_LINK_TEXT = RELEASE_URL ? 'Get Brawno' : 'What is Brawno?';
