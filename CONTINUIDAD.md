# Continuidad · HIS UPeU · frontend

**Corte documental:** 28 de diciembre de 2026. **Estado general:** Candidato de entrega.

React, Vite, Tailwind y Auth0 para el portal clínico.

## Punto de partida

- **Carpeta principal.** `antigravity/m15-his-views-polish` en `bcde0f5`.
- **Base con el avance citado.** Usar la rama anterior con el harness local de `75645b7`. El backend de referencia está en `cfbc77a`.
- Las referencias Git son las observadas localmente al preparar esta entrega. Las pruebas corresponden al commit y al ambiente indicados en los informes.

## Estado por frente

| Estado | Frente | Trabajo realizado y evidencia |
| --- | --- | --- |
| Completado en QA | Navegación y vistas clínicas | Se corrigieron errores de ESLint, se añadieron tokens de diseño y carga diferida, y se revisaron 18 vistas. Laboratorio alinea 409/404 y estados terminales con `ba0cde7`. |
| Completado en QA | Bus de notificaciones | `eff0b41` extrae el bus y `bcde0f5` agrega pruebas Nivel 1. El dossier previo a estos dos commits registra seis pruebas y build aprobado en el corte correspondiente. |
| En validación | Revisión visual Misión 33 | Chrome headless renderizó 18/18 rutas sin errores de página ni desbordamiento a 1440 px. Laboratorio, Pacientes y Alta también pasaron a 360 px. El claim simulado dejó Médicos, Clínica y Auditoría en pantalla de privilegios. |

## Roadmap para retomar

1. **P0.** Corregir el claim de roles del harness Auth0 aislado y volver a inspeccionar Médicos, Clínica y Auditoría con rol efectivo y rol sin permisos.
2. **P0.** Recorrer Pacientes, Laboratorio y flujos clínicos desde el frontend con datos sintéticos y contratos del backend candidato.
3. **P1.** Aprobar estados de carga/error, móvil, teclado y privacidad. Repetir pruebas, lint y build en `bcde0f5` o el nuevo candidato identificado.

## Verificación y referencias

`node --test tests/*.test.mjs`, `npm run lint`, `npm run build`. Harness `npx vite --config vite.harness.config.js --port 5178`. Evidencia Misión 33 en `PROTOTIPOS_M31/his-visual-qa/` de la auditoría. Ver [HIS backend](../Clinica-Microservicio/CONTINUIDAD.md).

- [Dossier de entrega del 27 de diciembre](../../../AcostaDev-Auditoria/2026-12-23/ACOSTADEV_HANDOVER_2026-12-27/01_HIS_UPEU.md)
- [Fase V de Codex](../../codex-worktrees/RESULTADO_CODEX_FASE_V_DESARROLLO_FUNCIONAL_28D.md) · [Backlog con criterios de aceptación](../../codex-worktrees/CODEX_BACKLOG_VIVO.md) · [Índice de continuidad](../../CONTINUIDAD_PROYECTOS.md)

**Escala.** No iniciado = trabajo pendiente sin implementación registrada. En inicio = análisis, diseño o prototipo. En desarrollo = implementación parcial. Desarrollo avanzado = funciones principales implementadas con pruebas focalizadas. En validación / candidato de entrega = revisión identificada con evidencia y aceptación pendiente. Completado = alcance descrito con criterio de cierre aprobado. Bloqueado señala una dependencia concreta.
