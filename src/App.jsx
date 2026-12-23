import React, { Suspense, lazy } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { Auth0Provider } from '@auth0/auth0-react';
import AppLayout from './presentation/layouts/AppLayout';
import ProtectedRoute from './infrastructure/Config/ProtectedRoute';
import Auth0TokenBridge from './infrastructure/Config/Auth0TokenBridge';
import RouteSkeleton from './presentation/common/RouteSkeleton';

// Páginas críticas cargadas de inmediato
import Login from './presentation/pages/LoginPage';
import NotFoundPage from './presentation/pages/NotFoundPage';

// Carga diferida por módulo (code-splitting)
const CitasPage = lazy(() => import('./presentation/components/citas/CitasPage'));
const TurnoPage = lazy(() => import('./presentation/pages/TurnoPage'));
const ConsultasPage = lazy(() => import('./presentation/pages/ConsultasPage'));
const LaboratorioPage = lazy(() => import('./presentation/pages/LaboratorioPage'));
const PacientesPage = lazy(() => import('./presentation/pages/PacientesPage'));
const AñadirPacientesPage = lazy(() => import('./presentation/components/pacientes/AñadirPacientesPage'));
const FarmaciaPage = lazy(() => import('./presentation/pages/FarmaciaPage'));
const FacturacionPage = lazy(() => import('./presentation/pages/FacturacionPage'));
const MedicosPage = lazy(() => import('./presentation/pages/MedicosPage'));
const EspecialidadesPage = lazy(() => import('./presentation/components/medico/EspecialidadesPage'));
const ClinicasPage = lazy(() => import('./presentation/components/clinica/clinicaPage'));
const InformesPage = lazy(() => import('./presentation/components/informes/InformesPage'));
const HistorialPage = lazy(() => import('./presentation/pages/HistorialPage'));
const DocumentosPage = lazy(() => import('./presentation/pages/DocumentosPage'));
const POSFarmaciaPage = lazy(() => import('./presentation/pages/POSFarmaciaPage'));
const LogisticaPage = lazy(() => import('./presentation/pages/LogisticaPage'));
const SoportePage = lazy(() => import('./presentation/pages/SoportePage'));
const AuditoriaPage = lazy(() => import('./presentation/pages/AuditoriaPage'));

const auth0Domain = import.meta.env.VITE_AUTH0_DOMAIN || 'TU_DOMAIN_AQUI';
const auth0ClientId = import.meta.env.VITE_AUTH0_CLIENT_ID || 'TU_CLIENT_ID_AQUI';

const withLazy = (PageComponent) =>
  React.createElement(
    Suspense,
    { fallback: React.createElement(RouteSkeleton) },
    React.createElement(PageComponent),
  );

const App = () => {
  return (
    <Auth0Provider
      domain={auth0Domain}
      clientId={auth0ClientId}
      authorizationParams={{
        redirect_uri: window.location.origin,
      }}
    >
      <Auth0TokenBridge>
        <Routes>
          {/* Ruta Pública: Login */}
          <Route path="/login" element={<Login />} />

          {/* Rutas Protegidas bajo Layout Enterprise */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            {/* Redirección Raíz */}
            <Route path="/" element={<Navigate to="/citas" replace />} />
            <Route path="/home" element={<Navigate to="/citas" replace />} />
            <Route path="/dashboard" element={<Navigate to="/citas" replace />} />

            {/* Core Clínico */}
            <Route path="/citas" element={withLazy(CitasPage)} />
            <Route path="/appointments" element={<Navigate to="/citas" replace />} />
            <Route path="/turno" element={withLazy(TurnoPage)} />
            <Route path="/consultas" element={withLazy(ConsultasPage)} />
            <Route path="/consultations" element={<Navigate to="/consultas" replace />} />
            <Route path="/laboratorio" element={withLazy(LaboratorioPage)} />
            <Route path="/laboratory" element={<Navigate to="/laboratorio" replace />} />
            <Route path="/historial-clinico" element={withLazy(HistorialPage)} />
            <Route path="/historial" element={<Navigate to="/historial-clinico" replace />} />
            <Route path="/medical-records" element={<Navigate to="/historial-clinico" replace />} />
            <Route path="/documentos" element={withLazy(DocumentosPage)} />

            {/* Gestión de Pacientes */}
            <Route path="/pacientes" element={withLazy(PacientesPage)} />
            <Route path="/patients" element={<Navigate to="/pacientes" replace />} />
            <Route path="/listadopacientes" element={<Navigate to="/pacientes" replace />} />
            <Route path="/anadirpacientes" element={withLazy(AñadirPacientesPage)} />
            <Route path="/patients/new" element={<Navigate to="/anadirpacientes" replace />} />

            {/* Farmacia, POS & Suministros */}
            <Route path="/farmacia" element={withLazy(FarmaciaPage)} />
            <Route path="/pharmacy" element={<Navigate to="/farmacia" replace />} />
            <Route path="/farmacia/pos" element={withLazy(POSFarmaciaPage)} />
            <Route path="/pharmacy/pos" element={<Navigate to="/farmacia/pos" replace />} />
            <Route path="/pos" element={<Navigate to="/farmacia/pos" replace />} />
            <Route path="/logistica" element={withLazy(LogisticaPage)} />
            <Route path="/insumos" element={<Navigate to="/logistica" replace />} />

            {/* Mesa de Ayuda & Soporte TI */}
            <Route path="/soporte" element={withLazy(SoportePage)} />
            <Route path="/support" element={<Navigate to="/soporte" replace />} />
            <Route path="/helpdesk" element={<Navigate to="/soporte" replace />} />

            {/* Finanzas & Facturación */}
            <Route path="/facturacion" element={withLazy(FacturacionPage)} />
            <Route path="/billing" element={<Navigate to="/facturacion" replace />} />

            {/* Informes Médicos */}
            <Route path="/informes" element={withLazy(InformesPage)} />
            <Route path="/reports" element={<Navigate to="/informes" replace />} />

            {/* Directorio Médico y Especialidades (Requiere Rol Admin / Superadmin) */}
            <Route
              path="/medicos"
              element={
                <ProtectedRoute requiredRole="admin">
                  {withLazy(MedicosPage)}
                </ProtectedRoute>
              }
            />
            <Route path="/doctors" element={<Navigate to="/medicos" replace />} />
            <Route path="/listademedicos" element={<Navigate to="/medicos" replace />} />
            <Route path="/especialidades" element={withLazy(EspecialidadesPage)} />
            <Route path="/specialties" element={<Navigate to="/especialidades" replace />} />

            {/* Sedes Clínicas (Solo Superadmin) */}
            <Route
              path="/clinica"
              element={
                <ProtectedRoute requiredRole="superadmin">
                  {withLazy(ClinicasPage)}
                </ProtectedRoute>
              }
            />
            <Route path="/clinics" element={<Navigate to="/clinica" replace />} />
            <Route path="/sedes" element={<Navigate to="/clinica" replace />} />
            <Route path="/añadirsede" element={<Navigate to="/clinica" replace />} />

            {/* Auditoría & Seguridad Criptográfica (Solo Superadmin) */}
            <Route
              path="/auditoria"
              element={
                <ProtectedRoute requiredRole="superadmin">
                  {withLazy(AuditoriaPage)}
                </ProtectedRoute>
              }
            />
            <Route path="/audit" element={<Navigate to="/auditoria" replace />} />
            <Route path="/logs" element={<Navigate to="/auditoria" replace />} />
          </Route>

          {/* Error 404 Global */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Auth0TokenBridge>
    </Auth0Provider>
  );
};

export default App;
