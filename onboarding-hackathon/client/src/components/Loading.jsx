export default function Loading({ text = 'Loading…' }) {
  return (
    <div className="flex items-center gap-3 py-10 text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
      {text}
    </div>
  );
}
