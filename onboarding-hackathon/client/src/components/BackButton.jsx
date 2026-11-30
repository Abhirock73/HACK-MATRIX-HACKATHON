import { useNavigate } from 'react-router-dom';

export default function BackButton({ to, label = 'Back', className = '' }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (to) {
      navigate(to);
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    >
      <span aria-hidden="true" className="text-sm font-bold leading-none">←</span>
      <span>{label}</span>
    </button>
  );
}
