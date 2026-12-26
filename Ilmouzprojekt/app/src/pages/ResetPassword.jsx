import { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { AuthShell, Field, xatoMatni } from './Login';
import { useAuth } from '../context/AuthContext';

export default function ResetPassword() {
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    setMsg(error ? { type: 'error', text: xatoMatni(error) } : { type: 'ok', text: 'Parol yangilandi.' });
  }

  return (
    <AuthShell title="Yangi parol" subtitle={user ? 'Kamida 8 ta belgi' : 'Emaildagi havola orqali kiring'}>
      <form onSubmit={save}>
        <Field label="Yangi parol" type="password" minLength={8} value={password}
          onChange={(e) => setPassword(e.target.value)} />
        {msg && <div className={`auth-msg ${msg.type}`} role="alert">{msg.text}</div>}
        <button className="auth-btn" disabled={!user || busy}>Parolni saqlash</button>
      </form>
      <p className="auth-foot"><Link to="/">Bosh sahifaga o‘tish</Link></p>
    </AuthShell>
  );
}
