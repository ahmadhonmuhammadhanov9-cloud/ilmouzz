import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { nameOf, today } from '../lib/pages';

export default function EditModal({ table, fields, row, refs = {}, onClose, onSaved }) {
  const [form, setForm] = useState(() => Object.fromEntries(
    fields.map((f) => [f.key, row?.[f.key] ?? (f.type === 'date' ? today() : '')])));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const values = Object.fromEntries(fields.map((f) => [f.key, String(form[f.key]).trim() || (f.type === 'number' ? '0' : null)]));
    const q = supabase.from(table);
    const { error } = await (row ? q.update(values).eq('id', row?.id) : q.insert(values));
    setBusy(false);
    if (error) return setError(error.message);
    onSaved();
  }

  return (
    <div className="overlay" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <form className="card modal" onSubmit={save}>
        <h2>{row ? 'Tahrirlash' : 'Yangi qo‘shish'}</h2>
        {fields.map((f, i) => {
          const props = {
            value: form[f.key], required: !f.optional, autoFocus: i === 0,
            onChange: (e) => setForm({ ...form, [f.key]: e.target.value }),
          };
          return (
            <label key={f.key}>{f.label}
              {f.ref ? (
                <select {...props}>
                  <option value="">Tanlang</option>
                  {refs[f.key]?.map((x) => <option key={x.id} value={x.id}>{nameOf(x)}</option>)}
                </select>
              ) : <input type={f.type ?? 'text'} min={f.min} {...props} />}
            </label>
          );
        })}
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button type="button" className="btn ghost" onClick={onClose}>Bekor qilish</button>
          <button className="btn" disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
        </div>
      </form>
    </div>
  );
}
