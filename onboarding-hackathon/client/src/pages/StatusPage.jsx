// Shows the customer where their application is and, if needed, what to fix.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { applicationApi } from '../api/services';
import { EDITABLE_STATUSES, FIELD_LABELS, formatDate } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';
import Loading from '../components/Loading';

const STATUS_TEXT = {
  DRAFT: 'Your application is saved as a draft. Finish it and submit when ready.',
  SUBMITTED: 'We are checking your application.',
  NEEDS_INFO: 'We need a few changes before a reviewer can look at your application.',
  READY_FOR_REVIEW: 'All checks are done. A bank officer is reviewing your application.',
  APPROVED: 'Congratulations! Your savings account application is approved.',
  REJECTED: 'Sorry, your application was not approved.',
};

export default function StatusPage() {
  const location = useLocation();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    applicationApi
      .getMine()
      .then(({ applications }) => active && setApplication(applications[0] || null))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loading />;
  if (error) return <Alert type="error">{error}</Alert>;

  if (!application) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-800">Welcome!</h1>
        <p className="mt-2 text-slate-500">You have not started an application yet.</p>
        <Link to="/apply" className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700">
          Start application
        </Link>
      </div>
    );
  }

  const { status, aiResult, ruleResults = [], reviewerDecision, history = [] } = application;
  const failedRules = ruleResults.filter((r) => !r.passed);
  const mismatches = aiResult?.mismatches || [];
  const canEdit = EDITABLE_STATUSES.includes(status);

  return (
    <div className="space-y-6">
      {location.state?.info && <Alert type="info">{location.state.info}</Alert>}

      <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-800">Application status</h1>
          <StatusBadge status={status} />
        </div>
        <p className="mt-3 text-slate-600">{STATUS_TEXT[status]}</p>

        {canEdit && (
          <Link to="/apply" className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700">
            {status === 'NEEDS_INFO' ? 'Fix and resubmit' : 'Continue application'}
          </Link>
        )}
      </div>

      {status === 'NEEDS_INFO' && (
        <div className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="font-semibold text-slate-700">What to fix</h2>

          {reviewerDecision?.note && <Alert type="warning" title="Note from the reviewer">{reviewerDecision.note}</Alert>}
          {(aiResult?.suggestedMessage || aiResult?.customerMessage) && (
            <Alert type="info">{aiResult.suggestedMessage || aiResult.customerMessage}</Alert>
          )}

          {failedRules.length > 0 && (
            <ul className="list-inside list-disc text-sm text-slate-700">
              {failedRules.map((r) => (
                <li key={r.rule}>{r.message}</li>
              ))}
            </ul>
          )}

          {mismatches.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Field</th>
                    <th className="py-2 pr-4">You entered</th>
                    <th className="py-2">Your document shows</th>
                  </tr>
                </thead>
                <tbody>
                  {mismatches.map((m) => (
                    <tr key={m.field} className="border-t border-slate-100">
                      <td className="py-2 pr-4 font-medium">{FIELD_LABELS[m.field] || m.field}</td>
                      <td className="py-2 pr-4">{m.formValue || '—'}</td>
                      <td className="py-2">{m.docValue || m.documentValue || 'Not found'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {status === 'REJECTED' && reviewerDecision?.note && (
        <Alert type="error" title="Reason">{reviewerDecision.note}</Alert>
      )}

      {history.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-3 font-semibold text-slate-700">History</h2>
          <ol className="space-y-2 text-sm">
            {[...history].reverse().map((h, i) => (
              <li key={`${h.status}-${h.at}-${i}`} className="flex flex-wrap items-center gap-3">
                <StatusBadge status={h.status} />
                <span className="text-slate-500">{formatDate(h.at)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
