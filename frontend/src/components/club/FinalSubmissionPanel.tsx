/**
 * FinalSubmissionPanel.tsx
 * ------------------------
 * Renders the Final Submission section on EventDetailPage (/events/:id).
 *  - Shows status (Open / Closed / Submitted), deadline (IST), and instructions.
 *  - Enforces registered-only access (matching backend 403).
 *  - Supports all custom field types (text, textarea, email, phone, number, date,
 *    dropdown, radio, checkbox, file upload) + Edit and Withdraw while open.
 */
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle, ArrowRight, CheckCircle, Clock, Edit2, FileText,
  Loader2, Lock, Send, Trash2, Upload, X,
} from 'lucide-react';
import { api } from '../../lib/apiClient';
import { notify } from '../../lib/notifications';

interface SubmissionField {
  id: number;
  label: string;
  field_type: string;
  placeholder?: string | null;
  required: boolean;
  options?: string[] | null;
  options_json?: string | null;
  file_max_size_kb?: number | null;
  file_allowed_types?: string | null;
}

interface SubmissionFormData {
  event_id: number;
  configured: boolean;
  is_open: boolean;
  effective_open: boolean;
  title: string;
  instructions?: string | null;
  deadline?: string | null;
  fields: SubmissionField[];
}

interface MySubmissionData {
  id: number;
  event_id: number;
  team_name?: string | null;
  submitted_at: string;
  updated_at?: string | null;
  responses_flat: Record<string, unknown>;
  responses_by_field_id: Record<number, unknown>;
  uploaded_files: {
    id: number;
    field_id: number;
    field_label: string;
    file_url: string;
    original_name?: string | null;
  }[];
}

interface Props {
  eventId: number;
  isAuthenticated: boolean;
  isRegistered: boolean;
}

function formatDeadlineIST(iso?: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return (
    d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST'
  );
}

