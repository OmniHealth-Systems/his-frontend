# OmniHealth HIS — Frontend Web

Aplicación web frontend del **Sistema de Información Hospitalaria (HIS)** desarrollada para la organización **OmniHealth-Systems** (`his-frontend`).

## Stack tecnológico

- **UI & Build:** React 19, Vite 6 (SWC), Tailwind CSS 4.
- **Ruteo & Red:** React Router DOM 7, Axios.
- **Autenticación:** Auth0 (`@auth0/auth0-react`).
- **Notificaciones & Iconos:** Sonner, Lucide React, React Icons.

## Variables de entorno

Copia `.env.example` a `.env` y define los valores correspondientes a tu entorno (no subas `.env` a Git):

- Configuración de Auth0 y URL base de API Gateway (`his-backend`).

## Comandos principales

```bash
npm ci          # Instalar dependencias reproducibles
npm run dev     # Servidor de desarrollo local
npm run lint    # Análisis estático con ESLint
npm run build   # Compilación de producción
npm run preview # Vista previa local del build
```

## Arquitectura y backend relacionado

- Backend de microservicios: `OmniHealth-Systems/his-backend` (API Gateway, Config Server, Eureka y 16 microservicios de dominio en Java 21 / Spring Boot 3.4.6 / Spring Cloud 2024.0.1).
- Despliegue frontend configurado para Vercel (`vercel.json`).

> *Nota:* Este proyecto no certifica cumplimiento normativo sanitario en producción sin auditoría legal y de seguridad específica.
