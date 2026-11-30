import { STATUS_META } from '../utils/constants';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || { label: status, className: 'bg-slate-100 text-slate-700' };
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${meta.className}`}>{meta.label}</span>;
}
