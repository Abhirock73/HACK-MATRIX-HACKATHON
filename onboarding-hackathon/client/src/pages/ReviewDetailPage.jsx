// Reviewer detail: form vs document side by side, rule results, AI flags, and the human decision.
// The AI only suggests; the reviewer always makes the final call.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { reviewerApi } from '../api/services';
import { FIELD_LABELS, RISK_FLAG_LABELS, SEVERITY_CLASS, formatDate, getDocumentLabel } from '../utils/constants';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import Button from '../components/Button';
import BackButton from '../components/BackButton';

const COMPARE_FIELDS = ['fullName', 'dob', 'address'];
const DECISIONS = [
  { decision: 'APPROVE', label: 'Approve', variant: 'success' },
  { decision: 'REQUEST_INFO', label: 'Request info', variant: 'warning' },
  { decision: 'REJECT', label: 'Reject', variant: 'danger' },
];

function Card({ title, children, right }) {
  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-700">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

export default function ReviewDetailPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState('');

  useEffect(() => {
    let active = true;
    reviewerApi
      .getById(id)
      .then((data) => active && setApplication(data.application))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const handleDecision = async (decision) => {
    if (decision !== 'APPROVE' && !note.trim()) {
      return setError('Please add a note explaining the reason.');
    }
    const label = DECISIONS.find((d) => d.decision === decision).label;
    if (!window.confirm(`${label} this application?`)) return;

    setDeciding(decision);
    setError('');
    try {
      const data = await reviewerApi.decide(id, decision, note.trim());
      setApplication(data.application);
      setSuccess(`Decision saved: ${label}.`);
      setNote('');
    } catch (err) {
      setError(err.message);
    } finally {
      setDeciding('');
    }
  };

  if (loading) return <Loading />;
  if (!application) {
    return (
      <div className="space-y-4">
        <div>
          <BackButton to="/reviewer" label="Back to dashboard" />
        </div>
        <Alert type="error">{error || 'Application not found'}</Alert>
      </div>
    );
  }

  const { form, documents = [], ruleResults = [], aiResult, history = [], status } = application;
  const mismatchFor = (field) => aiResult?.mismatches?.find((m) => m.field === field);
  const riskFlags = aiResult?.riskFlags || aiResult?.flags || [];
  const suggestedMsg = aiResult?.suggestedMessage || aiResult?.customerMessage;
  const canDecide = status === 'READY_FOR_REVIEW';

  return (
    <div className="space-y-6">
      <div>
        <BackButton to="/reviewer" label="Back to dashboard" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">{form?.fullName || 'Application'}</h1>
        <StatusBadge status={status} />
      </div>

      {riskFlags.length > 0 && (
        <Alert type="error" title="Warnings — check carefully">
          <ul className="list-inside list-disc">
            {riskFlags.map((f) => (
              <li key={f}>{RISK_FLAG_LABELS[f] || f}</li>
            ))}
          </ul>
        </Alert>
      )}

      <Card
        title="Form vs documents"
        right={
          aiResult && (
            <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
              AI suggestion — verify{aiResult.isMock ? ' (mock)' : ''} · confidence {Math.round((aiResult.confidence ?? 0) * 100)}%
            </span>
          )
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 pr-4">Field</th>
                <th className="py-2 pr-4">Customer entered</th>
                <th className="py-2 pr-4">AI read from document</th>
                <th className="py-2">Result</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_FIELDS.map((field) => {
                const mismatch = mismatchFor(field);
                const extractedVal = aiResult?.extractedFields?.[field] || aiResult?.extracted?.[field];
                return (
                  <tr key={field} className="border-t border-slate-100">
                    <td className="py-2 pr-4 font-medium">{FIELD_LABELS[field]}</td>
                    <td className="py-2 pr-4">{form?.[field] || '—'}</td>
                    <td className="py-2 pr-4">{extractedVal || 'Not found'}</td>
                    <td className="py-2">
                      {mismatch ? (
                        <span className={`rounded px-2 py-0.5 text-xs font-semibold ${SEVERITY_CLASS[mismatch.severity] || ''}`}>
                          {mismatch.severity} mismatch
                        </span>
                      ) : extractedVal ? (
                        <span className="text-xs text-green-700">✓ Match</span>
                      ) : (
                        <span className="text-xs text-slate-400">Not checked — verify manually</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          <div><dt className="text-slate-500">Email</dt><dd>{form?.email || '—'}</dd></div>
          <div><dt className="text-slate-500">Mobile</dt><dd>{form?.phone || '—'}</dd></div>
          <div><dt className="text-slate-500">Account type</dt><dd>{form?.accountType || '—'}</dd></div>
        </dl>
        {suggestedMsg && (
          <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
            <span className="font-medium">AI draft message to customer:</span> {suggestedMsg}
          </p>
        )}
      </Card>

      <Card title="Rule checks">
        {ruleResults.length === 0 ? (
          <p className="text-sm text-slate-500">No rule results.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {ruleResults.map((r) => (
              <li key={r.rule} className={r.passed ? 'text-green-700' : 'text-red-700'}>
                {r.passed ? '✓' : '✗'} {r.message || r.rule}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Documents">
        {documents.length === 0 ? (
          <p className="text-sm text-slate-500">No documents uploaded.</p>
        ) : (
          <div className="space-y-3">
            {documents.map((d) => (
              <details key={d.type} className="rounded-lg border border-slate-200 p-3">
                <summary className="cursor-pointer text-sm font-medium">
                  {getDocumentLabel(d.type)} — {d.fileName}
                </summary>
                {/* Shown as plain text only (React escapes it), so nothing in a document can run. */}
                <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-xs text-slate-700">
                  {d.text || '(no text)'}
                </pre>
              </details>
            ))}
          </div>
        )}
      </Card>

      <Card title="Your decision">
        {canDecide ? (
          <div className="space-y-3">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Note to the customer (required for Reject and Request info)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap gap-3">
              {DECISIONS.map((d) => (
                <Button
                  key={d.decision}
                  variant={d.variant}
                  loading={deciding === d.decision}
                  disabled={Boolean(deciding)}
                  onClick={() => handleDecision(d.decision)}
                >
                  {d.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            Decisions can only be made when the application is under review. Current status:{' '}
            <StatusBadge status={status} />
          </p>
        )}
        <div className="mt-3 space-y-2">
          <Alert type="error">{error}</Alert>
          <Alert type="success">{success}</Alert>
        </div>
      </Card>

      <Card title="History">
        <ol className="space-y-2 text-sm">
          {[...history].reverse().map((h, i) => (
            <li key={`${h.status}-${h.at}-${i}`} className="flex flex-wrap items-center gap-3">
              <StatusBadge status={h.status} />
              <span className="text-slate-500">{formatDate(h.at)}</span>
              <span className="text-slate-500">by {h.by === 'system' ? 'system' : 'user'}</span>
              {h.note && <span className="text-slate-600">— {h.note}</span>}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
