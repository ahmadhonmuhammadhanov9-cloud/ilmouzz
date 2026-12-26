import { useCallback, useEffect, useState } from 'react';
import { LuPencil, LuDownload, LuCheck } from 'react-icons/lu';
import { supabase } from '../lib/supabaseClient';
import { fetchAll, som, toExcel } from '../lib/db';
import EditModal from '../components/EditModal';
import { PAGES, today, norm } from '../lib/pages';

const START = 2026; // hisob 2026-yil dekabrdan boshlanadi
const OYLAR = ['Dek', 'Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy'];
const key = (year, month) => new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
const yearMonths = (y) => OYLAR.map((_, i) => key(y, 11 + i));
const label = (m) => `${OYLAR[(Number(m.slice(5, 7)) % 12)]} ${m.slice(0, 4)}`;
const nowMonth = () => `${today().slice(0, 7)}-01`;
const currentYear = () => {
  const d = new Date();
  return Math.max(START, d.getMonth() === 11 ? d.getFullYear() : d.getFullYear() - 1);
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [year, setYear] = useState(currentYear);
  const [query, setQuery] = useState('');
  const [onlyDebt, setOnlyDebt] = useState(false);
  const [sel, setSel] = useState(null);
  const [edit, setEdit] = useState(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [students, groups, courses, payments] = await Promise.all(
        ['students', 'groups', 'courses', 'payments'].map(fetchAll));
      setData({ students, groups, courses, payments });
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (!data) return error ? <p className="error">{error}</p> : <div className="loader" />;

  const paidMap = {};
  data.payments.forEach((p) => {
    const k = `${p.student_id}|${p.month}`;
    paidMap[k] = (paidMap[k] ?? 0) + Number(p.amount);
  });

  const now = nowMonth();
  const info = (s, month) => {
    const group = data.groups.find((g) => g.id === s.group_id);
    const fee = Number(data.courses.find((c) => c.id === group?.course_id)?.monthly_fee ?? 0);
    const paid = paidMap[`${s.id}|${month}`] ?? 0;
    const active = fee > 0 && month >= `${(s.joined_on ?? today()).slice(0, 7)}-01`;
    const rest = active ? Math.max(fee - paid, 0) : 0;
    const state = !active ? 'off' : rest === 0 ? 'ok' : paid > 0 ? 'part' : month <= now ? 'no' : 'next';
    return { fee, paid, rest, state, group };
  };

  // Qarz: 2026-dekabrdan joriy oygacha to'lanmagan summalar
  const due = [];
  for (let i = 0; key(START, 11 + i) <= now; i++) due.push(key(START, 11 + i));
  const rows = data.students.map((s) => ({
    ...s, debt: due.reduce((a, m) => a + info(s, m).rest, 0), group: info(s, now).group,
  }));
  const list = rows.filter((r) => (!onlyDebt || r.debt > 0)
    && norm(`${r.first_name} ${r.last_name} ${r.group?.name ?? ''} ${r.phone ?? ''}`).includes(norm(query)));

  const stats = [
    ['O‘quvchilar', rows.length],
    ['Qarzdorlar', rows.filter((r) => r.debt > 0).length],
    ['Umumiy qarz', som(rows.reduce((a, r) => a + r.debt, 0))],
    [`${label(now)} uchun tushum`, som(data.payments.filter((p) => p.month === now).reduce((a, p) => a + Number(p.amount), 0))],
  ];

  const student = rows.find((r) => r.id === sel?.id);
  const cell = student && info(student, sel.month);
  const history = data.payments.filter((p) => p.student_id === sel?.id && p.month === sel?.month);

  function open(s, month) {
    setError('');
    setSel({ id: s.id, month });
    setAmount(info(s, month).rest || '');
    setDate(today());
  }

  async function change(request, done) {
    setBusy(true);
    setError('');
    const { error } = await request;
    if (error) setError(error.message);
    else {
      await load();
      done?.();
    }
    setBusy(false);
  }

  function pay(e) {
    e.preventDefault();
    change(supabase.from('payments').insert({ student_id: sel?.id, month: sel?.month, amount, paid_on: date }),
      () => setSel(null));
  }

  const exportYear = () => toExcel(`tolovlar-${year}-${year + 1}`, {
    'To‘lovlar': list.map((r) => ({
      'O‘quvchi': `${r.first_name} ${r.last_name}`, Guruh: r.group?.name ?? '',
      ...Object.fromEntries(yearMonths(year).map((m) => [label(m), info(r, m).paid])),
      'Joriy qarz': r.debt,
    })),
  });

  return (
    <>
      <div className="head">
        <h1>Oylik to‘lovlar</h1>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {Array.from({ length: currentYear() - START + 2 }, (_, i) => START + i).map((y) => (
            <option key={y} value={y}>Dekabr {y} – Noyabr {y + 1}</option>
          ))}
        </select>
        <button className="btn" onClick={exportYear}><LuDownload /> Excel</button>
      </div>
      <div className="stats">
        {stats.map(([t, v]) => <div className="card stat" key={t}>{t}<b>{v}</b></div>)}
      </div>
      <div className="head">
        <input placeholder="Ism, guruh yoki telefon" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="check"><input type="checkbox" checked={onlyDebt} onChange={(e) => setOnlyDebt(e.target.checked)} />Faqat qarzdorlar</label>
      </div>
      {rows.some((r) => !info(r, now).fee) && (
        <p className="error">Ba’zi o‘quvchilarga narx hisoblanmayapti: o‘quvchini guruhga biriktiring va kursning oylik narxini kiriting.</p>
      )}
      <div className="card scroll">
        <table className="months">
          <thead><tr><th /><th>O‘quvchi</th>{yearMonths(year).map((m) => <th key={m}>{label(m)}</th>)}<th>Qarz</th></tr></thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td><button className="icon" title="Tahrirlash" onClick={() => setEdit(r)}><LuPencil /></button></td>
                <td>
                  <button className="name" title="Oylar bo‘yicha to‘lov"
                    onClick={() => open(r, yearMonths(year).includes(now) ? now : yearMonths(year)[0])}>
                    {r.first_name} {r.last_name}
                  </button>
                  <small>{r.group?.name ?? 'Guruhsiz'}</small>
                </td>
                {yearMonths(year).map((m) => {
                  const c = info(r, m);
                  return (
                    <td key={m}>
                      <button className={`cell ${c.state}`} disabled={c.state === 'off' && !c.paid} onClick={() => open(r, m)}
                        title={`${label(m)}: ${som(c.paid)} to‘langan, ${som(c.rest)} qoldi`}>
                        {c.state === 'ok' ? <LuCheck /> : c.state === 'off' ? '–' : `${c.rest / 1000}k`}
                      </button>
                    </td>
                  );
                })}
                <td><b>{som(r.debt)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="empty">Ko‘rsatadigan o‘quvchi yo‘q.</p>}
      </div>
      <p className="legend"><i className="ok" />To‘langan <i className="part" />Qisman <i className="no" />To‘lanmagan <i className="next" />Hali vaqti kelmagan</p>

      {edit && <EditModal table="students" fields={PAGES.students.fields} row={edit} refs={{ group_id: data.groups }}
        onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}

      {student && (
        <div className="overlay" onKeyDown={(e) => e.key === 'Escape' && setSel(null)}
          onMouseDown={(e) => e.target === e.currentTarget && setSel(null)}>
          <form className="card modal" onSubmit={pay}>
            <h2>{student.first_name} {student.last_name}</h2>
            <div className="month-list">
              {yearMonths(year).map((m) => {
                const c = info(student, m);
                return (
                  <button type="button" key={m} className={`month ${c.state} ${m === sel?.month ? 'selected' : ''}`}
                    onClick={() => open(student, m)}>
                    {label(m)}
                    <small>{c.state === 'ok' ? 'To‘landi' : c.state === 'off' ? 'Hisoblanmaydi' : `Qoldi ${som(c.rest)}`}</small>
                  </button>
                );
              })}
            </div>
            <p>{label(sel.month)}: narx {som(cell.fee)}, qoldi <b>{som(cell.rest)}</b></p>
            {cell.rest > 0 && <>
              <label>To‘lov summasi (so‘m)
                <input type="number" min="1" max={cell.rest} required value={amount} onChange={(e) => setAmount(e.target.value)} />
              </label>
              <label>To‘lov sanasi
                <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
            </>}
            {history.map((p) => (
              <div className="row between" key={p.id}>
                <span>{p.paid_on}: {som(p.amount)}</span>
                <button type="button" className="icon danger wide" disabled={busy}
                  onClick={() => window.confirm('To‘lov bekor qilinsinmi?') && change(supabase.from('payments').delete().eq('id', p.id),
                    () => setAmount(Math.min(cell.rest + Number(p.amount), cell.fee) || ''))}>Bekor qilish</button>
              </div>
            ))}
            {error && <p className="error">{error}</p>}
            <div className="row">
              <button type="button" className="btn ghost" onClick={() => setSel(null)}>Yopish</button>
              {cell.rest > 0 && <button className="btn" disabled={busy}>To‘lovni saqlash</button>}
            </div>
          </form>
        </div>
      )}
    </>
  );
}
