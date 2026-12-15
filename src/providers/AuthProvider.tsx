import type { Session } from '@supabase/supabase-js';
import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

export type Profile = {
  id: string;
  fullName: string;
  email: string;
  role: 'attendee' | 'staff' | 'admin' | 'sponsor';
  companyId: string | null;
  companyName: string | null;
};

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  savedIds: string[];
  register: (fullName: string, email: string, password: string) => Promise<string | null>;
  registerSponsor: (fullName: string, email: string, password: string, companyId: string) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string, audience: 'attendee' | 'sponsor') => Promise<string | null>;
  resetPassword: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  toggleSaved: (sessionId: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [account, setAccount] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (currentSession: Session | null) => {
    if (!currentSession) {
      setAccount(null);
      setSavedIds([]);
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, role, company_id, sponsor_companies(name)')
      .eq('id', currentSession.user.id)
      .maybeSingle();

    const companyRelation = profile?.sponsor_companies as
      | { name?: string }
      | { name?: string }[]
      | null
      | undefined;
    const companyName = Array.isArray(companyRelation)
      ? companyRelation[0]?.name
      : companyRelation?.name;

    setAccount({
      id: currentSession.user.id,
      fullName: profile?.full_name ?? currentSession.user.user_metadata.full_name ?? '',
      email: currentSession.user.email ?? '',
      role: profile?.role ?? 'attendee',
      companyId: profile?.company_id ?? null,
      companyName: companyName ?? null,
    });

    const { data: saved } = await supabase
      .from('saved_agenda_sessions')
      .select('session_id')
      .eq('user_id', currentSession.user.id);
    setSavedIds(saved?.map((item) => item.session_id) ?? []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      loadProfile(data.session).finally(() => setLoading(false));
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      loadProfile(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    profile: account,
    loading,
    savedIds,
    register: async (fullName, email, password) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return error.message;

      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
        });
      }
      return null;
    },
    registerSponsor: async (fullName, email, password, companyId) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            signup_type: 'sponsor',
            sponsor_company_id: companyId,
          },
        },
      });
      if (error) return { error: error.message, needsEmailConfirmation: false };
      return { error: null, needsEmailConfirmation: !data.session };
    },
    signIn: async (email, password, audience) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return error.message;

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileError) {
        await supabase.auth.signOut();
        return profileError.message;
      }

      if (audience === 'sponsor' && profile?.role !== 'sponsor') {
        await supabase.auth.signOut();
        return 'Esta cuenta no está registrada como patrocinador. Usa el acceso para asistentes.';
      }

      if (audience === 'attendee' && profile?.role === 'sponsor') {
        await supabase.auth.signOut();
        return 'Esta cuenta pertenece a un patrocinador. Usa el acceso para patrocinadores.';
      }

      return null;
    },
    resetPassword: async (email) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      return error?.message ?? null;
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
    toggleSaved: async (sessionId) => {
      if (!session) return;
      const saved = savedIds.includes(sessionId);
      if (saved) {
        await supabase.from('saved_agenda_sessions').delete().match({
          user_id: session.user.id,
          session_id: sessionId,
        });
        setSavedIds((current) => current.filter((id) => id !== sessionId));
      } else {
        await supabase.from('saved_agenda_sessions').insert({
          user_id: session.user.id,
          session_id: sessionId,
        });
        setSavedIds((current) => [...current, sessionId]);
      }
    },
  }), [account, savedIds, session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return context;
}
