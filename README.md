# Oikonomía UI

[![CI](https://github.com/JSamuelAP/oikonomia-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/JSamuelAP/oikonomia-ui/actions/workflows/ci.yml)
[![CodeQL](https://github.com/JSamuelAP/oikonomia-ui/actions/workflows/codeql.yml/badge.svg)](https://github.com/JSamuelAP/oikonomia-ui/actions/workflows/codeql.yml)
[![Release](https://img.shields.io/github/v/release/JSamuelAP/oikonomia-ui)](https://github.com/JSamuelAP/oikonomia-ui/releases/latest)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-blue)](LICENSE)

Oikonomía es la app con la que llevo el control de mis ingresos, gastos y presupuestos mensuales. Este repositorio es
su cliente web: una SPA con Angular, PrimeNG y Tailwind, organizada por features. La construí para resolver un problema
propio y como proyecto de portafolio: si llegaste aquí para conocer mi trabajo, en cada sección explico qué decidí y por
qué.

![Captura de pantalla de la página de transacciones](docs/images/transactions-page.png)

![Captura de pantalla de la página de estadísticas](docs/images/statistics-page.png)

## Contenido

- [Sobre el proyecto](#sobre-el-proyecto)
- [Stack](#stack)
- [Arquitectura](#arquitectura)
- [Estructura del código](#estructura-del-código)
- [Seguridad](#seguridad)
- [Pruebas](#pruebas)
- [Calidad y CI/CD](#calidad-y-cicd)
- [Desarrollo con agentes](#desarrollo-con-agentes)
- [Primeros pasos](#primeros-pasos)
- [Roadmap](#roadmap)
- [API](#api)
- [Retos técnicos y lecciones aprendidas](#retos-técnicos-y-lecciones-aprendidas)
- [Contacto](#contacto)
- [Licencia](#licencia)

## Sobre el proyecto

Saber cuánto ganas y cuánto gastas es importante. Yo llevaba el seguimiento de mis gastos e ingresos en un Excel con
una tabla y gráficos. Al principio era suficiente, pero empezaron a surgir detalles que me incomodaban:

- **No era responsivo:** solo me resultaba cómodo usarlo en mi computadora.
- **Bugs:** agregar categorías nuevas producía el típico error de desbordamiento. Constantemente tenía que hacer ajustes
  para soportar un rango mayor de celdas.
- **La tabla crecía:** no podía filtrar las transacciones por mes porque rompía las gráficas y los cálculos.
- **La más importante:** venció la licencia que me proporcionaba mi universidad, y no quería rehacer la plantilla en
  otra alternativa.

La mayoría de los problemas sencillos se resuelven con una hoja de cálculo (si sabes hacerlo bien), pero esta vez me di
cuenta de que tenía un problema real. Era mío, pero también me servía para tener un proyecto útil en mi portafolio y
poner en práctica mis habilidades como ingeniero de software.

Ahora me concentro en tener listo un MVP en lugar de buscar el proyecto perfecto. Mi idea es usar sus funcionalidades
básicas, darme cuenta de qué le falta y qué sería útil, y proponer cambios absurdos (ventajas de ser mi propio usuario).
Lo que tengo pensado está en el [Roadmap](#roadmap).

### Funcionalidades

- Registro de usuarios, inicio y cierre de sesión.
- Gestión de categorías de ingresos y gastos.
- Gestión de transacciones por mes y balance mensual.
- Gestión de presupuestos mensuales por categoría y su balance.
- Estadísticas del mes: presupuesto vs. real por categoría, gasto por categoría y gasto acumulado frente al presupuesto.

## Stack

| Capa                    | Tecnología                                        | Por qué la elegí                                                                                              |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Framework y formularios | Angular 22, Signal Forms                          | Angular es mi framework frontend favorito: es muy completo. Con Signal Forms los formularios usan signals.    |
| UI                      | PrimeNG 22, Tailwind CSS 4, `tailwindcss-primeui` | Los componentes de PrimeNG me facilitan mucho construir interfaces, y Tailwind los ajusta sin pelear con CSS. |
| Gráficos                | Chart.js                                          | Directo, con un componente propio: `p-chart` está deprecado y un envoltorio no vale otra dependencia.         |
| Pruebas                 | Vitest, jsdom                                     | Es el runner que trae Angular por defecto y corre sin navegador.                                              |
| Calidad de código       | ESLint, Prettier, husky, lint-staged, commitlint  | Me ayudan a mantener el código formateado, a detectar posibles bugs y a escribir buenos commits.              |
| DevOps                  | GitHub Actions, Dependabot, Docker, nginx         | CI en cada PR, dependencias al día y una imagen lista para el día que despliegue.                             |

## Arquitectura

A grandes rasgos, sigo la arquitectura cliente-servidor: esta aplicación web y una [API REST](#api).

Organizo el código por features, y las dependencias siguen un solo sentido:

```mermaid
flowchart LR
    features["features/*<br/>páginas, componentes y servicios"]
    shared["shared<br/>dominio y UI compartidos"]
    layouts["layouts<br/>auth-layout y main-layout"]
    core["core<br/>auth, sesión, guards y tema"]

    features --> shared --> core
    features --> core
    layouts --> core
```

`core` nunca importa de `features`.

Aquí no quise complicármela con arquitectura hexagonal, como en la API. Dudo mucho que llegue el momento de cambiar de
dependencias, y Angular ya me da inyección de dependencias para aislar lo que haga falta.

Dentro de cada feature separo las responsabilidades en capas. Los componentes de `ui/` son presentacionales: reciben
datos y emiten eventos, sin inyectar servicios HTTP. La página recibe el submit y llama al facade:

```mermaid
flowchart LR
    pages["pages/<br/>componente de página"]
    ui["ui/<br/>presentacionales"]
    facade["data-access/<br/>facade"]
    api["data-access/<br/>api service"]
    http[HttpClient]
    interceptor[authInterceptor]

    pages --> ui
    pages --> facade --> api --> http --> interceptor
```

### Despliegue

El navegador solo habla con un origen: nginx sirve la SPA y reenvía `/api/` a la API. Con el mismo origen no hace falta
CORS y la cookie `SameSite=Strict` del refresh token funciona. En desarrollo, `ng serve` hace lo mismo con
`proxy.conf.json`.

```mermaid
flowchart LR
    browser[Navegador]
    nginx["nginx<br/>sirve la SPA y reenvía /api/"]
    api[API REST]
    db[(PostgreSQL)]

    browser --> nginx --> api --> db
```

### Sesión y refresh del token

El access token solo vive en memoria, así que se pierde al recargar la página. Por eso, al iniciar la app refresco el
token antes de que el router evalúe los guards. Y como la API rota el refresh token en cada uso y revoca todas las
sesiones si detecta que alguien reutiliza uno, nunca hago dos renovaciones a la vez:

```mermaid
sequenceDiagram
    participant App as App (inicializador)
    participant R as Router y guards
    participant I as authInterceptor
    participant T as TokenRefreshService
    participant A as API

    App->>T: refreshAccessToken()
    T->>A: POST /auth/refresh (cookie)
    A-->>T: Access token nuevo
    T-->>App: Sesión restaurada
    App->>R: Evalúa los guards
    Note over I,A: Más tarde, el access token expira
    I->>A: GET /transactions (petición 1)
    I->>A: GET /monthly-budgets/balance (petición 2)
    A-->>I: 401 (petición 1)
    I->>T: refreshAccessToken()
    T->>A: POST /auth/refresh (única petición en vuelo)
    A-->>I: 401 (petición 2)
    I->>T: refreshAccessToken()
    T-->>I: Comparte la renovación en curso
    A-->>T: Access token nuevo
    T-->>I: Mismo token para ambas
    I->>A: Reintenta la petición 1 (una sola vez)
    I->>A: Reintenta la petición 2 (una sola vez)
```

## Estructura del código

```text
.
├── .github/
│   ├── actions/configure-environment/        Genera environment.ts en CI
│   ├── ISSUE_TEMPLATE/                       Formularios de issues
│   ├── workflows/
│   │   ├── ci.yml                            Pipeline de CI
│   │   └── codeql.yml                        Análisis de seguridad
│   ├── dependabot.yml                        Actualizaciones de dependencias
│   └── pull_request_template.md              Plantilla de PR
├── .claude/                                  Configuración de Claude Code (permisos, plugins y skills)
├── .husky/                                   Hooks pre-commit y commit-msg
├── docs/
│   ├── images/                               Capturas
│   └── specs/                                Specs de features y plantilla
├── nginx/
│   ├── default.conf.template                 SPA, proxy a /api/, healthcheck y caché
│   └── security-headers.conf                 Cabeceras de seguridad
├── public/                                   Favicons y assets sin hash
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth/                         Sesión, refresh, interceptor y guards
│   │   │   ├── http/                         Manejo de errores HTTP
│   │   │   ├── theme/                        Preset de PrimeNG
│   │   │   └── user/                         Perfil del usuario actual
│   │   ├── shared/
│   │   │   ├── balance/                      Modelos y componentes de balance mensual
│   │   │   ├── category/                     Modelos, API y CategoryStore (lectura)
│   │   │   ├── directives/
│   │   │   ├── models/                       FlowType y su presentación
│   │   │   ├── pipes/
│   │   │   ├── ui/                           Componentes genéricos
│   │   │   └── util/                         Fechas y validadores
│   │   ├── layouts/
│   │   │   ├── auth-layout/                  Para las páginas de login y signup
│   │   │   └── main-layout/                  Sidebar y header
│   │   └── features/
│   │       ├── auth/
│   │       ├── budgets/
│   │       ├── categories/
│   │       ├── statistics/
│   │       └── transactions/
│   └── environments/
├── AGENTS.md                                 Instrucciones para agentes de código
├── SECURITY.md                               Política de seguridad
├── Dockerfile
└── proxy.conf.json                           Proxy de ng serve hacia la API
```

## Seguridad

| Amenaza                  | Mitigación                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Robo de tokens por XSS   | Guardo el access token solo en memoria (un signal), nunca en `localStorage` ni `sessionStorage`. El refresh token viaja en una cookie `HttpOnly` que gestiona el navegador: no la leo ni la guardo, solo envío las peticiones de auth con `withCredentials`.                                                                                               |
| Renovaciones simultáneas | `TokenRefreshService` comparte una única petición a `/auth/refresh` en vuelo y el interceptor reintenta cada petición una sola vez. Sin esto, dos renovaciones a la vez harían que la API detectara reutilización y cerrara todas las sesiones.                                                                                                            |
| Enumeración de usuarios  | El login muestra un mensaje genérico, sin distinguir entre usuario inexistente y contraseña incorrecta. El registro sí avisa si el correo ya tiene cuenta, porque la API responde `409`.                                                                                                                                                                   |
| Sesión que queda abierta | El logout limpia el token y los datos del usuario en memoria aunque la petición al servidor falle. Los guards protegen los layouts según el estado de la sesión.                                                                                                                                                                                           |
| Clickjacking y cabeceras | nginx envía `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`, y oculta su versión (`server_tokens off`). La CSP está en modo `Report-Only` mientras valido que no rompe PrimeNG ni la carga de estilos de Angular.                                                                                              |
| Contenedor comprometido  | La imagen se construye en dos etapas: la final solo contiene nginx y los estáticos, sin Node ni `node_modules`, y nginx corre con un usuario sin privilegios en el puerto 8080.                                                                                                                                                                            |
| Cadena de suministro     | Fijo por commit SHA las acciones de terceros (`docker/*` y release-please), porque un tag puede moverse o comprometerse; las de GitHub (`actions/*`, `github/*`) van por tag mayor. La imagen instala con `npm ci --ignore-scripts` para no ejecutar scripts de dependencias. Dependabot y CodeQL completan el resto ([Calidad y CI/CD](#calidad-y-cicd)). |
| Licencia de PrimeUI      | No la versiono. En local vive en `environment.local.ts` y en CI genero `environment.ts` desde una variable de GitHub. Como PrimeNG la valida en el cliente, la clave termina en el bundle publicado: solo evito que quede en el código fuente.                                                                                                             |

Además, `index.html` nunca se cachea, los bundles con hash y `media/` son inmutables, y un chunk inexistente devuelve
404 en lugar de `index.html`.

Para reportar una vulnerabilidad, consulta la [política de seguridad](SECURITY.md). El repositorio acepta reportes
privados de vulnerabilidades.

## Pruebas

Hoy hay 84 pruebas, y siendo honesto, la mayoría son de humo: comprueban que cada componente, servicio, guard, pipe e
interceptor se crea. Además hay pruebas de comportamiento en `statistics/utils`, que validan el cálculo de los datos de
cada gráfico; en la restauración de sesión y las rutas de auth; y en casos puntuales de componentes, formularios y
data-access.

| Tipo              | Herramientas                                         | Qué valida                                                                                                                                  |
| ----------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Humo              | Vitest, jsdom, `TestBed`                             | Que cada artefacto se crea con sus dependencias e `input` obligatorios.                                                                     |
| Páginas con HTTP  | `HttpTestingController`                              | Que las páginas de transacciones, presupuestos y categorías se crean. Respondo las peticiones pendientes para que no salgan a una API real. |
| Unitarias         | Vitest                                               | Los datos de los gráficos: totales por categoría, presupuesto vs. real, acumulado por día y corte en el día de hoy.                         |
| Sesión y rutas    | Vitest, `RouterTestingHarness` y dobles de servicios | Restauración de sesión con `AuthFacade` (éxito, 401 sin sesión y error inesperado); `/` redirige a `/login` y `/signup` carga su página.    |
| Componentes       | —                                                    | Casos puntuales de formularios, tablas y estados vacíos; pendiente: cobertura completa de formularios, diálogos y estados de carga y error. |
| Extremo a extremo | —                                                    | Pendiente.                                                                                                                                  |

Con cada componente o artefacto que genero conservo su archivo de pruebas, para tener la base cuando escriba pruebas
reales. La cobertura completa de componentes y páginas sigue en el [Roadmap](#roadmap); la restauración de sesión y las
rutas de auth ya están cubiertas.

## Calidad y CI/CD

Me gusta que las decisiones de formato y estilo las tomen las herramientas. Así las integré en mi flujo:

- **Hooks locales:** `pre-commit` aplica ESLint y Prettier a los archivos en stage con lint-staged, y `commit-msg`
  valida con commitlint que el mensaje siga Conventional Commits.
- **CI:** en cada PR a `main` y en cada push a `main`, GitHub Actions ejecuta tres jobs. `Quality checks` valida
  formato, lint y pruebas; `Build` compila en producción con la licencia de PrimeUI; y `Docker image`, cuando los dos
  anteriores pasan, construye la imagen sin publicarla y le hace un smoke test: espera a `/healthz`, pide `/` y `/login`,
  revisa una cabecera de seguridad y comprueba que el `HEALTHCHECK` del contenedor quede en `healthy`. Un push nuevo
  cancela la ejecución en curso de un PR.
- **CodeQL:** analiza el código JavaScript/TypeScript y los workflows en cada push y PR a `main`, cada semana y bajo
  demanda.
- **Dependabot:** cada semana abre PRs para actualizar las dependencias de npm, las acciones de GitHub Actions y la
  imagen de Docker. Ignoro las versiones mayores de Angular y TypeScript, porque requieren una migración coordinada con
  `ng update`.
- **Releases:** release-please lee los títulos de los PR (Conventional Commits) y mantiene abierto un Release PR que
  acumula el CHANGELOG y la nueva versión (`fix` sube el patch, `feat` el minor y `!` el major). Al mergearlo crea el
  tag y la GitHub Release, y publica la imagen en GHCR (`ghcr.io/jsamuelap/oikonomia-ui`, con tags `X.Y.Z`, `X.Y` y
  `latest`).
- **Docker:** imagen multietapa que corre nginx con un usuario sin privilegios y declara su `HEALTHCHECK`.
- **Rama `main` protegida:** solo recibe cambios por PR, con los checks `Quality checks`, `Build` y `Docker image` en
  verde, integración con squash e historial lineal.
- **Plantillas:** formularios para abrir issues y una plantilla para los PR.

## Desarrollo con agentes

Desarrollo con ayuda de agentes de código, principalmente Claude Code. Me ahorran trabajo mecánico y me dan una segunda
opinión, pero quiero que trabajen con las mismas reglas que yo, así que las instrucciones viven versionadas en el
repositorio: [`AGENTS.md`](AGENTS.md) para cualquier agente y `.claude/` para lo propio de Claude Code.

```mermaid
flowchart LR
    issue[Issue] --> spec["Spec<br/>(solo features grandes de UI)"] --> plan[Plan] --> impl["Implementación<br/>+ format:check, lint,<br/>test:ci y build"] --> review["Revisión con<br/>contexto fresco"] --> pr[PR]
```

Todo cambio parte de un issue. Aquí la spec es la excepción: el comportamiento vive en la API, así que solo escribo una
en `docs/specs/` para las features grandes de UI. Luego el agente propone un plan antes de escribir código. La
implementación no está lista hasta que `format:check`, `lint`, `test:ci` y `build` pasan, y una sesión nueva, que no
escribió el cambio, lo revisa antes del PR. Los detalles (comandos, alias, flujo de git y reglas ya decididas) están en
[`AGENTS.md`](AGENTS.md).

Tras clonar, hay que instalar una vez el plugin oficial de PrimeNG, que ya incluye su MCP. Su uso está sujeto a la
[licencia de PrimeUI](https://primeui.dev/licenses):

```bash
claude plugin install primeng@primeui --scope project
```

En mi configuración de usuario también uso [ponytail](https://github.com/DietrichGebert/ponytail), un plugin que empuja
al agente a hacer el cambio más pequeño que resuelve el problema; [Context7](https://context7.com), para que consulte
documentación actualizada de las librerías; y el plugin LSP de TypeScript. El repositorio no depende de ellos.

## Primeros pasos

Necesitas:

- Node.js 26 y npm.
- La [API de Oikonomía](https://github.com/JSamuelAP/oikonomia-api) en ejecución, a partir de la
  [v1.2.0](https://github.com/JSamuelAP/oikonomia-api/tree/v1.2.0). Para levantarla, sigue sus
  [Primeros pasos](https://github.com/JSamuelAP/oikonomia-api#primeros-pasos).
- Una licencia de PrimeUI, para que la interfaz no muestre un mensaje de error. Puedes conseguirla gratis en
  [primestore](https://primeui.store/primeui).
- Docker (opcional).

```bash
# 1. Instala las dependencias
npm ci

# 2. Crea src/environments/environment.local.ts (ver abajo)

# 3. Levanta el servidor de desarrollo (queda en http://localhost:4200)
npm start
```

`npm start` usa la configuración `local`, que reemplaza `environment.ts` por `src/environments/environment.local.ts`.
Ese archivo no se versiona porque lleva la licencia de PrimeUI:

```ts
export const environment = {
  production: false,
  apiUrl: '',
  primeUiLicense: '<tu-clave>',
};
```

### Comandos

| Comando                                                                                      | Para qué                                                             |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `npm start`                                                                                  | Servidor de desarrollo con la configuración `local` y proxy a la API |
| `npm run build`                                                                              | Compilar producción en `dist/`                                       |
| `npm run watch`                                                                              | Compilar en modo desarrollo y recompilar al cambiar archivos         |
| `npm test`                                                                                   | Ejecutar las pruebas en modo watch                                   |
| `npm run test:ci`                                                                            | Ejecutar las pruebas una sola vez (igual que CI)                     |
| `npm run lint`                                                                               | Análisis estático con ESLint                                         |
| `npm run lint:fix`                                                                           | Corregir los errores de lint automáticamente                         |
| `npm run format`                                                                             | Formatear con Prettier                                               |
| `npm run format:check`                                                                       | Verificar el formato (igual que CI)                                  |
| `npm run cleanup:angular`                                                                    | Eliminar imports de Angular sin usar                                 |
| `docker build --build-arg BUILD_CONFIGURATION=local -t oikonomia-ui .`                       | Construir la imagen con la configuración `local`                     |
| `docker run --rm -p 8080:8080 -e API_UPSTREAM=http://host.docker.internal:8081 oikonomia-ui` | Levantar la imagen contra la API de tu máquina                       |
| `docker pull ghcr.io/jsamuelap/oikonomia-ui:latest`                                          | Descargar la imagen de la última release                             |

### Puertos

| Puerto | Servicio                                        |
| ------ | ----------------------------------------------- |
| 4200   | `ng serve` (`npm start`)                        |
| 8080   | La imagen de Docker (nginx)                     |
| 8081   | La API, levantada en local o con Docker Compose |

### Variables de entorno

| Variable       | Descripción                                          | Valor por defecto |
| -------------- | ---------------------------------------------------- | ----------------- |
| `API_UPSTREAM` | URL interna de la API a la que nginx reenvía `/api/` | `http://api:8080` |

## Roadmap

- **Funcionalidad:** tendencias de varios meses (necesitan un endpoint de rango en la API), autenticación con Google y mejoras de UX.
- **Seguridad:** pasar la CSP de `Report-Only` a obligatoria.
- **Operación:** una demo desplegada y despliegue continuo (CD).
- **Proceso:** cobertura de pruebas con Vitest y su badge; `CONTRIBUTING.md`.
- **Pruebas:** pruebas reales de componentes y páginas, y pruebas de extremo a extremo.

## API

[Repositorio](https://github.com/JSamuelAP/oikonomia-api) de la API REST, construida con Spring Boot 4 y PostgreSQL.
Esta app funciona con la API a partir de su versión **v1.2.0**.

## Retos técnicos y lecciones aprendidas

| Problema                                                             | Causa                                                                                                                                   | Solución                                                                                                                  |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| El código no puede tener la licencia de PrimeUI pero la necesita     | No es recomendable distribuir la licencia en el código fuente                                                                           | Configuración `local` no versionada. Usar variables de GitHub Actions en CI                                               |
| Renovaciones simultáneas del token cerraban todas las sesiones       | El backend rota el refresh token en cada uso y detecta reutilización; dos `401` a la vez disparaban dos `/refresh`                      | `TokenRefreshService` comparte una única petición en vuelo (`share` + `finalize`) y el interceptor reintenta una sola vez |
| Recargar la página enviaba a `/login` con sesión válida              | El access token solo está en memoria y se pierde al recargar; el guard evalúa antes de cualquier petición                               | Un inicializador de la aplicación refresca el token antes de que el router evalúe los guards                              |
| El formulario de edición no mostraba los valores iniciales           | Los inicializadores de campo se ejecutan en el constructor, antes de que Angular aplique los inputs; `initialValue()` valía `undefined` | El modelo del formulario se siembra con `linkedSignal`, que recalcula cuando llega el input                               |
| El formulario desaparecía antes de terminar la animación del diálogo | Un `@if` sobre el estado destruía el componente al instante, mientras PrimeNG aún animaba el cierre                                     | Estado de render rezagado que se limpia en `onHide`, y el detalle no se monta sin datos                                   |
| La fecha inicial era inválida frente a `maxDate`                     | Dos llamadas a `new Date()` difieren en milisegundos y el valor inicial quedaba después del límite                                      | Una sola fuente: `startOfDay()` para el límite y una copia para el valor inicial                                          |
| El calendario se abría al abrir el diálogo                           | `p-dialog` enfoca el primer control antes de terminar su transición y el `DatePicker` lo interpreta como apertura (un bug de PrimeNG)   | `[focusOnShow]="false"` en el diálogo                                                                                     |
| Los tests se quedaban 10 s en `whenStable()`                         | Un `resource` con la petición sin responder mantiene la aplicación inestable                                                            | Responder cada petición pendiente con `HttpTestingController`                                                             |
| Un texto con solo espacios pasaba `minLength`                        | `minLength` cuenta los espacios                                                                                                         | Validador `notBlank`, que solo actúa si hay contenido (para no duplicar el mensaje de `required`), y `trim()` al enviar   |
| `semantic.secondary` no compila en el tema                           | `semantic` tiene una forma fija en Aura; solo `primitive` admite paletas nuevas                                                         | Paletas propias en `primitive` y referencias por token desde `semantic`                                                   |
| Los colores del tema no se aplicaban en los gráficos                 | El canvas no entiende `var()` ni `light-dark()` de los tokens de PrimeNG                                                                | `themeColor()` resuelve el color con un elemento de prueba y `getComputedStyle`                                           |

## Contacto

[![linkedin badge](https://img.shields.io/badge/linkedin-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/jsamuelap/)

[![github badge](https://img.shields.io/badge/github-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/JSamuelAP)

[![email badge](https://img.shields.io/badge/email-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:aldana.samuel.aprogram@gmail.com)

## Licencia

El código fuente de este proyecto tiene la licencia [MIT](LICENSE).

Los recursos visuales (logotipos, imágenes, capturas de pantalla, marca personal) NO están cubiertos por esta licencia:
no los reutilices sin mi permiso explícito.
