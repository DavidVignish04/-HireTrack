const AVATAR_PALETTES = [
  'bg-indigo-100 text-indigo-700 ring-indigo-200/80',
  'bg-violet-100 text-violet-700 ring-violet-200/80',
  'bg-sky-100 text-sky-700 ring-sky-200/80',
  'bg-emerald-100 text-emerald-700 ring-emerald-200/80',
  'bg-amber-100 text-amber-800 ring-amber-200/80',
  'bg-rose-100 text-rose-700 ring-rose-200/80',
  'bg-cyan-100 text-cyan-800 ring-cyan-200/80',
];

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function getPalette(name) {
  const str = String(name || 'company');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

export function CompanyAvatar({ company, size = 'md' }) {
  const sizeClasses = {
    sm: 'h-8 w-8 rounded-lg text-xs',
    md: 'h-10 w-10 rounded-xl text-xs',
    lg: 'h-12 w-12 rounded-2xl text-sm',
  };

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center font-bold tracking-tight ring-1 ring-inset ${
        sizeClasses[size] || sizeClasses.md
      } ${getPalette(company)}`}
    >
      {getInitials(company)}
    </div>
  );
}
