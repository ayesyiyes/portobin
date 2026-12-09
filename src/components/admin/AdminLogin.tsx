import { useState } from 'react';

interface AdminLoginProps {
  onSuccess: (username: string) => void;
  sessionNotice?: string | null;
}

export function AdminLogin({ onSuccess, sessionNotice }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setError(
          `Endpoint /api/auth tidak merespons JSON (status ${res.status}). Pastikan server API aktif atau buka versi live.`
        );
        return;
      }

      const data = (await res.json()) as {
        authenticated?: boolean;
        username?: string;
        error?: string;
      };

      if (!res.ok || !data.authenticated) {
        setError(data.error || 'Gagal masuk. Periksa username dan password.');
        return;
      }

      onSuccess(data.username || username.trim());
    } catch {
      setError('Tidak dapat terhubung ke server. Periksa koneksi internet kamu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#fafafa] px-5 py-12">
      <div className="w-full max-w-[420px] rounded-[24px] border border-[#e4e4e7] bg-white p-7 shadow-[0_20px_50px_-14px_rgba(24,24,27,0.1)] sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#f9a8d4] bg-[#fdf2f8]">
            <img src="/favicon.svg?v=2" alt="" aria-hidden="true" className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-[20px] font-extrabold tracking-[-0.5px] text-[#18181b]">
              Ayska Admin
            </h1>
            <p className="text-[12px] font-medium text-[#52525c]">
              Kelola proyek, sertifikat, foto Hero &amp; About
            </p>
          </div>
        </div>

        {sessionNotice && (
          <div
            role="status"
            className="mt-5 rounded-[14px] border border-[#f9a8d4] bg-[#fdf2f8] px-4 py-3 text-[13px] font-semibold text-[#c82882]"
          >
            {sessionNotice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-[13px] font-bold text-[#18181b]"
            >
              Username
            </label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username admin"
              className="mt-1.5 h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white px-3.5 text-[14px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[13px] font-bold text-[#18181b]"
            >
              Password
            </label>
            <div className="relative mt-1.5 flex items-center">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                className="h-11 w-full rounded-[12px] border border-[#d4d4d8] bg-white pr-20 pl-3.5 text-[14px] font-medium text-[#18181b] placeholder:text-[#71717a] focus:border-[#c82882] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-1.5 inline-flex h-9 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] font-bold text-[#52525c] hover:bg-[#f4f4f5] hover:text-[#18181b]"
              >
                {showPassword ? 'Tutup' : 'Lihat'}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-[12px] border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-[13px] font-semibold text-[#be123c]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-[#c82882] px-5 text-[14px] font-bold text-white shadow-[0_8px_20px_rgba(200,40,130,0.24)] transition-colors hover:bg-[#ec4899] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Memeriksa...' : 'Masuk ke Admin'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#f4f4f5] pt-4 text-center">
          <a
            href="/"
            className="inline-flex min-h-[40px] items-center text-[13px] font-semibold text-[#52525c] transition-colors hover:text-[#c82882]"
          >
            ← Kembali ke website portofolio
          </a>
        </div>
      </div>
    </div>
  );
}
