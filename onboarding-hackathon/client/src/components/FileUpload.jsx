// One upload box per document type. Uploads straight away when a file is chosen.
import { useRef, useState } from 'react';

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = ['.txt', '.pdf'];

export default function FileUpload({ label, hint, uploaded, disabled, onUpload }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the user pick the same file again
    if (!file) return;

    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED.includes(ext)) return setError('Only .txt or .pdf files are allowed.');
    if (file.size > MAX_BYTES) return setError('File is too large (max 2 MB).');

    setError('');
    setBusy(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-700">{label}</p>
          <p className="text-xs text-slate-500">{hint} · .txt or .pdf, max 2 MB</p>
          {uploaded && <p className="mt-1 text-xs font-medium text-green-700">✓ Uploaded: {uploaded.fileName}</p>}
        </div>
        <button
          type="button"
          disabled={disabled || busy}
          onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          {busy ? 'Uploading…' : uploaded ? 'Replace' : 'Choose file'}
        </button>
        <input ref={inputRef} type="file" accept=".txt,.pdf" className="hidden" onChange={handleChange} />
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
