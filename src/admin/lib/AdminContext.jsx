import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { loadStatus, touch, friendlyError } from './api';

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

export function AdminProvider({ session, onSignOut, children }) {
  const [toasts, setToasts] = useState([]);
  const [status, setStatus] = useState({ migrated: true, live: null, changedAt: null, dirty: false, loading: true });
  const [view, setViewState] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('cc-admin-view')) || { name: 'dashboard' };
    } catch {
      return { name: 'dashboard' };
    }
  });
  const [picker, setPicker] = useState(null);
  const toastId = useRef(0);

  const toast = useCallback((message, type = 'ok') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 7000 : 3500);
  }, []);

  const fail = useCallback((err) => toast(friendlyError(err), 'error'), [toast]);

  const refreshStatus = useCallback(async () => {
    try {
      const s = await loadStatus();
      setStatus({ ...s, loading: false });
    } catch {
      setStatus((p) => ({ ...p, loading: false }));
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  const markChanged = useCallback(async () => {
    try {
      await touch();
    } catch {
      /* ignore: saving the content itself already succeeded */
    }
    refreshStatus();
  }, [refreshStatus]);

  const go = useCallback((name, params = {}) => {
    const next = { name, ...params };
    setViewState(next);
    try {
      sessionStorage.setItem('cc-admin-view', JSON.stringify(next));
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0 });
  }, []);

  const openPicker = useCallback((onPick, opts = {}) => setPicker({ onPick, multiple: !!opts.multiple }), []);
  const closePicker = useCallback(() => setPicker(null), []);

  return (
    <Ctx.Provider
      value={{
        session,
        onSignOut,
        toast,
        fail,
        status,
        refreshStatus,
        markChanged,
        view,
        go,
        picker,
        openPicker,
        closePicker,
        toasts
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
