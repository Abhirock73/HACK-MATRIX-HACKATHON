// Application form + document upload + submit.
// Opens the customer's existing DRAFT / NEEDS_INFO application if there is one.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationApi } from '../api/services';
import { DOCUMENT_TYPES, EDITABLE_STATUSES, FIELD_LABELS } from '../utils/constants';
import FormField from '../components/FormField';
import FileUpload from '../components/FileUpload';
import Button from '../components/Button';
import Alert from '../components/Alert';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import BackButton from '../components/BackButton';

const EMPTY_FORM = { fullName: '', dob: '', email: '', phone: '', address: '', accountType: 'SAVINGS' };
const REQUIRED = ['fullName', 'dob', 'email', 'phone', 'address'];

// Same rules as the backend, so the user sees problems before sending.
function validateForm(form, { requireAll }) {
  const errors = {};
  if (requireAll) {
    REQUIRED.forEach((f) => {
      if (!form[f]?.trim()) errors[f] = `${FIELD_LABELS[f]} is required`;
    });
  }
  if (form.fullName && form.fullName.trim().length < 2) errors.fullName = 'Enter your full name';
  if (form.dob && new Date(form.dob) > new Date()) errors.dob = 'Date of birth cannot be in the future';
  if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email';
  if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) errors.phone = 'Enter a 10-digit mobile number';
  if (form.address && form.address.trim().length < 5) errors.address = 'Enter your full address';
  return errors;
}

// Send only filled-in fields (the API rejects empty strings for format-checked fields).
const filled = (form) => Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''));

export default function ApplyPage() {
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load the latest application. If it is no longer editable, show the status page instead.
  useEffect(() => {
    let active = true;
    applicationApi
      .getMine()
      .then(({ applications }) => {
        if (!active) return;
        const latest = applications[0];
        if (latest && !EDITABLE_STATUSES.includes(latest.status)) {
          return navigate('/status', {
            replace: true,
            state: { info: 'Your application has already been submitted and cannot be edited right now.' },
          });
        }
        if (latest) {
          setApplication(latest);
          setForm({ ...EMPTY_FORM, ...latest.form });
        }
      })
      .catch((err) => active && setMessage({ type: 'error', text: err.message }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  // Create the draft the first time, update it after that. Returns the saved application.
  const save = async () => {
    const found = validateForm(form, { requireAll: false });
    setErrors(found);
    if (Object.keys(found).length) throw new Error('Please fix the highlighted fields.');

    const data = application
      ? await applicationApi.update(application.id, filled(form))
      : await applicationApi.create(filled(form));
    setApplication(data.application);
    return data.application;
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      await save();
      setMessage({ type: 'success', text: 'Draft saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file, type) => {
    const saved = application || (await save()); // uploads need an application id
    const data = await applicationApi.uploadDocument(saved.id, file, type);
    
    // Ensure existing documents are retained even if backend/mock returns a partial list
    const returnedDocs = data?.application?.documents || [];
    const hasCurrentType = returnedDocs.some((d) => d.type === type);
    let mergedDocs = [...returnedDocs];
    if (!hasCurrentType) {
      mergedDocs.push({ type, fileName: file.name, uploadedAt: new Date().toISOString() });
    }
    if (saved?.documents) {
      const priorDocs = saved.documents.filter(
        (pd) => !mergedDocs.some((md) => md.type === pd.type)
      );
      mergedDocs = [...mergedDocs, ...priorDocs];
    }

    setApplication({
      ...(data?.application || saved),
      documents: mergedDocs,
    });
  };

  const handleSubmit = async () => {
    const found = validateForm(form, { requireAll: true });
    setErrors(found);
    if (Object.keys(found).length) {
      return setMessage({ type: 'error', text: 'Please fill in all required fields.' });
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      const saved = await save();
      await applicationApi.submit(saved.id);
      navigate('/status');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  const docFor = (type) => application?.documents?.find((d) => d.type === type);
  const busy = saving || submitting;

  return (
    <div className="space-y-6">
      <div>
        <BackButton to="/status" label="Back to status" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Open a Savings Account</h1>
          <p className="text-sm text-slate-500">Fill in your details exactly as they appear on your documents.</p>
        </div>
        {application && <StatusBadge status={application.status} />}
      </div>

      {application?.status === 'NEEDS_INFO' && (
        <Alert type="warning" title="Please fix the following">
          {application.reviewerDecision?.note ||
            application.aiResult?.suggestedMessage ||
            application.aiResult?.customerMessage ||
            'Please check your details and documents.'}
        </Alert>
      )}

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 font-semibold text-slate-700">1. Your details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={FIELD_LABELS.fullName} name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} />
          <FormField label={FIELD_LABELS.dob} name="dob" type="date" value={form.dob} onChange={handleChange} error={errors.dob} />
          <FormField label={FIELD_LABELS.email} name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} />
          <FormField
            label={FIELD_LABELS.phone}
            name="phone"
            inputMode="numeric"
            maxLength={10}
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <div className="sm:col-span-2">
            <FormField
              as="textarea"
              rows={2}
              label={FIELD_LABELS.address}
              name="address"
              value={form.address}
              onChange={handleChange}
              error={errors.address}
            />
          </div>
          <FormField as="select" label={FIELD_LABELS.accountType} name="accountType" value={form.accountType} onChange={handleChange}>
            <option value="SAVINGS">Savings</option>
          </FormField>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-1 font-semibold text-slate-700">2. Documents</h2>
        <p className="mb-4 text-xs text-slate-500">Use test documents only. Do not upload real personal documents.</p>
        <div className="space-y-3">
          {DOCUMENT_TYPES.map(({ type, label, hint }) => (
            <FileUpload
              key={type}
              label={label}
              hint={hint}
              uploaded={docFor(type)}
              disabled={busy}
              onUpload={(file) => handleUpload(file, type)}
            />
          ))}
        </div>
      </section>

      <Alert type={message.type || 'info'}>{message.text}</Alert>

      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={handleSave} loading={saving} disabled={submitting}>
          Save draft
        </Button>
        <Button onClick={handleSubmit} loading={submitting} disabled={saving}>
          Submit application
        </Button>
      </div>
    </div>
  );
}
