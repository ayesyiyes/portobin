import crypto from 'node:crypto';

const COOKIE_NAME = 'ayska_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface SessionPayload {
  u: string;
  iat: number;
  exp: number;
}

const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_FAILED_ATTEMPTS = 8;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export function isRateLimited(request: Request): { limited: boolean; retryAfterSec: number } {
  const ip = getClientIp(request);
  const record = failedAttempts.get(ip);
  const now = Date.now();
  if (!record || now > record.resetAt) {
    if (record) failedAttempts.delete(ip);
    return { limited: false, retryAfterSec: 0 };
  }
  if (record.count >= MAX_FAILED_ATTEMPTS) {
    return {
      limited: true,
      retryAfterSec: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }
  return { limited: false, retryAfterSec: 0 };
}

export function recordFailedLogin(request: Request): void {
  const ip = getClientIp(request);
  const now = Date.now();
  const record = failedAttempts.get(ip);
  if (!record || now > record.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    record.count += 1;
  }
}

export function clearFailedLogins(request: Request): void {
  failedAttempts.delete(getClientIp(request));
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('ADMIN_SESSION_SECRET belum dikonfigurasi di environment variables.');
  }
  return secret;
}

function timingSafeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) {
    throw new Error('ADMIN_USERNAME atau ADMIN_PASSWORD belum dikonfigurasi.');
  }
  const userOk = timingSafeCompare(username.trim(), expectedUser.trim());
  const passOk = timingSafeCompare(password, expectedPass);
  return userOk && passOk;
}

export function createSessionToken(username: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    u: username,
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function parseCookies(header: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  }
  return map;
}

export function getAdminSession(request: Request): SessionPayload | null {
  try {
    const cookies = parseCookies(request.headers.get('cookie'));
    const token = cookies[COOKIE_NAME];
    if (!token) return null;

    const dotIndex = token.indexOf('.');
    if (dotIndex === -1) return null;

    const encoded = token.slice(0, dotIndex);
    const providedSig = token.slice(dotIndex + 1);
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    if (!timingSafeCompare(providedSig, expectedSig)) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;

    const now = Math.floor(Date.now() / 1000);
    if (!decoded.u || typeof decoded.exp !== 'number' || decoded.exp <= now) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export function requireAdmin(
  request: Request
): { session: SessionPayload; errorResponse?: never } | { session?: never; errorResponse: Response } {
  const session = getAdminSession(request);
  if (!session) {
    return {
      errorResponse: jsonResponse(
        { error: 'Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.' },
        401
      ),
    };
  }
  return { session };
}

function isSecureRequest(request: Request): boolean {
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    const host = request.headers.get('host') || '';
    if (host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
      return false;
    }
    return true;
  }
  return request.headers.get('x-forwarded-proto') === 'https';
}

export function buildSessionCookie(token: string, request: Request): string {
  const securePart = isSecureRequest(request) ? '; Secure' : '';
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${securePart}`;
}

export function buildClearSessionCookie(request: Request): string {
  const securePart = isSecureRequest(request) ? '; Secure' : '';
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${securePart}`;
}
