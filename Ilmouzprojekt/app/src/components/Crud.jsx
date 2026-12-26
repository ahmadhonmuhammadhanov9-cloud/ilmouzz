import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchAll, toExcel } from '../lib/db';

import { LuPencil, LuTrash2, LuPlus, LuDownload } from 'react-icons/lu';
import EditModal from './EditModal';
import { nameOf, norm } from '../lib/pages';

export default function Crud({ table, title, fields, fixed }) {
  const [rows, setRows] = useState(null);
  const [refs, setRefs] = useState({});
  const [form, setForm] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const lists = await Promise.all(fields.filter((f) => f.ref)
        .map(async (f) => [f.key, await fetchAll(f.ref)]));
      setRefs(Object.fromEntries(lists));
      setRows((await fetchAll(table)).reverse());
      setError('');
    } catch (e) {
      setError(e.message);
      setRows([]);
    }
  }, [table, fields]);

  useEffect(() => { load(); }, [load]);

  const show = (row, f) => {
    if (!f.ref) return row[f.key] ?? '';
    const item = refs[f.key]?.find((x) => x.id === row[f.key]);
    return item ? nameOf(item) : '';
  };
  const visible = (rows ?? []).filter((r) =>
    norm(fields.map((f) => show(r, f)).join(' ')).includes(norm(query)));

  async function remove(row) {
    const extra = table === 'students' ? ' Uning barcha to‘lovlari ham o‘chadi.' : '';
    if (!window.confirm(`O‘chirilsinmi?${extra}`)) return;
    const { error } = await supabase.from(table).delete().eq('id', row.id);
    if (error) return setError(error.code === '23503'
      ? 'O‘chirib bo‘lmaydi: bunga bog‘langan yozuvlar bor.' : error.message);
    setError('');
    load();
  }

  return (
    <>
      <div className="head">
        <h1>{title}</h1>
        <input placeholder="Qidirish" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="btn ghost" disabled={!visible.length} onClick={() => toExcel(table, {
          [title]: visible.map((r) => Object.fromEntries(fields.map((f) => [f.label, show(r, f)]))),
        })}><LuDownload /> Excel</button>
        {!fixed && <button className="btn" onClick={() => setForm({})}><LuPlus /> Qo‘shish</button>}
      </div>

      {error && <p className="error">{error}</p>}
      <div className="card scroll">
        <table className="stack">
          <thead><tr><th />{fields.map((f) => <th key={f.key}>{f.label}</th>)}{!fixed && <th />}</tr></thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id}>
                <td><button className="icon" title="Tahrirlash" onClick={() => setForm({ row: r })}><LuPencil /></button></td>
                {fields.map((f) => <td key={f.key} data-label={f.label}>{show(r, f)}</td>)}
                {!fixed && <td className="actions">
                  <button className="icon danger" title="O‘chirish" onClick={() => remove(r)}><LuTrash2 /></button>
                </td>}
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <p className="empty">{!rows ? <><span className="loader" />Yuklanmoqda…</> : query ? 'Qidiruv bo‘yicha hech narsa topilmadi.' : 'Hozircha yozuv yo‘q.'}</p>}
      </div>

      {form && <EditModal table={table} fields={fields} refs={refs} row={form.row}
        onClose={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />}
    </>
  );
}
