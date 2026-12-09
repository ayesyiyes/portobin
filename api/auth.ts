import {
  buildClearSessionCookie,
  buildSessionCookie,
  clearFailedLogins,
  createSessionToken,
  getAdminSession,
  isRateLimited,
  jsonResponse,
  recordFailedLogin,
  verifyAdminCredentials,
} from './_lib/auth.js';

export async function GET(request: Request): Promise<Response> {
  const session = getAdminSession(request);
  if (!session) {
    return jsonResponse({ authenticated: false, username: null });
  }
  return jsonResponse({ authenticated: true, username: session.u });
}

export async function POST(request: Request): Promise<Response> {
  const rate = isRateLimited(request);
  if (rate.limited) {
    return jsonResponse(
      {
        error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${rate.retryAfterSec} detik.`,
      },
      429,
      { 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { username?: unknown; password?: unknown };
  } catch {
    return jsonResponse({ error: 'Format data login tidak valid.' }, 400);
  }

  const username = typeof body.username === 'string' ? body.username : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username.trim() || !password) {
    return jsonResponse({ error: 'Username dan password wajib diisi.' }, 400);
  }

  try {
    const valid = verifyAdminCredentials(username, password);
    if (!valid) {
      recordFailedLogin(request);
      await new Promise((r) => setTimeout(r, 500));
      return jsonResponse({ error: 'Username atau password salah.' }, 401);
    }

    clearFailedLogins(request);
    const token = createSessionToken(username.trim());
    return jsonResponse(
      { authenticated: true, username: username.trim() },
      200,
      { 'Set-Cookie': buildSessionCookie(token, request) }
    );
  } catch (err) {
    console.error('[api/auth] Login error:', err);
    return jsonResponse(
      { error: 'Konfigurasi autentikasi server belum lengkap.' },
      500
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  return jsonResponse(
    { authenticated: false },
    200,
    { 'Set-Cookie': buildClearSessionCookie(request) }
  );
}
