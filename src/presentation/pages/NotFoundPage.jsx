import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Home, CalendarClock, Users, ArrowLeft, Stethoscope } from 'lucide-react';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="max-w-lg w-full text-center bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 text-sky-700 mb-5">
          <Building2 className="w-7 h-7" aria-hidden="true" />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-sky-700 mb-1">
          Error 404
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-3">
          Página no encontrada
        </h1>
        <p className="text-slate-600 text-sm mb-7 leading-relaxed">
          La ruta solicitada dentro del sistema hospitalario no existe, fue movida o requiere permisos adicionales.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-7">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Volver atrás
          </button>
          <Link
            to="/citas"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold transition-colors"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Ir a Citas
          </Link>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Accesos directos
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium">
            <Link
              to="/citas"
              className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 hover:underline"
            >
              <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
              Citas Médicas
            </Link>
            <Link
              to="/pacientes"
              className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 hover:underline"
            >
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Pacientes
            </Link>
            <Link
              to="/consultas"
              className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-900 hover:underline"
            >
              <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
              Consultas
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
