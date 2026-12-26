import { useState } from 'react';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';

export default function OAuth() {
  // Google/Apple orqali kirish rad etilsa, xato manzil satrida qaytadi
  const [error, setError] = useState(() =>
    /[?#&]error/.test(window.location.href) ? 'Bu hisob bilan kirib bo‘lmadi. Ro‘yxatdan o‘tish yopiq bo‘lishi mumkin.' : '');

  async function signIn(provider) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider, options: { redirectTo: `${window.location.origin}/login` },
    });
    if (error) setError(error.message);
  }

  return (
    <div className="oauth">
      <span>yoki</span>
      <button type="button" onClick={() => signIn('google')}><FcGoogle /> Google bilan davom etish</button>
      <button type="button" onClick={() => signIn('apple')}><FaApple /> Apple bilan davom etish</button>
      {error && <div className="auth-msg error" role="alert">{error}</div>}
    </div>
  );
}
