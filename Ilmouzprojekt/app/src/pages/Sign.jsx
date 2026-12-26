import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { AuthShell, Field, xatoMatni } from './Login';
import '../styles/sign.css';

const DARAJA = ['Juda qisqa', 'Zaif', 'O‘rtacha', 'Yaxshi', 'Kuchli'];

function kuch(p) {
  if (p.length < 8) return 0;
  return 1 + [/[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)]
    .filter(Boolean).length;
}

export default function Sign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const score = kuch(form.password);

  const bind = (key) => ({
    value: form[key],
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  async function handleSign(e) {
    e.preventDefault();
    setMsg(null);
    const fail = (text) => setMsg({ type: 'error', text });
    if (!form.name.trim()) return fail('Ism va familiyangizni yozing.');
    if (form.password.length < 8) return fail('Parol kamida 8 ta belgidan iborat bo‘lsin.');
    if (form.password !== form.confirm) return fail('Parollar bir xil emas.');

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: { full_name: form.name.trim() },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    setLoading(false);
    if (error) return fail(xatoMatni(error));
    if (data.session) return navigate('/', { replace: true });
    setMsg({ type: 'ok', text: 'Emailingizni tekshiring va tasdiqlash havolasini bosing.' });
  }

  return (
    <AuthShell title="Hisob yaratish" subtitle="ILMO’da ishlashni boshlang">
      <form onSubmit={handleSign}>
        <Field label="Ism va familiya" autoComplete="name" {...bind('name')} />
        <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
        <Field label="Parol" type="password" autoComplete="new-password" {...bind('password')} />

        {form.password && (
          <div className="sign-meter" data-score={score}>
            <div>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= score ? 'on' : ''} />)}</div>
            <span>{DARAJA[score]}</span>
          </div>
        )}

        <Field label="Parolni takrorlang" type="password" autoComplete="new-password" {...bind('confirm')} />

        {msg && <div className={`auth-msg ${msg.type}`} role="alert">{msg.text}</div>}

        <button className="auth-btn" disabled={loading}>
          {loading && <span className="auth-spin" />}
          {loading ? 'Yaratilmoqda…' : 'Ro‘yxatdan o‘tish'}
        </button>
      </form>
      <p className="auth-foot">Hisobingiz bormi? <Link to="/login">Tizimga kiring</Link></p>
    </AuthShell>
  );
}
