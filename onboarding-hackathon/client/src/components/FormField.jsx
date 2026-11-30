// Label + input (or textarea/select) + error text. Pass `as="textarea"` or `as="select"`.
export default function FormField({ label, name, error, hint, as = 'input', children, ...props }) {
  const Tag = as;
  const base = `mt-1 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500
    ${error ? 'border-red-400' : 'border-slate-300'}`;

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Tag id={name} name={name} className={base} aria-invalid={Boolean(error)} {...props}>
        {children}
      </Tag>
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
