'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';

export function Header() {
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Avoid hydration mismatch: only render auth-dependent UI after mount
  useEffect(() => setMounted(true), []);

  // Close dropdown on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-ink-700 bg-ink-900/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-black text-mist-100">
            Event<span className="text-amber-glow">Hub</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          {!mounted ? (
            // Placeholder to keep layout stable before hydration
            <div className="h-9 w-20" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full bg-ink-800 py-1.5 pl-1.5 pr-4 ring-1 ring-ink-600 transition-colors hover:ring-amber-glow"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-glow text-sm font-bold text-ink-900">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm text-mist-100">{user.name}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-ink-700 bg-ink-800 py-1 shadow-xl">
                  <div className="px-4 py-2 text-xs text-mist-500">
                    {user.email}
                  </div>
                  <div className="border-t border-ink-700" />
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-left text-sm text-amber-soft transition-colors hover:bg-ink-700"
                    >
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-left text-sm text-mist-100 transition-colors hover:bg-ink-700"
                  >
                    {user.role === 'ORGANIZER' || user.role === 'ADMIN'
                      ? 'Dashboard'
                      : 'Become organizer'}
                  </Link>
                  <Link
                    href="/my-tickets"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-left text-sm text-mist-100 transition-colors hover:bg-ink-700"
                  >
                    My Tickets
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-mist-100 transition-colors hover:bg-ink-700"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm text-mist-100 transition-colors hover:text-amber-glow"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-amber-glow px-4 py-2 text-sm font-semibold text-ink-900 transition-opacity hover:opacity-90"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
