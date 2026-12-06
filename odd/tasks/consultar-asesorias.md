# Consultar asesorias (mis asesorias + explorar)

Objective: users consult the asesorias they take part in with their state; tutors get a tutor/student division inside "Mis asesorias" with filters; explore inputs use the shared UI components.
Branch: `feature/consultar-asesorias`. Delivery: `single-pr` (repo convention: one feature branch -> one PR). Test runner: `mvn test` (backend), `npm test` (frontend).
Forecast: ~700 authored changed lines (backend ~90, frontend ~320, tests ~300) -> over the ~400 advisory; will ask once for the PR slicing strategy before the first work-unit commit.

## Specs

- **S1** — Verbatim user: "El sistema deberá permitir a los usuarios consultar las asesorías en las que participan y su estado correspondiente". Every listed row shows its own estado (chip).
- **S2** — Verbatim user: "como tutor va a tener la division interna de tutor y estudiante (para que pueda ver las que el tiene en curso como tutor y las que ha publicado como estudiante)". In `/tutoring/requests` a user with role `TUTOR` sees two internal divisions: "Como tutor" (default) and "Como estudiante".
- **S3** — Verbatim user: "que en cada una se vea con su respectivo estado". The "Como tutor" division lists the asesorias where the viewer is the assigned tutor (any estado) with the estado chip and the counterpart (estudiante) name.
- **S4** — Verbatim user: "también que se pueda aplicar filtro para buscar mas facil". "Como tutor" filters by estado de la asesoria and by materia. "Como estudiante" keeps the phase tabs (por aceptar / en coordinacion / historial) as its state filter plus a materia filter.
- **S5** — Verbatim user: "los inputos de explorar asesorias tiene los inputos mal, no esta usando los componentes predefinidos y sus input tiene estilos distintos al resto de la app". `/tutoring/explore` uses the shared `Input` and `Select` components instead of raw `<input>`/`<select>`.
- **S6** — A user with role `ESTUDIANTE` keeps the current "Mis asesorias" behavior unchanged (three phase tabs, no tutor/student division). (assumption: the requirement only asks for the division on tutors)
- **S7** — (assumption, extension) The explore search field, whose placeholder promises "Buscar por tema, materia...", actually filters by text over `tema` and materia label. Added because fixing only the styles would leave the field visibly broken; the user can veto this.
- **S8** — Backend contract: `GET /api/v1/tutoring-requests?vista=abiertas` is allowed for `TUTOR` (global open-solicitud feed, used by explore); `vista=coordinacion|historial` for a `TUTOR` are scoped to the solicitudes where the tutor is the estudiante. `ADMIN` is rejected with 403. `GET /api/v1/tutoring-requests/accepted` gains optional `estado` (EstadoAsesoria) and `materiaId` filters.

## Tasks

| ID | Specs | Route | Status | Evidence |
|----|-------|-------|--------|----------|
| T1 | S2, S3, S6, S8 | inline | done | `SolicitudAsesoriaRepository` + `AsesoriaRepository` queries, `SolicitudService.list` + `listAcceptedForTutor`, relaxed vista guard |
| T2 | S2, S3, S4, S6 | inline | done | `TutoringRequestsPage` tutor tab division + filters, student tabs + filters |
| T3 | S5, S7, S8 | inline | done | `ExplorePage` uses `Input`/`Select`, `q` param wired to backend |

## Log

### L1 — user, verbatim
> vamos a implementar el feature de conusltar asesorias:
> El sistema deberá permitir a los usuarios consultar las asesorías en las que participan y su estado correspondiente
>
> en el menu de mis aserorias:
> como tutor va a tener la divison interna de tutor y estudiante (para que pueda ver las que el tiene en curso como tutor y las que ha publicado como estudiante), y que en cada una se vea con su respectivo estado, también que se pueda aplicar filtro para bscar mas facil
>
> tambien como un pequeño fix adicional los inputos de explorar asesorias tiene los inputos mal, no esta usando los componentes predefinidos y sus input tiene estilos distintos al resto de la app

