# AGENTS.md

Instrucciones únicas para agentes de código (Claude Code incluido) en `oikonomia-ui` (Angular 22 + PrimeNG 22 + Tailwind 4, Vitest).
Aquí solo va lo propio del proyecto.

> No crear `CLAUDE.md` ni `CLAUDE.local.md` en el repo. Este archivo es la única fuente. Si existen, Claude Code deja de leer este archivo.

## Comandos

| Tarea                                                    | Comando                                                            |
| -------------------------------------------------------- | ------------------------------------------------------------------ |
| Servidor de desarrollo (proxy `/api` → `localhost:8081`) | `npm start`                                                        |
| Build                                                    | `npm run build`                                                    |
| Tests (una pasada, como CI)                              | `npm run test:ci`                                                  |
| Un solo archivo de test                                  | `npx ng test --watch=false --include=src/app/ruta/archivo.spec.ts` |
| Lint / autofix                                           | `npm run lint` / `npm run lint:fix`                                |
| Formato / verificar                                      | `npm run format` / `npm run format:check`                          |

CI ejecuta `format:check`, `lint`, `test:ci` y `build`; deben pasar antes del PR.
Pre-commit (husky): lint-staged aplica `eslint --fix` y prettier; commit-msg valida Conventional Commits.

`npm start` usa la configuración `local` (por defecto de `serve` en `angular.json`), que reemplaza `environment.ts` por `src/environments/environment.local.ts`.
Ese archivo no está versionado, lleva la licencia de PrimeUI y su lectura está denegada. Si falta, pedírselo al usuario: no crearlo ni inventar la licencia.
`npm run build` y los tests usan los `environment*.ts` versionados y no lo necesitan.

## Alias de rutas

Definidos en `tsconfig.json` → `compilerOptions.paths`. Usarlos en lugar de rutas relativas largas:
`@core/*`, `@shared/*`, `@environments/*`, `@auth/*`, `@budgets/*`, `@categories/*`, `@transactions/*` (→ `src/app/features/<feature>/*`).
Un feature nuevo agrega su alias ahí y en `importOrder` de `.prettierrc`; si no, sus imports se ordenan como de terceros.

## Arquitectura y reglas ya decididas

- Capas por feature: `pages/` (componente de página), `ui/` (presentacionales), `data-access/` (api service + facade), `models/`, `utils/`.
- Los formularios (`login-form`, `signup-form`, …) son presentacionales: no inyectan servicios HTTP. La página recibe el submit y llama al facade; el facade llama al api service.
- Las acciones de Signal Forms requieren `Promise`: los facades envuelven los Observables con `firstValueFrom`.
- `authInterceptor` (`src/app/core/auth/auth.interceptor.ts`) es el único interceptor. No agregar otros; extenderlo.
- Formas de objeto con `interface`, no `type` (ESLint, `consistent-type-definitions`).
- Selectores con prefijo `app` (ESLint).

## Contrato con la API

- Compatible con la API desde la v1.2.0. Si un cambio requiere otra versión, indicarlo en el PR.
- El access token vive solo en memoria (signal en `AuthSessionService`). Nunca en `localStorage` ni `sessionStorage`.
- Las peticiones de auth usan `withCredentials: true` (refresh token en cookie).

## Flujo de git

Todo con la CLI de GitHub (`gh`). Issues y PRs siguen las plantillas de `.github/`.

1. Todo cambio parte de un issue. Créalo con `gh issue create --project Oikonomia --label <etiqueta>`, con un cuerpo que use los campos del formulario que aplique de `.github/ISSUE_TEMPLATE/` como encabezados `### <label>` (igual que un issue creado desde la web), y verifica que quede en la columna `Backlog`; si no, muévelo.
2. Rama desde `main` para ese issue, nombrada `<tipo>/<n°issue>-<slug>` con el tipo de Conventional Commits (p. ej. `docs/55-mejorar-agents`, `feat/60-pantalla-presupuesto`).
3. PR hacia `main` (no admite commits directos) usando la plantilla de `.github/pull_request_template.md` y las etiquetas del issue: `gh pr create --label <etiqueta>`.
4. Se integra con squash: el título del PR se convierte en el commit de `main`, así que va en Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `ci:`, `chore:`...).

Etiquetas (usa solo las existentes, `gh label list`):

- Una de tipo: `enhancement` (feature), `bug`, `documentation`, `security` o `dependencies`.
- Extras si aplican: `ui`, `ux`, `accessibility`, `api` (depende de un cambio en la API).
- Las de triage (`duplicate`, `invalid`, `wontfix`, `question`...) no se ponen al crear.

## Mantenimiento

La skill `angular-developer` está versionada en `.claude/skills/` y `skills-lock.json` registra la versión.
Revisarla al subir de versión de Angular: `npx skills check` y `npx skills update angular-developer`. La copia que `update` deja en `.agents/` ya se ignora.

## Specs

El comportamiento vive en la API (y en sus specs); aquí la spec es la excepción, no la regla.

- **Llevan spec** solo las features grandes de UI con decisiones de diseño que deben conservarse: manejo de sesión, pantallas con varios estados (carga, vacío, error, parcial), flujos de varios pasos.
- **No llevan spec** pantallas CRUD simples, ajustes visuales, fixes ni cambios que solo consumen un endpoint nuevo.
- La spec va en `docs/specs/<feature>.md` con la plantilla `docs/specs/_plantilla.md`, se enlaza desde el issue y se escribe antes de implementar.
- Si el código contradice la spec, se corrige el código o se actualiza la spec en el mismo PR; nunca quedan desalineados.
