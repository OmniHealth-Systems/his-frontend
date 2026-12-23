import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import {
  Menu,
  Building,
  LogOut,
  User,
  Shield,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const ROUTE_META = {
  '/citas': { section: 'Core Clínico', title: 'Citas Médicas' },
  '/turno': { section: 'Core Clínico', title: 'Gestión de Turnos' },
  '/consultas': { section: 'Core Clínico', title: 'Consultas Clínicas' },
  '/historial-clinico': { section: 'Core Clínico', title: 'Expediente Clínico (EHR)' },
  '/documentos': { section: 'Core Clínico', title: 'Gestor Documental' },
  '/laboratorio': { section: 'Core Clínico', title: 'Laboratorio Clínico' },
  '/pacientes': { section: 'Pacientes', title: 'Directorio de Pacientes' },
  '/anadirpacientes': { section: 'Pacientes', title: 'Registrar Paciente' },
  '/farmacia': { section: 'Farmacia', title: 'Farmacia y Stock' },
  '/farmacia/pos': { section: 'Farmacia', title: 'POS y Despacho' },
  '/logistica': { section: 'Farmacia', title: 'Logística e Insumos' },
  '/soporte': { section: 'Soporte', title: 'Mesa de Ayuda TI' },
  '/auditoria': { section: 'Seguridad', title: 'Auditoría y Trazabilidad' },
  '/facturacion': { section: 'Finanzas', title: 'Facturación y Pagos' },
  '/medicos': { section: 'Administración', title: 'Directorio Médico' },
  '/especialidades': { section: 'Administración', title: 'Especialidades' },
  '/clinica': { section: 'Administración', title: 'Sedes Clínicas' },
  '/informes': { section: 'Administración', title: 'Informes Médicos' },
};

export default function Navbar({ isMobileOpen, setIsMobileOpen }) {
  const { user, isAuthenticated, logout, loginWithRedirect } = useAuth0();
  const { pathname } = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const rawRoles = user?.['https://omnihis.clinic/roles'] || user?.roles || [];
  const roles = Array.isArray(rawRoles) ? rawRoles : [rawRoles].filter(Boolean);
  const primaryRole = roles[0] || 'Personal de Salud';
  const currentMeta = ROUTE_META[pathname] || { section: 'OmniHIS', title: 'Panel Hospitalario' };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    logout({ logoutParams: { returnTo: window.location.origin } });
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-20 flex items-center justify-between gap-4 px-4 sm:px-6">
      {/* Left section: Mobile menu & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setIsMobileOpen(true)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Abrir menú de navegación"
          aria-expanded={isMobileOpen}
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
        </button>

        <nav aria-label="Ruta actual" className="flex items-center gap-1.5 text-sm min-w-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-500 font-medium whitespace-nowrap">
            <Building className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
            {currentMeta.section}
          </span>
          <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-slate-900 truncate">
            {currentMeta.title}
          </span>
        </nav>
      </div>

      {/* Right section: User Profile */}
      <div className="flex items-center gap-3 shrink-0">
        {isAuthenticated ? (
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((open) => !open)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              aria-label="Menú de usuario"
              className="flex items-center gap-2.5 p-1.5 pl-2 pr-3 rounded-full hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors text-left"
            >
              {user?.picture ? (
                <img
                  src={user.picture}
                  alt=""
                  className="w-8 h-8 rounded-full ring-2 ring-sky-600/20 object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-sky-700 text-white flex items-center justify-center font-bold text-xs">
                  {user?.name ? user.name.substring(0, 2).toUpperCase() : 'DR'}
                </div>
              )}

              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold text-slate-900 leading-tight max-w-[140px] truncate">
                  {user?.name || user?.nickname || user?.email?.split('@')[0]}
                </span>
                <span className="text-[10px] font-semibold text-sky-700 uppercase tracking-wide">
                  {primaryRole}
                </span>
              </div>

              <ChevronDown className="w-4 h-4 text-slate-500 hidden sm:block" aria-hidden="true" />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-lg border border-slate-200 py-2 z-50"
              >
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {user?.name || 'Usuario OmniHIS'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                  <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                    <Shield className="w-3 h-3 text-sky-700" aria-hidden="true" />
                    <span>Rol: {primaryRole}</span>
                  </div>
                </div>

                <div className="p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => loginWithRedirect()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors"
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            Iniciar Sesión
          </button>
        )}
      </div>
    </header>
  );
}
