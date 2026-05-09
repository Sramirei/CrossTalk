import { useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import { logger } from '../../utils/logger.js';

export default function LoginScreen() {
  const [email, setEmail]       = useState('usuario-a@test.com');
  const [password, setPassword] = useState('');
  const [mode, setMode]         = useState('signin');
  const [busy, setBusy]         = useState(false);
  const [err, setErr]           = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: email.split('@')[0] } },
        });
        if (error) throw error;
      }
    } catch (e2) {
      logger.error('auth', e2);
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-bg">
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-bg-grid" />
      </div>

      <div className="auth-content">
        <div className="auth-brand">
          <div className="auth-brand-mark">CT</div>
          <h1 className="auth-title">CrossTalk</h1>
          <p className="auth-subtitle">Mensajería de nueva generación</p>
        </div>

        <form onSubmit={submit} className="auth-form">
          <div className="auth-field-group">
            <label className="auth-label">Email</label>
            <input
              className="auth-input"
              type="email"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth-field-group">
            <label className="auth-label">Contraseña</label>
            <input
              className="auth-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="current-password"
            />
          </div>

          {err && <p className="auth-error">{err}</p>}

          <button
            type="submit"
            className="auth-btn-primary"
            disabled={busy}
          >
            {busy
              ? <span className="auth-spinner">⟳</span>
              : mode === 'signin' ? 'Entrar' : 'Crear cuenta'}
          </button>

          <button
            type="button"
            className="auth-btn-ghost"
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setErr(''); }}
          >
            {mode === 'signin'
              ? '¿Sin cuenta? Regístrate gratis'
              : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}
