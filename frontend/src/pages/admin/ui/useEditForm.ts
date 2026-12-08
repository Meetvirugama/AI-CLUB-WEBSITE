/**
 * State for an admin edit drawer: the form, per-field errors from the API (422), and saving.
 * `editing` is the row being edited, 'new' for a new one, or null when the drawer is closed.
 */
import { FormEvent, useEffect, useState } from 'react';
import { errorMessage, fieldErrors } from '../adminApi';

export function useEditForm<Row, F extends Record<string, unknown>>(
  editing: Row | 'new' | null,
  empty: F,
  toForm: (row: Row) => F,
) {
  const row = editing && editing !== 'new' ? editing : null;
  const [form, setForm] = useState<F>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(row ? toForm(row) : empty);
    setErrors({});
    setFormError('');
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof F>(k: K) => (v: F[K]) => setForm((f) => ({ ...f, [k]: v }));

  /** Props for an Input / Textarea / Select bound to a text field. */
  const text = (k: keyof F & string) => ({
    value: (form[k] ?? '') as string,
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value })),
    invalid: !!errors[k],
  });

  /** Runs `save`, showing the API's field errors on the form if it fails. `check` may return local errors first. */
  const submit = (save: () => Promise<void>, check?: () => Record<string, string>) => async (e?: FormEvent) => {
    e?.preventDefault();
    const local = check?.() ?? {};
    if (Object.keys(local).length) { setErrors(local); setFormError('Check the highlighted fields.'); return; }
    setSaving(true);
    setErrors({});
    setFormError('');
    try {
      await save();
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      // Errors about the form as a whole (e.g. "registration must close before the event starts") have no field here.
      const loose = Object.entries(fe).filter(([k]) => !(k in form)).map(([, v]) => v);
      setFormError(loose.length ? loose.join(' ') : Object.keys(fe).length ? 'Check the highlighted fields.' : errorMessage(err, 'Saving failed.'));
    } finally {
      setSaving(false);
    }
  };

  return { row, form, setForm, set, text, errors, formError, saving, submit };
}