export default function FinalSubmissionPanel({ eventId, isAuthenticated, isRegistered }: Props) {
  const [form, setForm] = useState<SubmissionFormData | null>(null);
  const [mySub, setMySub] = useState<MySubmissionData | null>(null);
  const [loading, setLoading] = useState(true);

  const [responses, setResponses] = useState<Record<number, any>>({});
  const [uploadedFiles, setUploadedFiles] = useState<Record<number, File>>({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const hydrateResponses = useCallback((fields: SubmissionField[], sub: MySubmissionData | null) => {
    const init: Record<number, any> = {};
    fields.forEach((f) => {
      const existing = sub?.responses_by_field_id?.[f.id];
      if (existing !== undefined && existing !== null) {
        init[f.id] = existing;
      } else {
        init[f.id] = f.field_type === 'checkbox' ? [] : '';
      }
    });
    setResponses(init);
    setUploadedFiles({});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const formData = await api.get<SubmissionFormData>(`/api/events/${eventId}/submission-form`);
      setForm(formData);
      let subData: MySubmissionData | null = null;
      if (isAuthenticated) {
        try {
          const res = await api.get<{ submission: MySubmissionData | null }>(
            `/api/events/${eventId}/my-submission`
          );
          subData = res.submission;
        } catch {
          subData = null;
        }
      }
      setMySub(subData);
      hydrateResponses(formData.fields || [], subData);
    } catch {
      setForm(null);
    } finally {
      setLoading(false);
    }
  }, [eventId, isAuthenticated, hydrateResponses]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !form) return null;
  // Don't clutter events that have no submission form configured at all
  if (!form.configured && !mySub) return null;
  if (!form.is_open && form.fields.length === 0 && !mySub) return null;

  const isOpen = form.effective_open;
  const deadlineText = formatDeadlineIST(form.deadline);

  const handleChange = (fieldId: number, value: any) => {
    setResponses((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleCheckbox = (fieldId: number, option: string, checked: boolean) => {
    const cur: string[] = Array.isArray(responses[fieldId]) ? responses[fieldId] : [];
    handleChange(fieldId, checked ? [...cur, option] : cur.filter((x) => x !== option));
  };

  const handleFile = (fieldId: number, file: File) => {
    setUploadedFiles((prev) => ({ ...prev, [fieldId]: file }));
    handleChange(fieldId, file.name);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      const hasFiles = Object.keys(uploadedFiles).length > 0;
      const endpoint = isEditMode
        ? `/api/events/${eventId}/submission`
        : `/api/events/${eventId}/submit`;

      let res: { message: string; submission: MySubmissionData };
      if (hasFiles) {
        const fd = new FormData();
        fd.append('data', JSON.stringify({ responses }));
        Object.entries(uploadedFiles).forEach(([fid, file]) => fd.append(fid, file));
        res = isEditMode ? await api.put(endpoint, fd) : await api.post(endpoint, fd);
      } else {
        const body = { responses };
        res = isEditMode ? await api.put(endpoint, body) : await api.post(endpoint, body);
      }

      setMySub(res.submission);
      hydrateResponses(form.fields, res.submission);
      setIsEditMode(false);
      const text = isEditMode
        ? 'Final submission updated!'
        : 'Final submission received! Good luck.';
      setMsg({ type: 'success', text });
      notify.success(text);
    } catch (err: any) {
      const text = err?.message || 'Submission failed. Please check your fields.';
      setMsg({ type: 'error', text });
      notify.error(text);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await api.delete(`/api/events/${eventId}/submission`);
      setMySub(null);
      setIsEditMode(false);
      setShowWithdraw(false);
      hydrateResponses(form.fields, null);
      const text = 'Your final submission has been withdrawn.';
      setMsg({ type: 'success', text });
      notify.info(text);
    } catch (err: any) {
      const text = err?.message || 'Could not withdraw submission.';
      setMsg({ type: 'error', text });
      notify.error(text);
    } finally {
      setWithdrawing(false);
    }
  };

  const existingFileName = (fieldId: number) =>
    mySub?.uploaded_files?.find((f) => f.field_id === fieldId)?.original_name;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
      style={{
        background: 'hsl(var(--card))',
        borderRadius: 14,
        border: '1px solid hsl(var(--border))',
        overflow: 'hidden',
        boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '1.5rem 2rem',
          background: mySub && !isEditMode
            ? 'linear-gradient(135deg, hsl(142,65%,38%), hsl(160,60%,42%))'
            : isOpen
            ? 'linear-gradient(135deg, hsl(222,78%,52%), hsl(265,75%,58%))'
            : 'hsl(var(--muted))',
          color: isOpen || (mySub && !isEditMode) ? 'white' : 'hsl(var(--foreground))',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>
            {mySub && !isEditMode
              ? `✓ ${form.title} Received`
              : isEditMode
              ? `Edit ${form.title}`
              : form.title}
          </h2>
          {deadlineText && (
            <span
              className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-full"
              style={{
                background: 'rgba(0,0,0,0.22)',
                color: isOpen || (mySub && !isEditMode) ? 'white' : 'hsl(var(--muted-foreground))',
              }}
            >
              <Clock size={12} />
              Due {deadlineText}
            </span>
          )}
        </div>
        {form.instructions && (
          <p style={{ margin: '8px 0 0', fontSize: '0.85rem', opacity: 0.92, lineHeight: 1.5 }}>
            {form.instructions}
          </p>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: '1.75rem 2rem' }}>
        <AnimatePresence>
          {msg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                marginBottom: '1.25rem',
                padding: '12px 16px',
                borderRadius: 8,
                background: msg.type === 'success' ? 'hsl(142 71% 45% / 0.15)' : 'hsl(0 70% 60% / 0.15)',
                border: `1px solid ${msg.type === 'success' ? 'hsl(142,71%,50%)' : 'hsl(0,70%,60%)'}`,
                color: msg.type === 'success' ? 'hsl(142,71%,50%)' : 'hsl(0,70%,60%)',
                fontSize: '0.875rem',
              }}
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Case 1: Already submitted and not editing */}
        {mySub && !isEditMode ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
              <CheckCircle size={24} className="text-emerald-500 shrink-0" />
              <div className="text-xs">
                <p className="font-semibold text-foreground text-sm">Submission saved</p>
                <p className="text-muted-foreground mt-0.5">
                  Submitted {formatDeadlineIST(mySub.submitted_at)}
                  {mySub.team_name ? ` · Team: ${mySub.team_name}` : ''}
                </p>
              </div>
            </div>

            {Object.keys(mySub.responses_flat || {}).length > 0 && (
              <dl className="divide-y divide-border rounded-xl border border-border overflow-hidden">
                {Object.entries(mySub.responses_flat).map(([label, val]) => {
                  const file = mySub.uploaded_files?.find((f) => f.field_label === label);
                  return (
                    <div key={label} className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-1 sm:gap-4 px-4 py-2.5 text-sm">
                      <dt className="text-xs text-muted-foreground font-medium">{label}</dt>
                      <dd className="text-foreground break-words">
                        {file ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-primary">
                            <FileText size={13} />
                            {file.original_name || 'Uploaded file'}
                          </span>
                        ) : Array.isArray(val) ? (
                          val.join(', ')
                        ) : (
                          String(val || '—')
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}

            {isOpen && (
              showWithdraw ? (
                <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 space-y-3">
                  <p className="text-sm font-semibold text-destructive">Withdraw your final submission?</p>
                  <p className="text-xs text-muted-foreground">
                    Your answers and uploaded files will be deleted. You can submit again before the deadline.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleWithdraw}
                      disabled={withdrawing}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-destructive text-white inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {withdrawing ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                      Yes, withdraw
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWithdraw(false)}
                      disabled={withdrawing}
                      className="px-4 py-2 rounded-lg text-xs font-semibold border border-border bg-secondary text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => { setIsEditMode(true); setMsg(null); }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
                  >
                    <Edit2 size={14} /> Edit Submission
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWithdraw(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border border-destructive/40 text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 size={14} /> Withdraw
                  </button>
                </div>
              )
            )}
          </div>
        ) : !isOpen ? (
          /* Case 2: Submissions closed */
          <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50 border border-border text-sm text-muted-foreground">
            <Lock size={18} className="shrink-0" />
            <span>Final submissions are currently closed for this event.</span>
          </div>
        ) : !isAuthenticated ? (
          /* Case 3: Not signed in */
          <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50 border border-border text-sm text-muted-foreground">
            <AlertCircle size={18} className="shrink-0 text-primary" />
            <span>Sign in with your @dau.ac.in account above to submit your final entry.</span>
          </div>
        ) : !isRegistered ? (
          /* Case 4: Signed in but not registered */
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-sm text-amber-500">
            <AlertCircle size={18} className="shrink-0" />
            <span>Only registered participants can submit a final entry. Please register for this event first.</span>
          </div>
        ) : (
          /* Case 5: Registered + Open -> Render submission form */
          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="off">
            {isEditMode && (
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="text-xs text-muted-foreground">Update your answers below and save.</span>
                <button
                  type="button"
                  onClick={() => { setIsEditMode(false); setMsg(null); }}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X size={13} /> Cancel
                </button>
              </div>
            )}

            {form.fields.length === 0 ? (
              <p className="text-sm text-muted-foreground">No submission fields have been configured yet.</p>
            ) : (
              form.fields.map((field) => {
                const opts: string[] = field.options
                  ? field.options
                  : field.options_json
                  ? JSON.parse(field.options_json)
                  : [];
                return (
                  <div key={field.id}>
                    <label className="block text-xs font-bold uppercase tracking-wider text-foreground mb-1.5">
                      {field.label} {field.required && <span className="text-destructive">*</span>}
                    </label>

                    {field.field_type === 'file' ? (
                      <label className="flex items-center justify-center gap-2 w-full bg-secondary border border-dashed border-border rounded-lg p-3 cursor-pointer hover:border-primary transition-colors">
                        <Upload size={15} className="text-primary shrink-0" />
                        <span className="text-xs text-muted-foreground truncate">
                          {uploadedFiles[field.id]
                            ? uploadedFiles[field.id].name
                            : existingFileName(field.id)
                            ? `Current: ${existingFileName(field.id)} (click to replace)`
                            : field.placeholder || 'Choose file to upload'}
                        </span>
                        <input
                          type="file"
                          required={field.required && !uploadedFiles[field.id] && !existingFileName(field.id)}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleFile(field.id, e.target.files[0]);
                          }}
                          className="hidden"
                        />
                      </label>
                    ) : field.field_type === 'dropdown' || field.field_type === 'select' ? (
                      <select
                        required={field.required}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
                      >
                        <option value="" disabled>{field.placeholder || 'Select an option…'}</option>
                        {opts.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : field.field_type === 'checkbox' ? (
                      <div className="space-y-2 mt-1">
                        {opts.map((o) => (
                          <label key={o} className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                            <input
                              type="checkbox"
                              checked={(responses[field.id] || []).includes(o)}
                              onChange={(e) => handleCheckbox(field.id, o, e.target.checked)}
                              className="w-4 h-4 accent-primary"
                            />
                            {o}
                          </label>
                        ))}
                      </div>
                    ) : field.field_type === 'radio' ? (
                      <div className="space-y-2 mt-1">
                        {opts.map((o) => (
                          <label key={o} className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                            <input
                              type="radio"
                              name={`sub-radio-${field.id}`}
                              checked={responses[field.id] === o}
                              onChange={() => handleChange(field.id, o)}
                              className="w-4 h-4 accent-primary"
                            />
                            {o}
                          </label>
                        ))}
                      </div>
                    ) : field.field_type === 'textarea' ? (
                      <textarea
                        required={field.required}
                        rows={4}
                        placeholder={field.placeholder || ''}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary resize-y"
                      />
                    ) : (
                      <input
                        type={
                          field.field_type === 'number'
                            ? 'number'
                            : field.field_type === 'email'
                            ? 'email'
                            : field.field_type === 'phone'
                            ? 'tel'
                            : field.field_type === 'date'
                            ? 'date'
                            : 'text'
                        }
                        step={field.field_type === 'number' ? 'any' : undefined}
                        required={field.required}
                        placeholder={field.placeholder || ''}
                        value={responses[field.id] || ''}
                        onChange={(e) => handleChange(field.id, e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-border bg-secondary text-foreground text-sm outline-none focus:border-primary"
                      />
                    )}
                  </div>
                );
              })
            )}

            {form.fields.length > 0 && (
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-6 rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-opacity hover:opacity-90"
                style={{
                  background: isEditMode
                    ? 'linear-gradient(135deg, hsl(142,65%,38%), hsl(160,60%,42%))'
                    : 'linear-gradient(135deg, hsl(222,78%,52%), hsl(265,75%,58%))',
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    {isEditMode ? 'Saving changes…' : 'Submitting…'}
                  </>
                ) : isEditMode ? (
                  <>
                    <CheckCircle size={16} /> Save Submission
                  </>
                ) : (
                  <>
                    <Send size={15} /> Submit Final Entry <ArrowRight size={15} />
                  </>
                )}
              </button>
            )}
          </form>
        )}
      </div>
    </motion.div>
  );
}
