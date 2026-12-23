import React from 'react';
import { ShieldCheck, Activity, CalendarClock, ClipboardList } from 'lucide-react';
import Form from '@/presentation/components/login/form';

const HIGHLIGHTS = [
  {
    icon: CalendarClock,
    title: 'Agenda y turnos centralizados',
    text: 'Programación clínica y seguimiento en tiempo real por especialidad.',
  },
  {
    icon: ClipboardList,
    title: 'Expediente e historial integrado',
    text: 'Acceso controlado por rol a consultas, laboratorio y documentos.',
  },
  {
    icon: ShieldCheck,
    title: 'Autenticación institucional',
    text: 'Inicio de sesión protegido mediante Auth0 Identity Platform.',
  },
];

export default function Login() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Panel institucional izquierdo */}
        <section className="lg:col-span-6 bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="font-extrabold text-lg leading-tight tracking-tight">
                OmniHIS <span className="text-sky-400 font-bold">Clinical</span>
              </p>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Sistema de Gestión Hospitalaria
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug">
              Operación clínica clara, segura y trazable.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Plataforma unificada para gestión de citas, pacientes, consultas, farmacia, facturación y auditoría hospitalaria.
            </p>
          </div>

          <ul className="space-y-4">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-sky-400" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Panel de acceso derecho */}
        <section className="lg:col-span-6 p-8 sm:p-10 flex items-center justify-center">
          <Form />
        </section>
      </div>
    </main>
  );
}
