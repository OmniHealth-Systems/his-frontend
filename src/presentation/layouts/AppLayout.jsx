import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { Toaster } from 'sonner';

export default function AppLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Cerrar menú móvil con tecla Escape
  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMobileOpen]);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Skip link WCAG 2.2 AA */}
      <a href="#main-content" className="his-skip-link">
        Saltar al contenido principal
      </a>

      {/* Sonner Toast Notification Host */}
      <Toaster
        richColors
        position="top-right"
        closeButton
        toastOptions={{
          className: 'font-sans text-sm rounded-xl shadow-lg border',
          duration: 4500,
        }}
      />

      {/* Sidebar Component */}
      <Sidebar
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          isMobileOpen={isMobileOpen}
          setIsMobileOpen={setIsMobileOpen}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
