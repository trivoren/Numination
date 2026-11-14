# CAMBIOS.md — Emergencia Numination (14 de noviembre de 2026)

Estado: emergencia en curso. Chat sin Supabase, panel abierto, despliegue bloqueado.

## 0. Estado inicial del repositorio (Fase 0)

- Rama actual: `main`
- Cambios sin commitear: ninguno
- `git fetch origin --prune`: sin cambios remotos nuevos
- `git log --oneline -n 10 main` y `origin/main`: coinciden, HEAD en `196b1be`
- `git merge-base --is-ancestor c17ebd3 main`: 0 (SÍ está en main)
- `git merge-base --is-ancestor 0e6139f main`: 0 (SÍ está en main, es el commit en producción)
- `git log --oneline main..feat/mejora-integral`: `2205628` feat: mejora integral (SOLO en la rama, no en main)
- `git log --oneline feat/mejora-integral..main`: 10 commits de main que no están en feat/mejora-integral (fixes de rate-limiter, env.local.js, .next, etc.)
- Autor del último commit: Trivoren <tu-trivorensupport@gmail.com>

## 1. Estado inicial de Vercel (Fase 0)

- Cuenta: trivoren (equipo trivorensupport-7695s-projects)
- `npx vercel whoami`: timeout (no se pudo obtener)
- Proyecto vinculado localmente (.vercel/project.json): `numination` (projectId prj_HJfVp6Jzg0RzHiZMPCqVE9gHtJzP, orgId team_SnDSrpJr0LTyXzi0iezK8lyI)
- Proyecto de producción con dominios reales: `numination.chat` (NO vinculado localmente)
- Otros proyectos: numination, pasaelicfes, numinationadmin, vitalpulse, sobusa, etc.

Despliegues del proyecto vinculado (`numination`):
| Despliegue | URL | Estado | Entorno |
|---|---|---|---|
| ...rmvu2r1ii... | numination-rmvu2r1ii-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...7omoydr88... | numination-7omoydr88-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...gmv7p6846... | numination-gmv7p6846-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...fbr47n9fs... | numination-fbr47n9fs-trivorensupport-7695s-projects.vercel.app | Blocked | Production |
| ...238bzp8az... | numination-238bzp8az-trivorensupport-7695s-projects.vercel.app | Ready | Production |

## 2. Estado inicial de producción (Fase 0)

| URL | Código | Nota |
|-----|--------|------|
| https://numination.app/ | 308 | Redirige a https://www.numination.app/ (header Refresh) |
| https://www.numination.app/ | 200 | Sirve landing de Numination |
| https://numination.app/auth/login | 308 | Redirige a https://www.numination.app/auth/login |
| https://chat.numination.app/ | 200 | Sirve el chat directamente |
| https://numination.app/api/health | 308 | Redirige a https://www.numination.app/api/health |

Problema: `numination.app` (sin www) no sirve directamente, redirige a www. El usuario quiere que `numination.app` sea el dominio principal.

## 3. Causa raíz confirmada (pendiente de despliegue)

El repositorio local está vinculado al proyecto `numination` (equivocado), no a `numination.chat` (el que tiene los dominios numination.app, www.numination.app, chat.numination.app, etc.). Todos los despliegues del proyecto vinculado están Blocked.

## 4. Decisiones pendientes para el usuario

1. ¿Es `numination.chat` el proyecto correcto a usar para producción? (Sí/No)
2. Si sí: ¿vinculo el repositorio local a `numination.chat` con `npx vercel link`? Esto cambiará .vercel/project.json.
3. ¿Cuándo se eliminan los subdominios chat/coder/docs/status? Hasta confirmar, se redirigen con 308 a rutas de numination.app.
4. ¿Qué cuenta de prueba se usa para verificar el chat en producción?

## 5. Próximos pasos (bloqueados pendiente de confirmación)

- Vincular repositorio a `numination.chat`
- Inspeccionar despliegue Blocked de numination.chat
- Hacer rollback al despliegue Ready de numination.chat si aplica
- Corregir build (excluir .next, indexnow no bloquee)
- Corregir pruebas fallantes (ai-orchestrator, coder-files, rate-limiter)
- Redirecciones 308 de subdominios a rutas de numination.app
- Desplegar a producción
- Verificar rutas en producción
