/**
 * JWT token model and store.
 *
 * The project's confirmed auth mechanism is JWT over REST. The backend API does
 * not exist yet, so this module models the access/refresh pair and prepares the
 * `Authorization` header, but nothing here performs a request — there is no
 * endpoint to send one to, and inventing one is out of scope for this slice.
 *
 * Storage is deliberately in-memory: a module-scoped variable is not readable
 * by injected script the way `localStorage` is, and it cannot leak between
 * tabs. The cost is that a reload signs the user out, which is already true of
 * this slice. If the backend issues the refresh token as an httpOnly cookie,
 * silent refresh on reload becomes possible without changing any caller here.
 * TODO: wire to backend API — confirm whether the refresh token is returned in
 * the body or set as an httpOnly cookie before choosing the reload behaviour.
 */

export interface AuthTokens {
  /** Short-lived JWT sent on each request. */
  accessToken: string;
  /** Used once to mint a new access token. May instead arrive as a cookie. */
  refreshToken: string;
  /** Absolute expiry of `accessToken`, ISO-8601. */
  accessTokenExpiresAt: string;
}

let tokens: AuthTokens | null = null;

export function setTokens(next: AuthTokens | null): void {
  tokens = next;
}

export function getTokens(): AuthTokens | null {
  return tokens;
}

export function clearTokens(): void {
  tokens = null;
}

/** Treats a token inside `skewMs` of expiry as already expired. */
export function isAccessTokenExpired(now: Date = new Date(), skewMs = 30_000): boolean {
  if (!tokens) return true;
  const expiresAt = new Date(tokens.accessTokenExpiresAt).getTime();
  if (Number.isNaN(expiresAt)) return true;
  return expiresAt - skewMs <= now.getTime();
}

/**
 * The header every authenticated REST call will carry. Built here so that when
 * the HTTP layer lands it has exactly one place to read the header from, and so
 * the shape is testable before any endpoint exists.
 */
export function authorizationHeader(): Record<string, string> {
  return tokens ? { Authorization: `Bearer ${tokens.accessToken}` } : {};
}
