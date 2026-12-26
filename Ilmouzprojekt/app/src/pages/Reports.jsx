import { useEffect, useState } from 'react';
import { LuDownload } from 'react-icons/lu';
import { fetchAll, som, toExcel } from '../lib/db';
import { nameOf, today } from '../lib/pages';

const key = (i) => new Date(Date.UTC(2026, 11 + i, 1)).toISOString().slice(0, 10); // 0 = 2026-dekabr
const oy = (m) => m.slice(0, 7);

function hisobla({ students, groups, courses, payments }) {
  const byId = (list) => new Map(list.map((x) => [x.id, x]));
  const g = byId(groups), c = byId(courses), s = byId(students);
  const now = `${today().slice(0, 7)}-01`;
  const last = payments.reduce((a, p) => (p.month > a ? p.month : a), now);
  const months = [];
  for (let i = 0; key(i) <= last; i++) months.push(key(i));

  const paid = new Map();
  payments.forEach((p) => {
    const k = `${p.student_id}|${p.month}`;
    paid.set(k, (paid.get(k) ?? 0) + Number(p.amount));
  });

  const oylik = [];
  const oquvchilar = students.map((st) => {
    const group = g.get(st.group_id);
    const course = c.get(group?.course_id);
    const fee = Number(course?.monthly_fee ?? 0);
    let qarz = 0;
    let jami = 0;
    months.forEach((m) => {
      const t = paid.get(`${st.id}|${m}`) ?? 0;
      const narx = fee && oy(m) >= oy(st.joined_on ?? today()) ? fee : 0;
      const qoldi = Math.max(narx - t, 0);
      jami += t;
      if (m <= now) qarz += qoldi;
      if (narx || t) {
        oylik.push({ 'O‘quvchi': nameOf(st), Oy: oy(m), Narx: narx, 'To‘langan': t, Qoldi: qoldi });
      }
    });
    return {
      Ism: st.first_name, Familiya: st.last_name, Telefon: st.phone ?? '', Guruh: group?.name ?? '',
      Kurs: course?.name ?? '', 'Qo‘shilgan sana': st.joined_on, 'Jami to‘lagan': jami, Qarz: qarz,
    };
  });

  return {
    months,
    sheets: {
      'O‘quvchilar': oquvchilar,
      'Oylik holat': oylik,
      'To‘lovlar': payments.map((p) => ({
        'O‘quvchi': s.has(p.student_id) ? nameOf(s.get(p.student_id)) : '',
        Oy: oy(p.month), Summa: Number(p.amount), Sana: p.paid_on, Izoh: p.note ?? '',
      })),
      Guruhlar: groups.map((x) => ({
        Guruh: x.name, Kurs: c.get(x.course_id)?.name ?? '',
        'O‘quvchilar soni': students.filter((st) => st.group_id === x.id).length,
      })),
      Kurslar: courses.map((x) => ({ Kurs: x.name, 'Oylik narx': Number(x.monthly_fee) })),
    },
  };
}

export default function Reports() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all(['students', 'groups', 'courses', 'payments'].map(fetchAll))
      .then(([students, groups, courses, payments]) =>
        setReport(hisobla({ students, groups, courses, payments })))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!report) return <div className="loader" />;

  const { sheets, months } = report;
  const sum = (rows, field) => rows.reduce((a, r) => a + r[field], 0);
  const download = (name, data) => toExcel(`ilmouz-${name}-${today()}`, data);

  return (
    <>
      <div className="head">
        <h1>Hisobotlar</h1>
        <button className="btn" onClick={() => download('toliq', sheets)}><LuDownload /> Barcha ma’lumotlarni yuklash</button>
      </div>
      <div className="stats">
        <div className="card stat">Jami tushum<b>{som(sum(sheets['To‘lovlar'], 'Summa'))}</b></div>
        <div className="card stat">Umumiy qarz<b>{som(sum(sheets['O‘quvchilar'], 'Qarz'))}</b></div>
        <div className="card stat">O‘quvchilar<b>{sheets['O‘quvchilar'].length}</b></div>
      </div>
      <div className="head">
        {Object.entries(sheets).map(([name, rows]) => (
          <button className="btn ghost" key={name} disabled={!rows.length}
            onClick={() => download(name, { [name]: rows })}><LuDownload /> {name}</button>
        ))}
      </div>
      <div className="card scroll">
        <table className="stack">
          <thead><tr><th>Oy</th><th>Hisoblangan</th><th>To‘langan</th><th>Qoldiq</th></tr></thead>
          <tbody>
            {months.map((m) => {
              const rows = sheets['Oylik holat'].filter((r) => r.Oy === oy(m));
              return (
                <tr key={m}>
                  <td data-label="Oy">{oy(m)}</td><td data-label="Hisoblangan">{som(sum(rows, 'Narx'))}</td>
                  <td data-label="To‘langan">{som(sum(rows, 'To‘langan'))}</td><td data-label="Qoldiq">{som(sum(rows, 'Qoldi'))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
