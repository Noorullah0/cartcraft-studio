import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import AdminLogin from './AdminLogin';
import AdminShell from './AdminShell';

export default function AdminApp() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setCheckingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setCheckingAuth(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  };

  if (checkingAuth) {
    return (
      <div style={{ padding: '48px', textAlign: 'center' }}>
        Loading Admin...
      </div>
    );
  }

  if (!session) {
    return <AdminLogin onLoggedIn={(nextSession) => setSession(nextSession)} />;
  }

  return <AdminShell session={session} onSignOut={handleSignOut} />;
}