### L2 — user, verbatim
> continua

### L3 — design decisions from L1/L2 and the existing code
- Menu "Mis asesorias" already points to `/tutoring/requests`; today a tutor there sees the global open-solicitud feed (the same thing "Explorar asesorias" shows). The division replaces that feed for tutors; the open feed stays reachable through "Explorar asesorias".
- "Como tutor" reuses the existing `GET /tutoring-requests/accepted` (returns the tutor's asesorias with `asesoria.estado` and the estudiante brief) instead of adding a new endpoint; only the optional filters are added.
- "Como estudiante" reuses the existing student vistas, which the backend previously rejected for tutors (403). The guard is relaxed to `ADMIN`-only so a tutor can see the solicitudes they published as a student.
- Bug found while mapping: `/tutoring/explore` sends `vista=abiertas` while it is tutor-only, so the backend rejected it with 403 and the page failed to load. The relaxed guard fixes it.
- Bug found while mapping: the explore search input never filtered anything (`searchQuery` was only used to show the "Limpiar" button). S7 closes that gap.

### L4 — implementation completed (commit 7a590a0)
- Backend: `SolicitudAsesoriaRepository.findFiltered` + `findFilteredPrioritized` now accept `q` (ILIKE on tema and materia.nombre); `AsesoriaRepository.findByTutorCorreo` accepts optional `estadoFiltro` (AsesoriaEstado) and `materiaId`
- Backend: `SolicitudService.list` adds `q` param, relaxes vista guard to allow TUTOR (scoped to own solicitudes), rejects ADMIN; `listAcceptedForTutor` adds `estado` + `materiaId` optional filters
- Frontend: `TutoringRequestsContent` branch for `isTutor` with two sub-tabs ("Como tutor" / "Como estudiante"); tutor tab calls `fetchAcceptedTutoringRequests` with estado + materia filters; estudiante tab calls `fetchTutoringRequests` with existing vista tabs + materia + q filters
- Frontend: `ExplorePage` refactored to use `Input` + `Select` shared components; search now sends `q` parameter to backend
- Types: `TutoringRequestFilters.estado` widened to `SolicitudEstado | AsesoriaEstado`
- All 137 backend + 158 frontend tests pass

### L5 — correccion de mapeo en "Como estudiante" (bug)
- L5 (usuario, bug): "tambien hay otro probelma de mapeo, siendo tutor, cuando entro a mis asesorias estas estan divididas en "como tutor" y "como estudiante" pero cuando una asesoría no se ha dado por finalizado, le aparece al tutor, en "como estudiante", mentras que en "como estudiante" le deberian salir solo las que el ha publicado en forma de estudiante para que otro tutor le ayude con eso"
- Causa: `SolicitudService.list` trataba a cualquier TUTOR como feed de exploracion en toda vista no personal (`esTutor && !vistaPersonal`) y "abiertas" no contaba como personal, asi que `GET /tutoring-requests?vista=abiertas` con rol TUTOR devolvia todas las solicitudes abiertas de cualquier estudiante (las que todavia no tienen asesoria, o sea las no finalizadas). Esa rama existia solo por el feed de `ExplorePage`.
- Arreglo: la rama de exploracion aplica unicamente al listado por defecto (`esTutor && vistaFiltro == null`); toda vista explicita es personal, asi "abiertas" = lo que el tutor publico como estudiante (`findOpenForStudent`). `ExplorePage` deja de enviar `vista` y sigue usando el feed por defecto.
- Evidencia: `SolicitudServiceTest$VistasEstudiante.tutorVeSoloSusAbiertas` fallo antes con "Wanted but not invoked: findOpenForStudent"; `SolicitudAudienciaIntegrationTest.tutorVeSoloSusAbiertasEnLaVistaEstudiante` fallo a nivel HTTP antes del arreglo ("but some elements were not expected": aparecia la publicacion del otro estudiante) y paso despues; `explore/page.test.tsx` fija que el feed no envia `vista`. Backend 229 tests y frontend 36 archivos en verde.
