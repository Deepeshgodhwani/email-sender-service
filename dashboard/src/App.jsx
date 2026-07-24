import { useEffect, useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Mail,
  Menu,
  Pencil,
  Plus,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const emptyJob = { email: '', role: '', companyName: '', recruiterName: '', isRemote: false };
const inputClass = 'w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2.5 text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-emerald-400';
const primaryButtonClass = 'rounded-md bg-emerald-400 px-3.5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60';
const secondaryButtonClass = 'rounded-md border border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800';

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || data.errors?.join(', ') || 'Request failed');
  return data;
}

function IconButton({ label, children, onClick, tone = 'default' }) {
  const tones = {
    default: 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-white',
    danger: 'border-red-950 bg-red-950/30 text-red-300 hover:bg-red-950/60',
  };
  return <button type="button" title={label} aria-label={label} onClick={onClick} className={`grid h-8 w-8 place-items-center rounded-md border transition ${tones[tone]}`}>{children}</button>;
}

function Field({ label, children }) {
  return <label className="grid gap-1.5 text-sm font-medium text-zinc-300"><span>{label}</span>{children}</label>;
}

function JobForm({ initialValue = emptyJob, submitLabel, onSubmit, onCancel }) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);

  const update = (key, next) => setValue((current) => ({ ...current, [key]: next }));
  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try { await onSubmit(value); } finally { setSaving(false); }
  };

  return <form onSubmit={submit} className="grid gap-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Recipient email"><input required type="email" value={value.email} onChange={(e) => update('email', e.target.value)} className={inputClass} placeholder="recruiter@company.com" /></Field>
      <Field label="Position"><input required value={value.role} onChange={(e) => update('role', e.target.value)} className={inputClass} placeholder="Frontend Engineer" /></Field>
      <Field label="Company name"><input value={value.companyName || ''} onChange={(e) => update('companyName', e.target.value)} className={inputClass} placeholder="Optional" /></Field>
      <Field label="Recruiter name"><input value={value.recruiterName || ''} onChange={(e) => update('recruiterName', e.target.value)} className={inputClass} placeholder="Optional" /></Field>
    </div>
    <label className="flex items-center gap-3 rounded-md border border-zinc-800 bg-zinc-900/50 px-3 py-2.5 text-sm text-zinc-300">
      <input type="checkbox" checked={value.isRemote} onChange={(e) => update('isRemote', e.target.checked)} className="h-4 w-4 accent-emerald-400" />
      Remote role <span className="text-zinc-500">Removes relocation text from the subject.</span>
    </label>
    <div className="flex justify-end gap-2">
      {onCancel && <button type="button" onClick={onCancel} className={secondaryButtonClass}>Cancel</button>}
      <button disabled={saving} className={primaryButtonClass}>{saving ? 'Saving...' : submitLabel}</button>
    </div>
  </form>;
}

function Modal({ title, children, onClose }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
    <section role="dialog" aria-modal="true" className="w-full max-w-2xl rounded-lg border border-zinc-800 bg-zinc-950 shadow-2xl">
      <header className="flex items-center justify-between border-b border-zinc-800 px-5 py-4"><h2 className="text-base font-semibold text-white">{title}</h2><IconButton label="Close" onClick={onClose}><X size={16} /></IconButton></header>
      <div className="p-5">{children}</div>
    </section>
  </div>;
}

