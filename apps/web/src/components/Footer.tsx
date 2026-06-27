import Link from 'next/link';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t border-ink-700">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="font-display text-xl font-black text-mist-100">
              Event<span className="text-amber-glow">Hub</span>
            </Link>
            <p className="mt-3 text-sm text-mist-300">
              Concerts, conferences, shows and festivals. Find your next
              experience.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 sm:grid-cols-3">
            <FooterCol
              title="Explore"
              links={[
                { label: 'All events', href: '/' },
                { label: 'My tickets', href: '/my-tickets' },
              ]}
            />
            <FooterCol
              title="Organizers"
              links={[
                { label: 'Dashboard', href: '/dashboard' },
                { label: 'Create event', href: '/dashboard/new' },
              ]}
            />
            <FooterCol
              title="Account"
              links={[
                { label: 'Sign in', href: '/login' },
                { label: 'Sign up', href: '/register' },
              ]}
            />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-ink-700 pt-6 text-sm text-mist-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} EventHub. A portfolio project.</p>
          <p>Built with Next.js · NestJS · Prisma · PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-mist-500">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-sm text-mist-300 transition-colors hover:text-amber-glow"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
