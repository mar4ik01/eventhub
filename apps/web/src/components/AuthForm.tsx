'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

type Mode = 'login' | 'register';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      const res = isRegister
        ? await api.register({ email, password, name })
        : await api.login({ email, password });
      setAuth(res.user, res.accessToken);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-20 max-w-md px-6">
      <div className="rounded-2xl border border-ink-700 bg-ink-800 p-8">
        <h1 className="font-display text-3xl text-mist-100">
          {isRegister ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="mt-2 text-sm text-mist-300">
          {isRegister
            ? 'Sign up to book tickets and manage your events.'
            : 'Sign in to continue.'}
        </p>

        <div className="mt-8 space-y-4">
          {isRegister && (
            <Field
              label="Name"
              type="text"
              value={name}
              onChange={setName}
              placeholder="Jane Doe"
            />
          )}
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
          />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder={isRegister ? 'At least 8 characters' : '••••••••'}
          />

          {error && (
            <div className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-xl bg-amber-glow py-3 font-semibold text-ink-900 transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? 'Please wait…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-mist-300">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <Link href="/login" className="text-amber-glow hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              No account yet?{' '}
              <Link
                href="/register"
                className="text-amber-glow hover:underline"
              >
                Sign up
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  type,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-mist-300">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-ink-900 px-4 py-3 text-mist-100 placeholder:text-mist-500 ring-1 ring-ink-600 focus:outline-none focus:ring-amber-glow"
      />
    </label>
  );
}
