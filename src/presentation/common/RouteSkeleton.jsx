import React from 'react';

export default function RouteSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Cargando módulo clínico"
      className="space-y-6"
    >
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="his-skeleton h-7 w-56" />
          <div className="his-skeleton h-4 w-80 max-w-full" />
        </div>
        <div className="his-skeleton h-10 w-36 rounded-xl" />
      </div>

      {/* Resumen KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
          >
            <div className="his-skeleton h-4 w-24" />
            <div className="his-skeleton h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Panel principal / tabla */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="his-skeleton h-10 w-72 max-w-full rounded-xl" />
          <div className="his-skeleton h-10 w-28 rounded-xl" />
        </div>
        <div className="space-y-3 pt-2">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="his-skeleton h-12 w-full rounded-xl" />
          ))}
        </div>
      </div>

      <span className="sr-only">Cargando contenido, por favor espere.</span>
    </div>
  );
}
