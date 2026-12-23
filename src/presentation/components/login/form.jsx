import React, { useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, LogOut, Loader2, Lock } from 'lucide-react';

export default function Form() {
  const { loginWithRedirect, isAuthenticated, isLoading, logout, user } = useAuth0();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setSubmitting(true);
    try {
      await loginWithRedirect();
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-2 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          Acceso protegido con Auth0
        </div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {isAuthenticated ? 'Sesión activa' : 'Iniciar sesión'}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {isAuthenticated
            ? 'Tu identidad institucional está verificada. Continúa al panel clínico.'
            : 'Ingresa con tu cuenta institucional autorizada para acceder al sistema hospitalario.'}
        </p>
      </div>

      {isLoading ? (
        <div role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-sky-700" aria-hidden="true" />
          Verificando estado de sesión...
        </div>
      ) : isAuthenticated ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-medium text-slate-500">Cuenta conectada</p>
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user?.name || user?.email || 'Usuario autorizado'}
            </p>
            {user?.email && (
              <p className="text-xs text-slate-600 truncate">{user.email}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('/citas')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
          >
            Ir al Panel Clínico
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            disabled={submitting}
            onClick={handleLogin}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-70 text-white text-sm font-semibold transition-colors"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Redirigiendo a Auth0...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" aria-hidden="true" />
                Continuar con Auth0
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 text-center leading-relaxed">
            No se almacenan contraseñas en este navegador. Si necesitas acceso o recuperación, contacta a Mesa de Ayuda TI.
          </p>
        </div>
      )}
    </div>
  );
}
