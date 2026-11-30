// Reviewer queue: filter by status, see warning flags and mismatch counts at a glance.
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { reviewerApi } from '../api/services';
import { RISK_FLAG_LABELS, STATUS_META, formatDate } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';
import Loading from '../components/Loading';

const FILTERS = ['READY_FOR_REVIEW', 'NEEDS_INFO', 'APPROVED', 'REJECTED', ''];

export default function ReviewerDashboardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const status = rawStatus !== null ? rawStatus : 'READY_FOR_REVIEW';
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const handleFilterChange = (newStatus) => {
    if (newStatus) {
      setSearchParams({ status: newStatus });
    } else {
      setSearchParams({ status: '' });
    }
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    reviewerApi
      .list(status)
      .then((data) => active && setApplications(data.applications))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Reviewer dashboard</h1>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((s) => (
            <button
              key={s || 'ALL'}
              type="button"
              onClick={() => handleFilterChange(s)}
              className={`rounded-full px-3 py-1 text-sm ${
                status === s ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {s ? STATUS_META[s].label : 'All'}
            </button>
          ))}
        </div>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <Loading />
      ) : applications.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">No applications here.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Warnings</th>
                <th className="px-4 py-3">Mismatches</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => navigate(`/reviewer/${a.id}`)}
                  className="cursor-pointer border-t border-slate-100 hover:bg-blue-50"
                >
                  <td className="px-4 py-3 font-medium text-slate-800">{a.fullName || '(no name)'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const flags = a.riskFlags || a.flags || [];
                      if (!flags.length) return <span className="text-slate-400">None</span>;
                      return (
                        <div className="flex flex-wrap gap-1">
                          {flags.map((f) => (
                            <span key={f} className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                              ⚠ {RISK_FLAG_LABELS[f] || f}
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                  </td>
                  <td className={`px-4 py-3 ${a.mismatchCount ? 'font-semibold text-amber-700' : 'text-slate-400'}`}>
                    {a.mismatchCount}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(a.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
