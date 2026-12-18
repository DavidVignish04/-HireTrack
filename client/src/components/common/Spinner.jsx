export function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  };

  return (
    <div className="flex items-center justify-center gap-2.5 text-sm text-slate-500" role="status">
      <span
        className={`inline-block animate-spin rounded-full border-slate-200 border-t-indigo-600 ${sizes[size] || sizes.md}`}
      />
      {label && <span>{label}</span>}
    </div>
  );
}