function App() {
  const [jobs, setJobs] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState('dashboard');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selected = jobs.find((job) => job.id === selectedId) || null;
  const remoteJobs = useMemo(() => jobs.filter((job) => job.isRemote).length, [jobs]);

  const refresh = async () => {
    setLoading(true);
    try { setJobs(await api('/api/jobs')); setError(''); } catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);

  const runAction = async (work, success) => {
    try { await work(); setNotice(success); setError(''); await refresh(); } catch (err) { setError(err.message); };
  };
  const chooseJob = (id) => { setSelectedId(id); setView('manage'); setSidebarOpen(false); };

  return <div className="min-h-screen bg-zinc-950 text-zinc-100">
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-900 bg-zinc-950/95 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open recipient list"><Menu size={20} /></button><div className="grid h-8 w-8 place-items-center rounded-md bg-emerald-400 text-zinc-950"><BriefcaseBusiness size={18} /></div><div><p className="text-sm font-semibold text-white">Job Flow</p><p className="text-xs text-zinc-500">Application automation</p></div></div>
      <div className="flex items-center gap-2"><span className="hidden text-xs text-zinc-500 sm:block">API: {API_URL.replace(/^https?:\/\//, '')}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-zinc-800 text-xs font-bold text-emerald-300">DG</span></div>
    </header>
    <div className="flex">
      <aside className={`fixed inset-y-16 left-0 z-40 w-72 border-r border-zinc-900 bg-zinc-950 transition-transform lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="border-b border-zinc-900 p-3"><button onClick={() => { setView('dashboard'); setSidebarOpen(false); }} className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm ${view === 'dashboard' ? 'bg-emerald-400/10 text-emerald-300' : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'}`}><ClipboardList size={17} />Overview</button></div>
        <div className="flex items-center justify-between px-4 pb-2 pt-4"><p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Recipients</p><span className="text-xs text-zinc-600">{jobs.length}</span></div>
        <div className="h-[calc(100%-7rem)] overflow-y-auto px-2 pb-4">{loading ? <p className="px-3 py-4 text-sm text-zinc-500">Loading recipients...</p> : jobs.map((job) => <button key={job.id} onClick={() => chooseJob(job.id)} className={`mb-1 flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left ${selectedId === job.id && view === 'manage' ? 'bg-zinc-800' : 'hover:bg-zinc-900'}`}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-zinc-800 text-xs font-semibold text-emerald-300">{job.email.slice(0, 1).toUpperCase()}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm text-zinc-200">{job.email}</span><span className="block truncate text-xs text-zinc-500">{job.role}</span></span><ChevronRight size={14} className="text-zinc-600" /></button>)}</div>
      </aside>
      {sidebarOpen && <button className="fixed inset-0 z-30 bg-black/50 lg:hidden" aria-label="Close recipient list" onClick={() => setSidebarOpen(false)} />}
      <main className="min-w-0 flex-1 p-4 lg:p-8">
        {notice && <div className="mb-5 flex items-center justify-between rounded-md border border-emerald-900 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300"><span className="flex items-center gap-2"><CheckCircle2 size={16} />{notice}</span><button onClick={() => setNotice('')}><X size={15} /></button></div>}
        {error && <div className="mb-5 flex items-center justify-between rounded-md border border-red-900 bg-red-950/30 px-4 py-3 text-sm text-red-300"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
        {view === 'dashboard' ? <Dashboard jobs={jobs} remoteJobs={remoteJobs} onManage={() => setView('manage')} onCreate={() => setModal({ type: 'create' })} /> : <Manage jobs={jobs} selected={selected} onCreate={() => setModal({ type: 'create' })} onBulk={() => setModal({ type: 'bulk' })} onSend={() => setModal({ type: 'send' })} onEdit={(job) => setModal({ type: 'edit', job })} onDelete={(job) => runAction(() => api(`/api/jobs/${job.id}`, { method: 'DELETE' }), 'Recipient deleted.')} />}
      </main>
    </div>
    {modal?.type === 'create' && <Modal title="Add recipient" onClose={() => setModal(null)}><JobForm submitLabel="Create recipient" onCancel={() => setModal(null)} onSubmit={async (value) => { await runAction(() => api('/api/jobs', { method: 'POST', body: JSON.stringify(value) }), 'Recipient created.'); setModal(null); }} /></Modal>}
    {modal?.type === 'edit' && <Modal title="Edit recipient" onClose={() => setModal(null)}><JobForm initialValue={modal.job} submitLabel="Save changes" onCancel={() => setModal(null)} onSubmit={async (value) => { await runAction(() => api(`/api/jobs/${modal.job.id}`, { method: 'PUT', body: JSON.stringify(value) }), 'Recipient updated.'); setModal(null); }} /></Modal>}
    {modal?.type === 'send' && <Modal title="Send job application now" onClose={() => setModal(null)}><JobForm submitLabel="Send email" onCancel={() => setModal(null)} onSubmit={async (value) => { await runAction(() => api('/api/jobs/send-now', { method: 'POST', body: JSON.stringify(value) }), 'Email sent for delivery.'); setModal(null); }} /></Modal>}
    {modal?.type === 'bulk' && <BulkModal onClose={() => setModal(null)} onSubmit={async (jobsToCreate) => { await runAction(() => api('/api/jobs/bulk', { method: 'POST', body: JSON.stringify({ jobs: jobsToCreate }) }), `${jobsToCreate.length} recipients created.`); setModal(null); }} />}
  </div>;
}

function Dashboard({ jobs, remoteJobs, onManage, onCreate }) {
  return <><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-sm text-emerald-300">Operations</p><h1 className="text-2xl font-semibold tracking-tight text-white">Application command center</h1><p className="mt-2 text-sm text-zinc-500">Manage outreach recipients and daily application emails.</p></div><button onClick={onCreate} className={`${primaryButtonClass} inline-flex items-center gap-2`}><Plus size={16} />Add recipient</button></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><Metric label="Scheduled recipients" value={jobs.length} icon={<Mail size={18} />} /><Metric label="Remote opportunities" value={remoteJobs} icon={<BriefcaseBusiness size={18} />} /><Metric label="Daily schedule" value="10:00" suffix="AM" icon={<Send size={18} />} /></div><section className="mt-8 border-t border-zinc-900 pt-6"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-zinc-100">Recipient management</h2><p className="mt-1 text-sm text-zinc-500">Create, update, delete, or send an application immediately.</p></div><button onClick={onManage} className={`${secondaryButtonClass} inline-flex items-center gap-2`}>Manage <ChevronRight size={15} /></button></div><div className="grid gap-3 md:grid-cols-3"><Action title="Single recipient" text="Add one recruiter and schedule their daily email." icon={<Plus size={17} />} onClick={onCreate} /><Action title="Bulk import" text="Add multiple roles and recipients in one operation." icon={<Upload size={17} />} onClick={onManage} /><Action title="Send now" text="Deliver a tailored application email immediately." icon={<Send size={17} />} onClick={onManage} /></div></section></>;
}

function Metric({ label, value, suffix, icon }) { return <div className="border border-zinc-900 bg-zinc-950 p-4"><div className="mb-5 flex items-center justify-between text-zinc-500"><span className="text-sm">{label}</span>{icon}</div><p className="text-2xl font-semibold text-white">{value}<span className="ml-1 text-sm font-medium text-zinc-500">{suffix}</span></p></div>; }
function Action({ title, text, icon, onClick }) { return <button onClick={onClick} className="border border-zinc-900 bg-zinc-950 p-4 text-left hover:border-zinc-700"><span className="mb-4 inline-grid h-8 w-8 place-items-center rounded-md bg-zinc-900 text-emerald-300">{icon}</span><p className="text-sm font-semibold text-zinc-200">{title}</p><p className="mt-1 text-sm leading-5 text-zinc-500">{text}</p></button>; }

function Manage({ jobs, selected, onCreate, onBulk, onSend, onEdit, onDelete }) {
  return <><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-sm text-emerald-300">Recipients</p><h1 className="text-2xl font-semibold tracking-tight text-white">Manage outreach</h1><p className="mt-2 text-sm text-zinc-500">Each saved recipient receives a tailored email every morning at 10:00 AM.</p></div><div className="flex flex-wrap gap-2"><button onClick={onBulk} className={`${secondaryButtonClass} inline-flex items-center gap-2`}><Upload size={16} />Bulk create</button><button onClick={onSend} className={`${secondaryButtonClass} inline-flex items-center gap-2`}><Send size={16} />Send now</button><button onClick={onCreate} className={`${primaryButtonClass} inline-flex items-center gap-2`}><Plus size={16} />Add recipient</button></div></div>{selected && <section className="mb-6 border border-emerald-900/80 bg-emerald-950/20 p-4"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-emerald-200">{selected.role}</p><p className="mt-1 text-sm text-zinc-400">{selected.email}{selected.companyName ? ` · ${selected.companyName}` : ''}</p></div><div className="flex gap-2"><IconButton label="Edit recipient" onClick={() => onEdit(selected)}><Pencil size={15} /></IconButton><IconButton label="Delete recipient" tone="danger" onClick={() => onDelete(selected)}><Trash2 size={15} /></IconButton></div></div></section>}<section className="overflow-hidden border border-zinc-900 bg-zinc-950"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-zinc-900 bg-zinc-900/40 text-xs uppercase tracking-wide text-zinc-500"><tr><th className="px-4 py-3 font-medium">Recipient</th><th className="px-4 py-3 font-medium">Position</th><th className="px-4 py-3 font-medium">Company</th><th className="px-4 py-3 font-medium">Mode</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr></thead><tbody>{jobs.map((job) => <tr key={job.id} className="border-b border-zinc-900/80 last:border-0 hover:bg-zinc-900/30"><td className="px-4 py-3 text-zinc-300">{job.email}<span className="mt-0.5 block text-xs text-zinc-600">{job.recruiterName || 'No recruiter name'}</span></td><td className="px-4 py-3 text-zinc-200">{job.role}</td><td className="px-4 py-3 text-zinc-400">{job.companyName || '—'}</td><td className="px-4 py-3"><span className={`rounded px-2 py-1 text-xs ${job.isRemote ? 'bg-sky-950/60 text-sky-300' : 'bg-amber-950/50 text-amber-300'}`}>{job.isRemote ? 'Remote' : 'Relocation'}</span></td><td className="px-4 py-3"><div className="flex justify-end gap-2"><IconButton label="Edit recipient" onClick={() => onEdit(job)}><Pencil size={15} /></IconButton><IconButton label="Delete recipient" tone="danger" onClick={() => onDelete(job)}><Trash2 size={15} /></IconButton></div></td></tr>)}{jobs.length === 0 && <tr><td colSpan="5" className="px-4 py-10 text-center text-zinc-500">No recipients yet. Add one to start scheduling outreach.</td></tr>}</tbody></table></div></section></>;
}

function BulkModal({ onClose, onSubmit }) {
  const [text, setText] = useState('[\n  {\n    "email": "recruiter@example.com",\n    "role": "Frontend Engineer",\n    "companyName": "Acme",\n    "recruiterName": "Maheeka",\n    "isRemote": false\n  }\n]');
  const [error, setError] = useState('');
  const submit = async (event) => { event.preventDefault(); try { const jobs = JSON.parse(text); if (!Array.isArray(jobs)) throw new Error('Provide a JSON array of recipients.'); await onSubmit(jobs); } catch (err) { setError(err.message); } };
  return <Modal title="Bulk create recipients" onClose={onClose}><form onSubmit={submit} className="grid gap-4"><p className="text-sm text-zinc-500">Paste a JSON array. Each item accepts email, role or position, optional companyName, recruiterName, and isRemote.</p><textarea value={text} onChange={(e) => setText(e.target.value)} className={`${inputClass} min-h-72 font-mono text-xs leading-5`} spellCheck="false" />{error && <p className="text-sm text-red-300">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={secondaryButtonClass}>Cancel</button><button className={primaryButtonClass}>Create recipients</button></div></form></Modal>;
}

export default App;
