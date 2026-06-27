'use client';

import { Category } from '@/lib/api';

export function CategoryFilter({
  categories,
  active,
  onChange,
}: {
  categories: Category[];
  active: string | null;
  onChange: (slug: string | null) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Pill label="All" isActive={active === null} onClick={() => onChange(null)} />
      {categories.map((c) => (
        <Pill
          key={c.id}
          label={`${c.icon ?? ''} ${c.name}`.trim()}
          isActive={active === c.slug}
          onClick={() => onChange(c.slug)}
        />
      ))}
    </div>
  );
}

function Pill({
  label,
  isActive,
  onClick,
}: {
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
        isActive
          ? 'bg-amber-glow text-ink-900'
          : 'bg-ink-800 text-mist-300 hover:bg-ink-700 hover:text-mist-100'
      }`}
    >
      {label}
    </button>
  );
}
