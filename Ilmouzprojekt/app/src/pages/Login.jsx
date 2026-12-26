import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import '../styles/login.css';

// Supabase xatolarini o‘zbekchaga o‘girish
export function xatoMatni(error) {
  const m = error?.message?.toLowerCase() ?? '';
  if (m.includes('invalid login')) return 'Email yoki parol noto‘g‘ri.';
  if (m.includes('not confirmed')) return 'Avval emailingizga kelgan havola orqali hisobni tasdiqlang.';
  if (m.includes('already registered')) return 'Bu email ro‘yxatdan o‘tgan. Tizimga kiring.';
  if (m.includes('rate limit')) return 'Juda ko‘p urinish. Birozdan keyin qayta urinib ko‘ring.';
  if (m.includes('fetch')) return 'Internet aloqasini tekshirib, qayta urinib ko‘ring.';
  return 'Amal bajarilmadi. Qayta urinib ko‘ring.';
}

export function Field({ label, type = 'text', ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="auth-field">
      <input
        id={id}
        type={isPassword && show ? 'text' : type}
        placeholder=" "
        required
        {...props}
      />
      <label htmlFor={id}>{label}</label>
      {isPassword && (
        <button type="button" className="auth-eye" onClick={() => setShow(!show)}>
          {show ? 'Yashirish' : 'Ko‘rsatish'}
        </button>
      )}
    </div>
  );
}

const HAFTA = [['Du', 82], ['Se', 90], ['Ch', 86], ['Pa', 94], ['Ju', 91], ['Sh', 97]];

export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="auth">
      <aside className="auth-side">
        <div className="auth-logo"><span>L</span>ILMO</div>
        <h2>Har bir dars, har bir talaba ko‘z oldingizda</h2>
        <div className="auth-chart" aria-hidden="true">
          {HAFTA.map(([kun, foiz], i) => (
            <div key={kun} style={{ '--h': `${foiz}%`, '--i': i }}>
              <i />
              <small>{kun}</small>
            </div>
          ))}
        </div>
        <p>Davomatni belgilang, guruhlarni kuzating va hisobotlarni bir joyda oling.</p>
      </aside>

      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-logo auth-logo-mobile"><span>L</span>ILMO</div>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) return setMsg({ type: 'error', text: xatoMatni(error) });
    navigate('/', { replace: true });
  }

  async function handleReset() {
    if (!email.trim()) return setMsg({ type: 'error', text: 'Avval emailingizni yozing.' });
    setSending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSending(false);
    setMsg(
      error
        ? { type: 'error', text: xatoMatni(error) }
        : { type: 'ok', text: 'Parolni tiklash havolasi emailingizga yuborildi.' }
    );
  }

  return (
    <AuthShell title="Xush kelibsiz" subtitle="Davom etish uchun hisobingizga kiring">
      <form onSubmit={handleLogin}>
        <Field label="Email" type="email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Parol" type="password" autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} />

        <button type="button" className="auth-link" onClick={handleReset} disabled={sending}>
          Parolni unutdingizmi?
        </button>

        {msg && <div className={`auth-msg ${msg.type}`} role="alert">{msg.text}</div>}

        <button className="auth-btn" disabled={loading}>
          {loading && <span className="auth-spin" />}
          {loading ? 'Kirilmoqda…' : 'Kirish'}
        </button>
      </form>
      <p className="auth-foot">Hisobingiz yo‘qmi? <Link to="/sign">Ro‘yxatdan o‘ting</Link></p>
    </AuthShell>
  );
}
