import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [loaded, setLoaded] = useState({ id: null, profile: null });
  const user = session?.user ?? null;

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
      .then(({ data, error }) => {
        if (error) console.error(error.message);
        if (alive) setLoaded({ id: user.id, profile: data });
      });
    return () => { alive = false; };
  }, [user?.id]);

  const loading = session === undefined || (!!user && loaded.id !== user.id);
  const profile = user && loaded.id === user.id ? loaded.profile : null;
  const logout = () => supabase.auth.signOut();

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
