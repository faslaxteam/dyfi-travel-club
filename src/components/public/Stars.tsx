export default function Stars({ value, size = 'md' }: { value: number; size?: 'sm' | 'md' }) {
  const filled = Math.round(value);
  return (
    <span role="img" aria-label={`${value} / 5`} className={size === 'sm' ? 'text-base' : 'text-xl'}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= filled ? 'text-gold' : 'text-slate-300'}>★</span>
      ))}
    </span>
  );
}